from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8"
    )

    # Database settings
    DATABASE_URL: str
    USER_ID: str
    PASSWORD: str
    # Api key
    SIGN_SPEAK_API_KEY: str
    # model vidieo to language translater
    MODEL: str
    LOGFIRE_API_KEY: str
    SIGN_SPEAK_URL_ENDPOINT: str
    SUPERBASE_URL: str
    SUPERBASE_API_KEY: str
    MODEL_NAME: str
    GOOGLE_CLOUD_PROJECT: str
    GOOGLE_CLOUD_LOCATION: str
    GOOGLE_API_KEY: str
    LANDING_PAGE: str


settings = Settings()
