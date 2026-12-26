from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, model_validator


class UserConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email_id: EmailStr
    pasword: Optional[str] = None
    password: Optional[str] = None

    @model_validator(mode="after")
    def sync_password_fields(self):
        pwd = self.pasword if self.pasword is not None else self.password
        if not pwd:
            raise ValueError("Password is required")
        self.pasword = pwd
        self.password = pwd
        return self
