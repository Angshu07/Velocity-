from fastapi.responses import RedirectResponse
from fastapi import APIRouter
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse
from app.utils.config import settings
from app.authentication.auth import Authentication
from supabase import create_client
import logfire
# "114aed82-a4e7-46d0-8416-a0246269fa62"
#  "1c463ec8-b2b8-40eb-9cb8-a4442f97f843"
auth_router = APIRouter()
logfire.configure(
    api_key=settings.LOGFIRE_API_KEY
)
authnticater = Authentication(
    url=settings.SUPERBASE_URL,
    key=settings.SUPERBASE_API_KEY
)

Client = create_client(settings.SUPERBASE_URL, settings.SUPERBASE_API_KEY)


@auth_router.post("/sign_up")
def sing_up(user_emil, password: str):
    """
    Endpoint to handle user sign-up.
    """
    try:
        user_id = authnticater.singup_user(email=user_emil, password=password)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed up successfully",
                "user_id": user_id.user.id
            }
        )
    except HTTPException as error:
        logfire.exception(
            f"Error while signing up user:{error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing up user please try again later"
        )


@auth_router.post("/sing_in")
def sing_in(useer_email, password):
    """
    Endpoint to handle user sign-in.
    """
    try:
        user_id = authnticater.singin_user(
            email=useer_email, password=password)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed in successfully",
                "user_id": user_id
            }
        )
    except HTTPException as error:
        logfire.exception(
            f"Error while signing in user :{error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing in userplease try again later"
        )


@auth_router.delete("/sing_out")
def sing_out():
    """
    Endpoint to handle user sign-out.
    """
    try:
        authnticater.singout_user()
        return RedirectResponse(
            url=settings.LANDING_PAGE,
            status_code=307
        )
    except HTTPException as error:
        logfire.exception(
            f"Error while signing out user:{error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing out user please try again later"
        )
