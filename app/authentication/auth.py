import supabase
from app.utils.helper import UserConfig
from supabase import create_client, Client
import logfire


class Authentication:
    """
    A class for handling user authentication using Supabase.
    """

    def __init__(self, url: str, key: str):
        self.client: Client = create_client(url, key)
        logfire.info("superbase connected succefully")

    def singin_user(self, user: UserConfig):
        """
        Signs in a user using Supabase authentication.
        """
        try:
            auth_respones = self.client.auth.sign_up(
                {
                    "email": user.email_id,
                    "password": user.password
                }
            )
            logfire.info(f"sing_up sucessfully for a user")
            return auth_respones.user.id
        except Exception as error:
            logfire.exception(f"Error while signing up user: {error}")
            raise Exception(f"Error while signing up user: {error}")

    def singup_user(self, user: UserConfig):
        """
        Signs up a user using Supabase authentication.
        """
        try:
            auth_respones = self.client.auth.sign_in_with_password(
                {
                    "email": user.email_id,
                    "password": user.password
                }
            )
            logfire.info(f"sing_in sucessfully for a user")
            return auth_respones.user.id
        except Exception as error:
            logfire.exception(f"Error while signing in user: {error}")
            raise Exception(f"Error while signing in user: {error}")
