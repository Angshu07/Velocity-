from fastapi import File, UploadFile
import logfire
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse
from fastapi import APIRouter
from app.minioservice import MinioStorageService
from app.languagetranslater import LanguageTranslater
from app.vidieo_translater import VidieoTranslater
from app.voice_tranlater import VoiceTranlater
from app.utils import settings

router = APIRouter()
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
voice_tranlater_service = VoiceTranlater()
language_translater_service = LanguageTranslater()


@router.post("vidieo_upload")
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
            f"Error while processing video translation: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while processing video translation: {error}"
        )


@router.post("vidieo_tranlater")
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
            file_name=object_name
        )
        string_respones = vidieo_translater_service.translate_vidieo(
            model=settings.MODEL,
            time_out=360,
            api_url_endpoint=settings.SIGN_SPEAK_URL_ENDPOINT,
            sign_language="ins",
            video_bytes=vidieo_bytes_output,
            file_name=object_name
        )
        translated_respones = language_translater_service.translate(
            text=string_respones,
            target_lang=language_to_translate
        )
        return JSONResponse(
            status_code=200,
            content={
                "message": "vidieo translated  successfully",
                "upload_response": str(string_respones)
            }
        )
    except HTTPException as error:
        logfire.exceptions(f"Error while translating video: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while translating video please try again later"
        )
    finally:
        minio_service.upload_file_metadata(
            user_id=user_id,
            file_name=object_name,
            translated_text=translated_respones
        )
        logfire.info(
            f"vidieo translation completed for object_name: {object_name}, language_to_translate: {language_to_translate}, user_id: {user_id}"
        )


# Under development please do not use it for now
"""
Dooooooooooo Notttttttttttttt useeeeeeeeeeee
"""


@router.post("voice_tranlater")
def voice_tranlater(text: str):
    """
    Endpoint to translate voice input.

    :return: The result of the voice translation.
    """
    try:
        respones = voice_tranlater_service.text_to_voicetranlater(text)
        return respones
    except HTTPException as error:
        logfire.exceptions(f"Error while translating voice: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while translating voice: {error}"
        )
