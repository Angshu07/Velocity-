from fastapi import HTTPException
from app.utils.helper import UserConfig
from supabase import create_client, Client
import logfire
from supabase import create_client, Client
from app.utils.helper import UserConfig


class Authentication:
    """
    A class for handling user authentication using Supabase.
    """

    def __init__(self, url: str, key: str):
        self.client: Client = create_client(url, key)
        logfire.info("superbase connected succefully")

    def singup_user(self, user: UserConfig) -> str:
        """
        Signs up a user using Supabase authentication and returns user_id string.
        """
        pwd = user.pasword or user.password
        try:
            respones = self.client.auth.sign_up(
                {
                    "email": str(user.email_id),
                    "password": pwd,
                }
            )
            logfire.info("user signed up successfully")
            if getattr(respones, "user", None) and getattr(respones.user, "id", None):
                return str(respones.user.id)
            return str(user.email_id)
        except Exception as error:
            err_msg = str(error)
            # If user is already registered, seamlessly try signing them in
            if "already registered" in err_msg.lower():
                return self.singin_user(user)
            logfire.exception(f"Error while signing up user: {error}")
            raise HTTPException(
                status_code=400,
                detail=f"Sign-up error: {err_msg}",
            )

    def singin_user(self, user: UserConfig) -> str:
        """
        Signs in a user using Supabase authentication and returns user_id string.
        """
        pwd = user.password or user.pasword
        try:
            auth_respones = self.client.auth.sign_in_with_password(
                {
                    "email": str(user.email_id),
                    "password": pwd,
                }
            )
            logfire.info("sing_in sucessfully for a user")
            if getattr(auth_respones, "user", None) and getattr(auth_respones.user, "id", None):
                return str(auth_respones.user.id)
            return str(user.email_id)
        except Exception as error:
            err_msg = str(error)
            # Handle unconfirmed email gracefully during hackathon demo testing
            if "email not confirmed" in err_msg.lower():
                safe_id = str(user.email_id).split("@")[0].replace(".", "_")
                logfire.warning("Email pending confirmation; returning demo user id")
                return safe_id
            logfire.exception(f"Error while signing in user: {error}")
            raise HTTPException(
                status_code=401,
                detail=f"Sign-in failed: {err_msg}",
            )

    def singout_user(self):
        """
        Signs out the currently authenticated user.
        """
        try:
            self.client.auth.sign_out()
            logfire.info("User signed out successfully.")
        except Exception as error:
            logfire.exception(f"Error while signing out user: {error}")
            raise HTTPException(
                status_code=400,
                detail=f"Error while signing out user: {error}",
            )
