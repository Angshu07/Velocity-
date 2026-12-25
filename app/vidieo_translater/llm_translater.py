import base64
import binascii

from google import genai
from google.genai import types


class GeminiISLTranslator:
    """
    Translates an uploaded ISL video into English text using Gemini Helium.
    """

    def __init__(self, model: str, api_key: str, project: str, location: str):
        self.model = model

        api_key = api_key
        project = project
        location = location

        if api_key:
            self.client = genai.Client(
                api_key=api_key
            )
        elif project:
            self.client = genai.Client(

                project=project,
                location=location
            )
        else:
            raise ValueError(
                "Configure GOOGLE_API_KEY or GOOGLE_CLOUD_PROJECT."
            )

    def translate_video(
        self,
        video_base64: str,
        mime_type: str = "video/mp4"
    ) -> str:
        """
        Accepts Base64 video and returns an English translation.
        """

        try:
            # Handle Base64 data URI
            if video_base64.startswith("data:"):
                video_base64 = video_base64.split(",", 1)[1]

            # Decode Base64
            video_bytes = base64.b64decode(
                video_base64,
                validate=True
            )

            if not video_bytes:
                raise ValueError("Video input is empty.")

            if mime_type not in ("video/mp4", "video/webm", "video/quicktime"):
                raise ValueError("Unsupported video MIME type.")

            # Create Gemini video part
            video_part = types.Part.from_bytes(
                data=video_bytes,
                mime_type=mime_type
            )

            prompt = """
            You are an Indian Sign Language (ISL) video analysis assistant.

            Analyze the complete video and attempt to recognize the
            Indian Sign Language gestures.

            Pay attention to:
            - Hand shapes and hand movements.
            - Hand positions and orientations.
            - Facial expressions.
            - Body posture and movement.
            - The sequence and context of signs.

            Translate recognized ISL into natural English sentences.

            Strictly Important Commands:
            1. Interpret the video as Indian Sign Language (ISL), not ASL.
            2. Do not translate individual gestures independently when
               they form a continuous sentence.
            3. Do not invent signs or words that you cannot recognize.
            4. If the signing is unclear, explicitly mention uncertainty.
            5. Return only the English translation ASCII characters only.
            """

            response = self.client.models.generate_content(
                model=self.model,
                contents=[
                    video_part,
                    prompt
                ],
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    thinking_config=types.ThinkingConfig(
                        thinking_level="HIGH"
                    )
                )
            )

            translation = response.text

            if not translation:
                raise RuntimeError(
                    "Gemini returned an empty translation."
                )

            return translation.strip()

        except (binascii.Error, ValueError):
            raise

        except Exception as error:
            raise RuntimeError(
                f"ISL translation failed: {error}"
            ) from error
