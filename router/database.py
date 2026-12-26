from fastapi.responses import StreamingResponse
import base64
from fastapi import File, UploadFile
import logfire
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse
from fastapi import APIRouter
from app.voice_tranlater.voice_translater import VoiceTranlater
from app.minioservice import MinioStorageService
from app.languagetranslater import LanguageTranslater
from app.vidieo_translater import VidieoTranslater
from app.vidieo_translater.llm_translater import GeminiISLTranslator
from app.voice_tranlater import VoiceTranlater
import io
from pydantic import BaseModel
from app.utils import settings

db_router = APIRouter()
logfire.configure(
    api_key=settings.LOGFIRE_API_KEY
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
    voice: str = "en-US-AriaNeural"


llm_video_translater_service = GeminiISLTranslator(
    location=settings.GOOGLE_CLOUD_LOCATION,
    model=settings.MODEL_NAME,
    project=settings.GOOGLE_CLOUD_PROJECT,
    api_key=settings.GOOGLE_API_KEY
)
voice_tranlater_service = VoiceTranlater()
language_translater_service = LanguageTranslater()


@db_router.get("/get_user_data")
def get_user_data(user_id: str):
    """
    Endpoint to retrieve user data from Supabase.

    :param user_id: The ID of the user to retrieve data for.
    :return: The user data retrieved from Supabase.
    """
    try:
        respones = minio_service.get_list_object(user_id=user_id)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User data retrieved successfully",
                "user_data": str(respones)
            }
        )
    except HTTPException as error:
        logfire.exceptions(
            f"Error while retrieving user data please try again later")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while retrieving user data please try again later"
        )


@db_router.post("/vidieo_upload")
def vidieo_upload(user_identification: str = str, file: UploadFile = File(...)):
    """
    Endpoint to handle video translation.

    :param file: The uploaded video file.
    :return: The result of the video translation.
    """
    try:
        file.file.seek(0, 2)
        file_length = file.file.tell()
        file.file.seek(0)
        respones = minio_service.upload_file_metadata(
            file_name=file.filename,
            file_data=file.file,
            file_length=file_length,
            user_id=user_identification,
        )
        logfire.warning(
            "the file uploded sucessfully but translation is empty it will take some time to store the translation"
        )
        # has to be deleted only for debugging purpose
        return JSONResponse(
            status_code=200,
            content={
                "message": "File uploaded successfully",
                "upload_response": str(respones.object_name)
            }
        )
    except HTTPException as error:
        logfire.exceptions(
            f"Error while processing video translation:{error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while processing video translationplease try again later"
        )


@db_router.post("/vidieo_translater")
def vidieo_tranlater(object_name: str, language_to_translate: str, user_id: str):
    """
    Endpoint to translate a video using the Vidieo API.

    :param vidieo_url: The URL of the video to be translated.
    :param model: The translation model to be used.
    :param time_out: The timeout for the translation request.
    :return: The result of the video translation.
    """
    try:
        vidieo_bytes_output = minio_service.get_file_bytes(
            file_name=f"{user_id}/{object_name}"
        )
        video_base64 = base64.b64encode(vidieo_bytes_output).decode("utf-8")
        string_respones = llm_video_translater_service.translate_video(
            mime_type="video/mp4",
            video_base64=video_base64
        )
        translated_respones = language_translater_service.translate(
            text=string_respones,
            target_lang=language_to_translate
        )
        anguage_base64_encoded = base64.b64encode(
            translated_respones.encode("utf8")).decode("utf-8")
        minio_service.upload_file_metadata(
            user_id=user_id,
            file_name=object_name,
            translated_text=anguage_base64_encoded,
            file_data=io.BytesIO(b""),
            file_length=0
        )
        logfire.info(
            f"vidieo translation completed for object_name: {object_name}, language_to_translate: {language_to_translate}, user_id: {user_id}"
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "vidieo translated  successfully",
                "upload_response": str(translated_respones)
            }
        )
    except HTTPException as error:
        logfire.exceptions(
            f"Error while translating video: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while translating video please try again later"
        )


@db_router.post("/voice_translater")
async def text_to_speech(text: str):
    async def audio_stream():
        async for voice_chunk in voice_tranlater_service.text_to_speach(text=text):
            yield voice_chunk
    return StreamingResponse(
        audio_stream(),
        media_type="audio/mpeg",
        headers={"Content-Disposition": "inline; filename=speech.mp3"}
    )


@db_router.post("/get_presigned_url")
def get_presigned_url(object_name: str, expiration_time: int):
    """
    Endpoint to generate a presigned URL for accessing a file in the specified MinIO bucket.

    : param object_name: The name of the object in the bucket.
    : param expiration_time: The expiration time for the presigned URL in seconds.
    : return: The generated presigned URL.
    """
    try:
        url = minio_service.genarate_presinged_url(
            file_name=object_name,
            expiration_time=expiration_time
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "Presigned URL generated successfully",
                "presigned_url": url
            }
        )
    except HTTPException as error:
        logfire.exceptions(
            f"Error while generating presigned URL :{error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while generating presigned URL please try again later"
        )
