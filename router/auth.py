from fastapi import APIRouter
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Depends
from app.utils.helper import UserConfig
from app.utils.config import settings
from app.authentication.auth import Authentication
from supabase import create_client
import logfire

auth_router = APIRouter()
logfire.configure(
    api_key=settings.LOGFIRE_API_KEY
)
authnticater = Authentication(
    url=settings.SUPERBASE_URL,
    key=settings.SUPERBASE_API_KEY
)

Client = create_client(settings.SUPERBASE_URL, settings.SUPERBASE_API_KEY)
security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        response = Client.auth.get_user(credentials.credentials)
        return response.user

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


@auth_router.get("/profile")
def get_profile(user=Depends(get_current_user)):
    return {
        "user_id": user.id,
        "email": user.email
    }


@auth_router.post("/sign_up")
def sing_up(use: UserConfig):
    """
    Endpoint to handle user sign-up.
    """
    try:
        user_id = authnticater.singup_user(user=use)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed up successfully",
                "user_id": user_id
            }
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing up user: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing up user: {error}"
        )


@auth_router.post("/sing_in")
def sing_in(use: UserConfig):
    """
    Endpoint to handle user sign-in.
    """
    try:
        user_id = authnticater.singin_user(user=use)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed in successfully",
                "user_id": user_id
            }
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing in user: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing in user: {error}"
        )


@auth_router.post("/refresh_token")
def refresh_token(refresh_token: str):
    """
    Endpoint to refresh the access token using the provided refresh token.
    """
    try:
        new_tokens = authnticater.token_refersher(rfresh_token=refresh_token)
        return JSONResponse(
            status_code=200,
            content={
                "message": "Token refreshed successfully",
                "access_token": new_tokens.access_token,
                "refresh_token": new_tokens.refresh_token
            }
        )
    except HTTPException as error:
        logfire.exception(f"Error while refreshing token: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while refreshing token: {error}"
        )


@auth_router.delete("/sing_out")
def sing_out():
    """
    Endpoint to handle user sign-out.
    """
    try:
        authnticater.singout_user()
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed out successfully"
            }
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing out user: {error}")
        return JSONResponse(
            status_code=error.status_code,
            detail=f"Error while signing out user: {error}"
        )
