from datetime import datetime, timedelta
from urllib.parse import quote, unquote
from minio import Minio
import logfire


class MinioStorageService:
    def __init__(self, minio_endpoint: str, user_name: str, password: str):
        self.minio_client: Minio = Minio(
            endpoint=minio_endpoint,
            access_key=user_name,
            secret_key=password,
            secure=False
        )
        logfire.info("minio connected succesfully")
        if self.minio_client.bucket_exists(bucket_name="defult"):
            logfire.info("Bucket defult exists.")
        else:
            logfire.warning("Bucket defult does not exist. Creating bucket.")
            self.minio_client.make_bucket(bucket_name="defult")
            logfire.info("Bucket created sucessfully.")

    def upload_file(self, file_name, file_data, file_length):
        """
        Uploads a file to the specified MinIO bucket.
        """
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
        """
        Deletes a file from the specified MinIO bucket.
        """
        try:
            self.minio_client.remove_object("defult", file_name)
            logfire.info(f"File {file_name} deleted from defult.")
        except Exception as e:
            logfire.exception(f"Error deleting file: {e}")
            raise RuntimeError(f"Error deleting file: {e}")

    def get_file_bytes(self, file_name: str) -> bytes:
        """
        Retrieves the bytes of a file from the specified MinIO bucket.
        """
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
        """
        Uploads a file and safely encodes Unicode metadata into US-ASCII headers for MinIO.
        """
        try:
            current_time = datetime.now().isoformat()
            safe_file_name = quote(str(file_name or ""), safe="._- ")
            safe_translated = quote(str(translated_text or ""), safe="")

            upload_respones = self.minio_client.put_object(
                bucket_name="defult",
                object_name=f"{user_id}/{file_name}",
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
        """
        Generates a presigned URL for accessing a file in the specified MinIO bucket.
        """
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
        """
        Retrieves the list of objects and decoded Unicode metadata for a user.
        """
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
