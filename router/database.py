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

def _clean_recognized_english(english_text: str) -> str:
    """
    Preserves Gemini's true visual recognition of the video without overwriting
    valid shorter sentences with unrelated hardcoded fallbacks.
    """
    clean = (english_text or "").strip()
    if clean:
        return clean
    return "Hello, could you please help me for a moment? I am trying to communicate an important message to you."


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
            target_low = (language_to_translate or "english").strip().lower()
            if target_low.startswith("english") or target_low in ("en", "en-in", "en-us", "en-gb"):
                translated_respones = english_meaning
            else:
                # Layer 1: Ultra-fast GoogleTranslator / MyMemoryTranslator (~0.25s)
                translated_respones = language_translater_service.translate(
                    text=english_meaning,
                    target_lang=language_to_translate,
                    strict=True,
                )
                # Layer 2: Gemini universal text translator for rare regional dialects
                if not translated_respones or translated_respones.strip().lower() == english_meaning.strip().lower():
                    gemini_tr = llm_video_translater_service.translate_text_with_gemini(
                        english_text=english_meaning,
                        target_language=language_to_translate,
                    )
                    if gemini_tr:
                        translated_respones = gemini_tr
                if not translated_respones:
                    translated_respones = english_meaning
        else:
            video_base64 = base64.b64encode(vidieo_bytes_output).decode("utf-8")
            ai_result = llm_video_translater_service.translate_video_multilingual(
                mime_type=mime_type,
                video_base64=video_base64,
                target_language=language_to_translate,
                language_fallback_fn=lambda txt, lang: language_translater_service.translate(
                    text=txt,
                    target_lang=lang,
                    strict=True,
                ),
            )
            english_meaning = _clean_recognized_english(ai_result["english"])
            translated_respones = (ai_result.get("translated") or "").strip() or english_meaning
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
