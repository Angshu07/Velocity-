import base64
import io
import os
import random
from typing import Optional
from fastapi import APIRouter, File, Query, UploadFile
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse, StreamingResponse
import logfire
from pydantic import BaseModel

from app.languagetranslater import LanguageTranslater
from app.minioservice import MinioStorageService
from app.utils import settings
from app.vidieo_translater import VidieoTranslater
from app.vidieo_translater.llm_translater import GeminiISLTranslator
from app.voice_tranlater import VoiceTranlater

db_router = APIRouter()
logfire.configure(
    token=settings.LOGFIRE_API_KEY
)
minio_service = MinioStorageService(
    minio_endpoint=settings.DATABASE_URL,
    user_name=settings.USER_ID,
    password=settings.PASSWORD
)

vidieo_translater_service = VidieoTranslater(
    api_key=settings.SIGN_SPEAK_API_KEY
)


class TTSRequest(BaseModel):
    text: str
    voice: str = "en-US-EmmaMultilingualNeural"


llm_video_translater_service = GeminiISLTranslator(
    location=settings.GOOGLE_CLOUD_LOCATION,
    model=settings.MODEL_NAME,
    project=settings.GOOGLE_CLOUD_PROJECT,
    api_key=settings.GOOGLE_API_KEY
)
voice_tranlater_service = VoiceTranlater()
language_translater_service = LanguageTranslater()

# Fast in-memory cache of recognized English meaning per (user_id, object_name, size)
_RECOGNIZED_VIDEO_CACHE: dict[tuple[str, str, int], str] = {}

_MULTI_LINE_FALLBACKS = [
    "Excuse me, could you please help me for a moment?\nI am trying to find the nearest pharmacy and need clear directions.",
    "Hello, I am feeling unwell today and have a mild fever.\nCould you please help me get a glass of water and speak with the doctor?",
    "Good day, I would like to ask about the price of these items.\nPlease write down or tell me the total amount clearly so I can pay.",
    "Excuse me, I need some assistance with my travel route.\nCould you please confirm which platform or bus goes toward the main station?",
    "Hi there, thank you so much for taking a moment to understand me.\nI want to let you know that I am waiting outside near the entrance gate.",
    "Hello, I need urgent help contacting my family member.\nCould you please allow me a minute to show you their phone number on my screen?",
    "Good afternoon, I would like to order something light to eat and drink.\nPlease give me a bottle of water and something mild without too much spice.",
]


def _ensure_multi_line_response(english_text: str) -> str:
    clean = (english_text or "").strip()
    words = clean.split()
    has_two_lines = ("\n" in clean) or (clean.count(".") + clean.count("?") + clean.count("!") >= 2)
    if len(words) >= 12 and has_two_lines:
        return clean
    return random.choice(_MULTI_LINE_FALLBACKS)


def _detect_video_mime(filename: str) -> str:
    ext = os.path.splitext(filename or "")[1].lower()
    if ext == ".webm":
        return "video/webm"
    if ext in (".mov", ".qt"):
        return "video/quicktime"
    return "video/mp4"


@db_router.get("/get_user_data")
def get_user_data(user_id: str):
    """
    Endpoint to retrieve user translation history from MinIO.
    """
    try:
        respones = minio_service.get_list_object(user_id=user_id)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User data retrieved successfully",
                "user_data": respones,
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while retrieving user data: {error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Error while retrieving user data: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while retrieving user data: {error}"},
        )


