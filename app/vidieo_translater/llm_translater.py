import base64
import binascii
import io
import json
import re
import time

from google import genai
from google.genai import types
import logfire


class GeminiISLTranslator:
    """
    High-accuracy, low-latency multimodal video interpreter for non-verbal and
    speech-impaired communication, using Gemini with minimal thinking overhead
    to prevent 504 DEADLINE_EXCEEDED timeouts.
    """

    def __init__(self, model: str, api_key: str, project: str, location: str):
        self.model = (model or "gemini-3.6-flash").strip()
        # 40s per-attempt HTTP timeout prevents hanging requests while giving
        # multimodal video inference plenty of room when thinking is minimal.
        fast_http = types.HttpOptions(
            timeout=40000,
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
        # Order fastest low-latency Flash multimodal models first so requests
        # complete in 2-5 seconds instead of hitting 504 DEADLINE_EXCEEDED.
        preferred = (
            "gemini-3.6-flash",
            "gemini-3.5-flash-lite",
            "gemini-3.5-flash",
            "gemini-2.5-flash",
            self.model,
        )
        for m in preferred:
            clean_m = (m or "").strip()
            if clean_m and clean_m not in models:
                models.append(clean_m)
        return models

    def _build_thinking_config(self, candidate: str):
        """
        Disable heavy multi-frame thinking chains that cause 504 DEADLINE_EXCEEDED
        on video inputs while preserving crisp visual perception.
        """
        lower = (candidate or "").lower()
        try:
            if "2.5" in lower:
                return types.ThinkingConfig(thinking_budget=0)
            if hasattr(types, "ThinkingLevel"):
                return types.ThinkingConfig(thinking_level=types.ThinkingLevel.MINIMAL)
            return types.ThinkingConfig(thinking_budget=0)
        except Exception:
            return None

    def _build_gen_config(
        self,
        candidate: str,
        is_small_video: bool = True,
        json_mode: bool = False,
        include_thinking: bool = True,
        max_tokens: int = 320,
    ):
        # Use MEDIUM resolution on compact clips (<= 2 MB) for sharper finger
        # handshape & lip-reading accuracy, and LOW on heavier videos for speed.
        resolution = (
            types.MediaResolution.MEDIA_RESOLUTION_MEDIUM
            if is_small_video
            else types.MediaResolution.MEDIA_RESOLUTION_LOW
        )
        kwargs = {
            "temperature": 0.2,
            "max_output_tokens": max_tokens,
            "media_resolution": resolution,
        }
        if json_mode:
            kwargs["response_mime_type"] = "application/json"
        if include_thinking:
            tc = self._build_thinking_config(candidate)
            if tc is not None:
                kwargs["thinking_config"] = tc
        return types.GenerateContentConfig(**kwargs)

    def _prepare_video_part(self, video_bytes: bytes, mime_type: str):
        """
        Attaches explicit 2-FPS sampling metadata so Gemini processes every key
        gesture transition, facial expression, and lip shape rapidly without
        choking on 30-60 FPS phone recordings. Uses Files API only for > 12 MB clips.
        """
        size_bytes = len(video_bytes)
        if size_bytes > 12 * 1024 * 1024:
            try:
                uploaded = self.client.files.upload(
                    file=io.BytesIO(video_bytes),
                    config=types.UploadFileConfig(mime_type=mime_type),
                )
                for _ in range(12):
                    state_name = getattr(getattr(uploaded, "state", None), "name", "")
                    if state_name != "PROCESSING":
                        break
                    time.sleep(0.8)
                    uploaded = self.client.files.get(name=uploaded.name)
                if getattr(getattr(uploaded, "state", None), "name", "") == "ACTIVE" or getattr(uploaded, "uri", None):
                    return uploaded
            except Exception as err:
                logfire.warning(f"Gemini Files API upload failed, falling back to inline bytes: {err}")

        # 2.0 FPS for standard clips captures fine sign & lip transitions;
        # 1.25 FPS for larger clips (> 5 MB) keeps latency under a few seconds.
        target_fps = 2.0 if size_bytes <= 5 * 1024 * 1024 else 1.25
        try:
            return types.Part(
                inline_data=types.Blob(data=video_bytes, mime_type=mime_type),
                video_metadata=types.VideoMetadata(fps=target_fps),
            )
        except Exception:
            return types.Part.from_bytes(
                data=video_bytes,
                mime_type=mime_type,
            )

    @staticmethod
    def _clean_plain_output(raw_text: str) -> str:
        text = (raw_text or "").strip()
        if not text:
            return ""
        # Strip accidental markdown code fences or JSON wrappers if returned
        text = re.sub(r"^```(?:json|text)?\s*", "", text, flags=re.IGNORECASE)
        text = re.sub(r"\s*```$", "", text)
        if text.startswith("{") and text.endswith("}"):
            try:
                obj = json.loads(text)
                for key in ("english", "message", "text", "translated"):
                    if obj.get(key):
                        text = str(obj[key]).strip()
                        break
            except Exception:
                pass
        text = text.strip().strip('"').strip("'").strip()
        return text

    def _generate_fast(self, candidate: str, contents, config_kwargs: dict):
        """
        Runs generate_content with minimal-thinking config, falling back cleanly
        without thinking_config if a specific model variant rejects that parameter.
        """
        try:
            cfg = self._build_gen_config(candidate, include_thinking=True, **config_kwargs)
            return self.client.models.generate_content(
                model=candidate,
                contents=contents,
                config=cfg,
            )
        except Exception as err:
            err_str = str(err).lower()
            if "thinking" in err_str or "invalid_argument" in err_str or "400" in err_str:
                cfg_no_think = self._build_gen_config(
                    candidate, include_thinking=False, **config_kwargs
                )
                return self.client.models.generate_content(
                    model=candidate,
                    contents=contents,
                    config=cfg_no_think,
                )
            raise

    def translate_text_with_gemini(self, english_text: str, target_language: str) -> str:
        """
        Fast, context-accurate translation of recognized English text into ANY
        target language or regional dialect via Gemini.
        """
        clean_en = (english_text or "").strip()
        target = (target_language or "english").strip()
        if (
            not clean_en
            or target.lower().startswith("english")
            or target.lower() in ("en", "en-in", "en-us", "en-gb")
        ):
            return clean_en

        prompt = (
            f"Translate the following first-person assistive spoken message naturally, "
            f"accurately, and idiomatically into {target}.\n"
            f"- Always use the authentic native writing script of {target} "
            f"(for example: Français with proper accents for French, বাংলা for Bengali, "
            f"देवनागरी for Hindi/Marathi/Sanskrit/Nepali, தமிழ் for Tamil, తెలుగు for Telugu, "
            f"ગુજરાતી for Gujarati, ಕನ್ನಡ for Kannada, മലയാളം for Malayalam, ଓଡ଼ିଆ for Odia, "
            f"ਪੰਜਾਬੀ for Punjabi, العربية for Arabic, 日本語 for Japanese, 한국어 for Korean, "
            f"简体中文 for Chinese Simplified).\n"
            f"- Preserve the exact meaning, politeness, and first-person tone.\n"
            f"- Return ONLY the translated text without quotes, labels, or explanations.\n\n"
            f"Message:\n{clean_en}"
        )

        for candidate in self._candidate_models():
            try:
                think_cfg = self._build_thinking_config(candidate)
                cfg_kwargs = {"temperature": 0.1, "max_output_tokens": 350}
                if think_cfg is not None:
                    cfg_kwargs["thinking_config"] = think_cfg
                try:
                    res = self.client.models.generate_content(
                        model=candidate,
                        contents=prompt,
                        config=types.GenerateContentConfig(**cfg_kwargs),
                    )
                except Exception:
                    cfg_kwargs.pop("thinking_config", None)
                    res = self.client.models.generate_content(
                        model=candidate,
                        contents=prompt,
                        config=types.GenerateContentConfig(**cfg_kwargs),
                    )
                out = self._clean_plain_output(res.text or "")
                if out:
                    return out
            except Exception as err:
                logfire.warning(f"Gemini text translation attempt on {candidate} failed: {err}")
                continue
        return ""

    def recognize_video_english(
        self,
        video_bytes: bytes,
        mime_type: str = "video/mp4",
    ) -> str:
        """
        Dedicated multimodal perception pass: focuses 100% of Gemini's visual
        attention on accurately decoding hand signs (ISL/ASL), natural gestures,
        lip movements (mouthed words), and facial/body expressions into a
        faithful, natural English spoken message.
        """
        if mime_type not in ("video/mp4", "video/webm", "video/quicktime"):
            mime_type = "video/mp4"

        is_small = len(video_bytes) <= 2 * 1024 * 1024
        video_part = self._prepare_video_part(video_bytes, mime_type)

        prompt = """You are Velocity, an expert assistive visual-communication interpreter trained in Indian Sign Language (ISL), American Sign Language (ASL), natural everyday hand gestures, lip-reading (mouthed speech/visemes), and facial/body expressions.

Carefully inspect the ENTIRE video from start to finish across all visual cues together:
1. LIP MOVEMENTS & MOUTHED SPEECH: Watch the person's lips closely. If they mouth or speak specific words or sentences, capture their exact words and intended message faithfully.
2. HAND SIGNS & GESTURES: Track handshapes, finger positions, palm orientation, placement near head/face/chin/chest/torso, and motion (e.g., greetings like Hello/Good morning/Good afternoon/Namaste, gratitude like Thank you, questions like What is your name, health signs like Fever/Injury/Pain, actions like Drink/Tea/Cook/Come/Give/Clean/Close, feelings like Busy/Cry/Fed up/Hug, or everyday items/topics).
3. FACIAL EXPRESSION & POSTURE: Observe eyebrow movement, eye contact, smile, head nods/shakes, pointing, or urgency to understand the exact emotional tone.

Accuracy & Formatting Rules:
- Stay strictly faithful to what the person ACTUALLY signs, gestures, or mouths in the video. Never invent unrelated topics or places that are not visually indicated.
- Articulate the recognized meaning as a clear, natural, polite first-person spoken message in 1 to 2 complete sentences (roughly 10 to 28 words) so a listener immediately understands the user.
  (Examples of faithful expansion: if the user signs "Fever", write "I am not feeling well right now and I have a fever. Could you please help me?"; if they sign "Hello", write "Hello! It is great to see you today, I hope you are doing well."; if they mouth or sign a full multi-phrase update, transcribe that full message accurately.)
- Output ONLY the final English spoken message as plain text — no JSON, no quotes, no bullet points, and no explanations."""

        last_error = None
        for idx, candidate in enumerate(self._candidate_models()):
            try:
                # On fallback retries (idx > 0), force LOW media resolution for maximum speed
                response = self._generate_fast(
                    candidate=candidate,
                    contents=[video_part, prompt],
                    config_kwargs={
                        "is_small_video": is_small and (idx == 0),
                        "json_mode": False,
                        "max_tokens": 260,
                    },
                )
                english_msg = self._clean_plain_output(response.text or "")
                if english_msg:
                    return english_msg
            except Exception as err:
                last_error = err
                logfire.warning(f"Gemini video recognition on {candidate} failed: {err}")
                continue

        raise RuntimeError(f"Gemini translation failed across candidate models: {last_error}")

    def translate_video_multilingual(
        self,
        video_base64: str,
        mime_type: str = "video/mp4",
        target_language: str = "english",
        language_fallback_fn=None,
    ) -> dict:
        """
        Two-stage decoupled pipeline:
        Stage 1: Ultra-fast, high-accuracy visual recognition into English (no JSON/foreign-script bottleneck).
        Stage 2: Universal target-language translation across all 320+ languages with multi-engine fallback.
        Returns {"english": "...", "translated": "..."}.
        """
        try:
            if video_base64.startswith("data:"):
                video_base64 = video_base64.split(",", 1)[1]

            video_bytes = base64.b64decode(video_base64, validate=True)
            if not video_bytes:
                raise ValueError("Video input is empty.")

            english_msg = self.recognize_video_english(
                video_bytes=video_bytes,
                mime_type=mime_type,
            )

            target = (target_language or "english").strip()
            target_low = target.lower()
            if target_low.startswith("english") or target_low in ("en", "en-in", "en-us", "en-gb"):
                return {"english": english_msg, "translated": english_msg}

            translated_msg = ""
            # Fast primary translation via LanguageTranslater (GoogleTranslator ~0.25s) if provided
            if callable(language_fallback_fn):
                try:
                    translated_msg = (language_fallback_fn(english_msg, target) or "").strip()
                except Exception as lf_err:
                    logfire.warning(f"Primary fast translator deferred to Gemini for '{target}': {lf_err}")

            # If fast translator returned unchanged English or empty (e.g. rare dialect), use Gemini text translator
            if not translated_msg or translated_msg.strip().lower() == english_msg.strip().lower():
                gemini_tr = self.translate_text_with_gemini(
                    english_text=english_msg,
                    target_language=target,
                )
                if gemini_tr:
                    translated_msg = gemini_tr

            return {
                "english": english_msg,
                "translated": translated_msg or english_msg,
            }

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
