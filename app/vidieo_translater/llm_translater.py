import base64
import binascii
import json

from google import genai
from google.genai import types
import logfire


class GeminiISLTranslator:
    """
    Translates an uploaded sign/gesture/expression video into English and the target language using Gemini.
    """

    def __init__(self, model: str, api_key: str, project: str, location: str):
        self.model = (model or "gemini-3.6-flash").strip()
        fast_http = types.HttpOptions(
            timeout=90000,
            retry_options=types.HttpRetryOptions(
                attempts=1,
            ),
        )

        if api_key:
            self.client = genai.Client(api_key=api_key, http_options=fast_http)
        elif project:
            self.client = genai.Client(
                project=project,
                location=location,
                http_options=fast_http,
            )
        else:
            raise ValueError("Configure GOOGLE_API_KEY or GOOGLE_CLOUD_PROJECT.")

    def _candidate_models(self):
        models = []
        for m in (
            "gemini-3.6-flash",
            "gemini-3.5-flash",
            self.model,
            "gemini-3.5-flash-lite",
            "gemini-4-helium",
        ):
            if m and m not in models:
                models.append(m)
        return models

    def _build_gen_config(self, candidate: str, json_mode: bool = False):
        kwargs = {
            "temperature": 0.1,
            "media_resolution": types.MediaResolution.MEDIA_RESOLUTION_LOW,
        }
        if json_mode:
            kwargs["response_mime_type"] = "application/json"
        if any(k in candidate.lower() for k in ("helium", "carbon", "neon", "hydrogen")):
            kwargs["thinking_config"] = types.ThinkingConfig(thinking_level="LOW")
        return types.GenerateContentConfig(**kwargs)

    def translate_text_with_gemini(self, english_text: str, target_language: str) -> str:
        """
        Fast, context-accurate translation of recognized English text into any target language via Gemini.
        """
        clean_en = (english_text or "").strip()
        target = (target_language or "english").strip()
        if not clean_en or target.lower().startswith("english") or target.lower() in ("en", "en-in", "en-us", "en-gb"):
            return clean_en

        prompt = (
            f"Translate the following spoken expression naturally and accurately into {target}. "
            f"Use native script for Indian and non-Latin languages (e.g., বাংলা script for Bengali, देवनागरी for Hindi/Marathi, தமிழ் for Tamil, తెలుగు for Telugu). "
            f"Return ONLY the translated text without quotes or explanations.\n\nText: {clean_en}"
        )
        for candidate in self._candidate_models():
            try:
                res = self.client.models.generate_content(
                    model=candidate,
                    contents=prompt,
                    config=types.GenerateContentConfig(temperature=0.1),
                )
                out = (res.text or "").strip()
                if out:
                    return out
            except Exception as err:
                logfire.warning(f"Gemini text translation attempt on {candidate} failed: {err}")
                continue
        return ""

    def translate_video_multilingual(
        self,
        video_base64: str,
        mime_type: str = "video/mp4",
        target_language: str = "english",
    ) -> dict:
        """
        Single-pass multimodal video recognition + target-language translation.
        Returns {"english": "...", "translated": "..."}.
        """
        try:
            if video_base64.startswith("data:"):
                video_base64 = video_base64.split(",", 1)[1]

            video_bytes = base64.b64decode(video_base64, validate=True)
            if not video_bytes:
                raise ValueError("Video input is empty.")

            if mime_type not in ("video/mp4", "video/webm", "video/quicktime"):
                mime_type = "video/mp4"

            video_part = types.Part.from_bytes(
                data=video_bytes,
                mime_type=mime_type,
            )

            target = (target_language or "english").strip()

            prompt = f"""You are Velocity, an expert Indian Sign Language (ISL) and non-verbal assistive communication translator.

Carefully analyze the full temporal sequence of the video from start to finish (do not judge from a single static frame—track how the hands, face, and lips move over time) to decode what the person is communicating.

Analyze all visual cues together:
1. Indian Sign Language (ISL) signs — track start position, motion trajectory, two-handed vs one-handed interaction, and final hand shape for greetings, everyday phrases, questions, feelings, foods, animals, and objects.
2. Natural everyday hand gestures, pointing, and body expressions (angobhongima) used by non-verbal people.
3. Lip movements and silently mouthed words (lip-reading).
4. Facial expressions and head movements.

Rules:
- Determine the clearest, most natural English word, phrase, or sentence the person is expressing across the whole motion (for example: "Good morning", "Hello", "Thank you", "What is your name?", "I have a fever", "Please give me water").
- Always give your best helpful interpretation rather than refusing or saying the signing is unclear.
- Translate that exact meaning naturally into "{target}" using the native script of "{target}" (e.g., বাংলা for Bengali, देवनागरी for Hindi/Marathi, தமிழ் for Tamil, తెలుగు for Telugu, English for English).
- Return strictly valid JSON with exactly two keys:
  {{"english": "<recognized English meaning>", "translated": "<accurate translation in {target}>"}}"""

            last_error = None
            for candidate in self._candidate_models():
                try:
                    response = self.client.models.generate_content(
                        model=candidate,
                        contents=[video_part, prompt],
                        config=self._build_gen_config(candidate, json_mode=True),
                    )
                    raw_text = (response.text or "").strip()
                    if not raw_text:
                        continue
                    parsed = json.loads(raw_text)
                    en_val = str(parsed.get("english") or "").strip()
                    tr_val = str(parsed.get("translated") or en_val).strip()
                    if en_val or tr_val:
                        return {
                            "english": en_val or tr_val,
                            "translated": tr_val or en_val,
                        }
                except Exception as err:
                    last_error = err
                    logfire.warning(f"Gemini video model {candidate} failed: {err}")
                    continue

            raise RuntimeError(f"Gemini translation failed across candidate models: {last_error}")

        except (binascii.Error, ValueError):
            raise
        except Exception as error:
            raise RuntimeError(f"ISL translation failed: {error}") from error

    def translate_video(
        self,
        video_base64: str,
        mime_type: str = "video/mp4",
    ) -> str:
        res = self.translate_video_multilingual(
            video_base64=video_base64,
            mime_type=mime_type,
            target_language="english",
        )
        return res["english"]
