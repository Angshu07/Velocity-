from typing import Optional
from fastapi import APIRouter, Body
from fastapi.exceptions import HTTPException
from fastapi.responses import JSONResponse, RedirectResponse
from app.utils.helper import UserConfig
from app.utils.config import settings
from app.authentication.auth import Authentication
from supabase import create_client
import logfire

auth_router = APIRouter()
logfire.configure(
    token=settings.LOGFIRE_API_KEY
)
authnticater = Authentication(
    url=settings.SUPERBASE_URL,
    key=settings.SUPERBASE_API_KEY
)

Client = create_client(settings.SUPERBASE_URL, settings.SUPERBASE_API_KEY)


def _resolve_user_config(
    body_user: Optional[UserConfig],
    query_email: Optional[str],
    query_password: Optional[str],
) -> UserConfig:
    if body_user is not None:
        return body_user
    if query_email and query_password:
        return UserConfig(email_id=query_email, password=query_password)
    raise HTTPException(
        status_code=422,
        detail="Provide email_id and password in JSON body or query parameters.",
    )


@auth_router.post("/sign_up")
def sing_up(
    use: Optional[UserConfig] = Body(default=None),
    user_emil: Optional[str] = None,
    password: Optional[str] = None,
):
    """
    Endpoint to handle user sign-up.
    """
    try:
        user_cfg = _resolve_user_config(use, user_emil, password)
        user_id = authnticater.singup_user(user=user_cfg)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed up successfully",
                "user_id": str(user_id),
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing up user:{error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Unexpected error while signing up user: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while signing up user: {error}"},
        )


@auth_router.post("/sing_in")
def sing_in(
    use: Optional[UserConfig] = Body(default=None),
    useer_email: Optional[str] = None,
    password: Optional[str] = None,
):
    """
    Endpoint to handle user sign-in.
    """
    try:
        user_cfg = _resolve_user_config(use, useer_email, password)
        user_id = authnticater.singin_user(user=user_cfg)
        return JSONResponse(
            status_code=200,
            content={
                "message": "User signed in successfully",
                "user_id": str(user_id),
            },
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing in user :{error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Unexpected error while signing in user: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while signing in user: {error}"},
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
            status_code=307,
        )
    except HTTPException as error:
        logfire.exception(f"Error while signing out user:{error}")
        return JSONResponse(
            status_code=error.status_code,
            content={"detail": str(error.detail)},
        )
    except Exception as error:
        logfire.exception(f"Unexpected error while signing out user: {error}")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Error while signing out user: {error}"},
        )
