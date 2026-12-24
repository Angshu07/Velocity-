from datetime import datetime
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

        :param file_path: Path to the file to be uploaded.
        :param object_name: Name of the object in the bucket.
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
            raise Exception("url can't be genarated")

    def delete_file(self, file_name):
        """
        Deletes a file from the specified MinIO bucket.

        :param object_name: Name of the object in the bucket.
        """
        try:
            self.minio_client.remove_object("defult", file_name)
            print(f"File {file_name} deleted from {"defult"}.")
        except Exception as e:
            logfire.exception(f"Error deleting file: {e}")
            raise Exception("url can't be genarated")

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
                "encoded file downloaded sucessfully and ready for futher process")
            return response.read()
        except Exception as error:
            logfire.exception(f"Error reading file bytes: {error}")
            raise Exception(f"Error while reading file bytes: {error}")
        finally:
            response.close()
            response.release_conn()

    def upload_file_metadata(self, file_name: str = None, file_data: bytes = None, file_length: int = None, user_id: str = None, translated_text: str = None):
        """
        Uploads a file to the specified MinIO bucket.

        :param file_path: Path to the file to be uploaded.
        :param object_name: Name of the object in the bucket.
        """
        try:
            current_time = datetime.now()
            upload_respones = self.minio_client.put_object(
                bucket_name="defult",
                object_name=f"{user_id}/{file_name}",
                data=file_data,
                length=file_length,
                content_type="video/mp4",
                metadata={
                    "user_id": str(user_id),
                    "vidieo_id": file_name,
                    "translated_text": translated_text,
                    "timestamp": current_time
                }
            )
            logfire.info(f"File {file_name} uploaded to bucket defult.")
            return upload_respones
        except Exception as e:
            logfire.exception(f"Error uploading file: {e}")
            raise Exception("url can't be genarated")

    def genarate_presinged_url(self, file_name, expiration_time: int):
        """
        Generates a presigned URL for accessing a file in the specified MinIO bucket.
        """
        try:
            url = self.minio_client.presigned_get_object(
                "defult", object_name=file_name,
                expires=expiration_time  # URL expiration time in seconds
            )
            logfire.info("url genarated succesfully")
            return url
        except Exception as e:
            logfire.exception(f"Error generating presigned URL: {e}")
            raise Exception("url can't be genarated")

    def get_list_object(self, user_id: str):
        """
        Retrieves a list of objects in the specified MinIO bucket.
        """
        try:
            prefix_foldrer = f"{user_id}/"
            objects = self.minio_client.list_objects(
                bucket_name="defult", prefix=prefix_foldrer, recursive=True
            )
            for object in objects:
                metadata = self.minio_client.stat_object(
                    bucket_name="defult", object_name=object.object_name
                )
            logfire.info("List of objects retrieved successfully.")
            return metadata.metadata
        except Exception as e:
            logfire.exception(f"Error retrieving list of objects: {e}")
            raise Exception("Error retrieving list of objects")
