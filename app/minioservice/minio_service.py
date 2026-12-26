from datetime import datetime, timedelta
import json
import os
from pathlib import Path
from urllib.parse import quote, unquote
from minio import Minio
import logfire


class MinioStorageService:
    def __init__(self, minio_endpoint: str, user_name: str, password: str):
        self.local_fallback = False
        self.local_dir = Path(os.getenv("LOCAL_STORAGE_DIR", "local_storage"))
        self.minio_client: Minio = Minio(
            endpoint=minio_endpoint,
            access_key=user_name,
            secret_key=password,
            secure=False
        )
        try:
            logfire.info("minio connected succesfully")
            if self.minio_client.bucket_exists(bucket_name="defult"):
                logfire.info("Bucket defult exists.")
            else:
                logfire.warning("Bucket defult does not exist. Creating bucket.")
                self.minio_client.make_bucket(bucket_name="defult")
                logfire.info("Bucket created sucessfully.")
        except Exception as err:
            # Graceful fallback for cloud deployments (e.g. Render) when local MinIO is not running
            self.local_fallback = True
            self.local_dir.mkdir(parents=True, exist_ok=True)
            logfire.warning(f"MinIO unreachable ({err}); using local_storage fallback")

    def _local_paths(self, object_name: str):
        safe_rel = object_name.lstrip("/").replace("..", "")
        data_path = self.local_dir / safe_rel
        meta_path = self.local_dir / f"{safe_rel}.meta.json"
        data_path.parent.mkdir(parents=True, exist_ok=True)
        return data_path, meta_path

    def upload_file(self, file_name, file_data, file_length):
        if self.local_fallback:
            data_path, _ = self._local_paths(file_name)
            data_path.write_bytes(file_data.read())
            return type("Obj", (), {"object_name": file_name})()
        try:
            upload_respones = self.minio_client.put_object(
                bucket_name="defult",
                object_name=file_name,
                data=file_data,
                length=file_length,
            )
            logfire.info(f"File {file_name} uploaded to bucket defult.")
            return upload_respones
        except Exception as e:
            logfire.exception(f"Error uploading file: {e}")
            raise RuntimeError(f"Error uploading file: {e}")

    def delete_file(self, file_name):
        if self.local_fallback:
            data_path, meta_path = self._local_paths(file_name)
            data_path.unlink(missing_ok=True)
            meta_path.unlink(missing_ok=True)
            return
        try:
            self.minio_client.remove_object("defult", file_name)
            logfire.info(f"File {file_name} deleted from defult.")
        except Exception as e:
            logfire.exception(f"Error deleting file: {e}")
            raise RuntimeError(f"Error deleting file: {e}")

    def get_file_bytes(self, file_name: str) -> bytes:
        if self.local_fallback:
            data_path, _ = self._local_paths(file_name)
            return data_path.read_bytes()
        response = self.minio_client.get_object(
            bucket_name="defult",
            object_name=file_name,
        )
        try:
            logfire.info(
                "encoded file downloaded sucessfully and ready for futher process"
            )
            return response.read()
        except Exception as error:
            logfire.exception(f"Error reading file bytes: {error}")
            raise RuntimeError(f"Error while reading file bytes: {error}")
        finally:
            response.close()
            response.release_conn()

    def upload_file_metadata(
        self,
        file_name: str = None,
        file_data=None,
        file_length: int = None,
        user_id: str = None,
        translated_text: str = None,
        content_type: str = "video/mp4",
    ):
        object_key = f"{user_id}/{file_name}"
        current_time = datetime.now().isoformat()

        if self.local_fallback:
            data_path, meta_path = self._local_paths(object_key)
            raw = file_data.read() if hasattr(file_data, "read") else (file_data or b"")
            data_path.write_bytes(raw)
            meta_path.write_text(
                json.dumps(
                    {
                        "user_id": str(user_id or ""),
                        "vidieo_id": str(file_name or ""),
                        "translated_text": str(translated_text or ""),
                        "timestamp": current_time,
                        "object_name": object_key,
                        "size": len(raw),
                    }
                ),
                encoding="utf-8",
            )
            return type("Obj", (), {"object_name": object_key})()

        try:
            safe_file_name = quote(str(file_name or ""), safe="._- ")
            safe_translated = quote(str(translated_text or ""), safe="")

            upload_respones = self.minio_client.put_object(
                bucket_name="defult",
                object_name=object_key,
                data=file_data,
                length=file_length,
                content_type=content_type or "video/mp4",
                metadata={
                    "user_id": quote(str(user_id or ""), safe="._-@"),
                    "vidieo_id": safe_file_name,
                    "translated_text": safe_translated,
                    "timestamp": current_time,
                },
            )
            logfire.info(f"File {file_name} uploaded to bucket defult.")
            return upload_respones
        except Exception as e:
            logfire.exception(f"Error uploading file: {e}")
            raise RuntimeError(f"Error uploading file to MinIO: {e}")

    def genarate_presinged_url(self, file_name: str, expiration_time: int):
        if self.local_fallback:
            return ""
        try:
            seconds = max(60, int(expiration_time))
            url = self.minio_client.presigned_get_object(
                "defult",
                object_name=file_name,
                expires=timedelta(seconds=seconds),
            )
            logfire.info("url genarated succesfully")
            return url
        except Exception as e:
            logfire.exception(f"Error generating presigned URL: {e}")
            raise RuntimeError(f"Presigned URL could not be generated: {e}")

    def get_list_object(self, user_id: str):
        if self.local_fallback:
            user_dir = self.local_dir / str(user_id)
            if not user_dir.exists():
                return []
            items = []
            for meta_file in user_dir.rglob("*.meta.json"):
                try:
                    items.append(json.loads(meta_file.read_text(encoding="utf-8")))
                except Exception:
                    pass
            return items

        try:
            prefix_foldrer = f"{user_id}/"
            objects = self.minio_client.list_objects(
                bucket_name="defult", prefix=prefix_foldrer, recursive=True
            )
            items = []
            for obj in objects:
                stat = self.minio_client.stat_object(
                    bucket_name="defult", object_name=obj.object_name
                )
                raw_meta = dict(stat.metadata or {})
                decoded_meta = {}
                for k, v in raw_meta.items():
                    clean_key = k.lower().replace("x-amz-meta-", "")
                    decoded_meta[clean_key] = unquote(str(v)) if isinstance(v, str) else v
                decoded_meta["object_name"] = obj.object_name
                decoded_meta["size"] = getattr(obj, "size", 0)
                items.append(decoded_meta)

            logfire.info("List of objects retrieved successfully.")
            return items
        except Exception as e:
            logfire.exception(f"Error retrieving list of objects: {e}")
            raise RuntimeError(f"Error retrieving list of objects: {e}")
