from pydantic import BaseModel, Strict, ConfigDict, EmailStr


class UserConfig(BaseModel):
    model_config = ConfigDict(strict=True)
    email_id: EmailStr = Strict(True)
    pasword: str = Strict(True)