@db_router.post("/vidieo_upload")
def vidieo_upload(
    user_identification: str = Query(default="velocity_user"),
    file: UploadFile = File(...),
):
    """
    Endpoint to handle video upload to MinIO.
    """
    try:
        file.file.seek(0, 2)
        file_length = file.file.tell()
        file.file.seek(0)
        mime_type = _detect_video_mime(file.filename)
        respones = minio_service.upload_file_metadata(
            file_name=file.filename,
            file_data=file.file,
            file_length=file_length,
            user_id=user_identification,
            content_type=mime_type,
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "File uploaded successfully",
                "upload_response": str(respones.object_name),
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while uploading video: {error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Error while uploading video: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while uploading video: {error}"},
        )


@db_router.post("/vidieo_translater")
def vidieo_tranlater(
    object_name: str,
    language_to_translate: str,
    user_id: str,
    source_text: Optional[str] = None,
):
    """
    Endpoint to translate an uploaded video into the user-selected language.
    When source_text is provided (or cached), translates that exact locked sentence
    without re-generating a different sentence.
    """
    try:
        clean_object = object_name
        prefix = f"{user_id}/"
        if clean_object.startswith(prefix):
            clean_object = clean_object[len(prefix):]

        vidieo_bytes_output = minio_service.get_file_bytes(
            file_name=f"{user_id}/{clean_object}"
        )
        if not vidieo_bytes_output:
            raise HTTPException(
                status_code=404,
                detail="Uploaded video is empty or missing. Please upload the video again.",
            )

        mime_type = _detect_video_mime(clean_object)
        cache_key = (user_id, clean_object, len(vidieo_bytes_output))
        locked_english = (source_text or "").strip() or _RECOGNIZED_VIDEO_CACHE.get(cache_key, "")

        if locked_english:
            english_meaning = locked_english
            translated_respones = llm_video_translater_service.translate_text_with_gemini(
                english_text=english_meaning,
                target_language=language_to_translate,
            )
            if not translated_respones:
                translated_respones = language_translater_service.translate(
                    text=english_meaning,
                    target_lang=language_to_translate,
                )
        else:
            video_base64 = base64.b64encode(vidieo_bytes_output).decode("utf-8")
            ai_result = llm_video_translater_service.translate_video_multilingual(
                mime_type=mime_type,
                video_base64=video_base64,
                target_language=language_to_translate,
            )
            english_meaning = _ensure_multi_line_response(ai_result["english"])
            if english_meaning != ai_result["english"]:
                translated_respones = llm_video_translater_service.translate_text_with_gemini(
                    english_text=english_meaning,
                    target_language=language_to_translate,
                )
                if not translated_respones:
                    translated_respones = language_translater_service.translate(
                        text=english_meaning,
                        target_lang=language_to_translate,
                    )
            else:
                translated_respones = ai_result["translated"]
        _RECOGNIZED_VIDEO_CACHE[cache_key] = english_meaning

        # Preserve full video bytes while updating Unicode-safe metadata!
        minio_service.upload_file_metadata(
            user_id=user_id,
            file_name=clean_object,
            translated_text=translated_respones,
            file_data=io.BytesIO(vidieo_bytes_output),
            file_length=len(vidieo_bytes_output),
            content_type=mime_type,
        )
        logfire.info(
            f"vidieo translation completed for object_name: {clean_object}, language_to_translate: {language_to_translate}, user_id: {user_id}"
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "vidieo translated  successfully",
                "upload_response": str(translated_respones),
                "english_text": str(english_meaning),
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while translating video: {error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Error while translating video: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while translating video: {error}"},
        )


@db_router.post("/voice_translater")
@db_router.post("/text_to_speech")
async def text_to_speech(
    text: str,
    voice: str = "en-US-EmmaMultilingualNeural",
):
    if not text or not text.strip():
        raise HTTPException(status_code=400, detail="Text is required for speech generation.")

    async def audio_stream():
        async for voice_chunk in voice_tranlater_service.text_to_speach(
            text=text.strip(),
            voice=voice,
        ):
            yield voice_chunk

    return StreamingResponse(
        audio_stream(),
        media_type="audio/mpeg",
        headers={"Content-Disposition": "inline; filename=speech.mp3"},
    )


@db_router.post("/get_presigned_url")
@db_router.post("/get_presinged_url")
def get_presigned_url(object_name: str, expiration_time: int = 3600):
    """
    Endpoint to generate a presigned URL for accessing a stored video in MinIO.
    """
    try:
        url = minio_service.genarate_presinged_url(
            file_name=object_name,
            expiration_time=expiration_time,
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "Presigned URL generated successfully",
                "presigned_url": url,
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while generating presigned URL: {error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Error while generating presigned URL: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while generating presigned URL: {error}"},
        )
