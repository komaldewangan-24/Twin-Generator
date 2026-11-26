from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)

    @field_validator("password")
    @classmethod
    def _within_bcrypt_limit(cls, value: str) -> str:
        # bcrypt silently ignores everything after 72 bytes, so a longer password would not be fully checked.
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes (about 72 characters).")
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(max_length=256)  # no minimum: older accounts may have shorter passwords


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}
