import logfire
import requests


class VidieoTranslater:
    def __init__(self, api_key: str):
        self.HEADERS = {
            "Authorization": f"Bearer {api_key}",
        }

    def translate_prelink_vidieo(self, sign_language: str, api_url_endpoint: str, vidieo_url: str, model: str, time_out: int) -> str:
        """
        Translates the video at the given URL using the Vidieo API.
        """
        try:
            payload = {
                "model": model,
                "input": {
                    "url": vidieo_url
                },
                "sign_language": f"{sign_language}",
                "language": "en",
            }
            response = requests.post(
                url=api_url_endpoint,
                headers=self.HEADERS,
                json=payload,
                timeout=time_out
            )
            response.raise_for_status()
            logfire.info("Video translated successfully")
            return response.json()
        except Exception as error:
            logfire.exception("Can't translate video")
            raise Exception(f"Error while translating video: {error}")

    def translate_vidieo(self, video_bytes: bytes, file_name: str, api_url_endpoint: str, model: str, time_out: int, sign_language: str) -> str:
        """
        Uploads video bytes directly to Sign-Speak's translation endpoint.
        """
        try:
            response = requests.post(
                url=api_url_endpoint,
                headers=self.HEADERS,
                files={
                    "video": (file_name, video_bytes, "video/mp4")
                },
                data={"purpose": "input"},
                json={
                    "model": model,
                    "sign_language": f"{sign_language}",
                    "language": "en",
                },
                timeout=time_out,
            )
            response.status_code
            response.text
            data = response.json()
            logfire.info("Video translated successfully")
            return str(data)

        except Exception as error:
            logfire.exception(f"Can't translate video: {error}")
            raise Exception(
                "Error while translating video can't be translated"
            )
