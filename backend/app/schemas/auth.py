from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    role: str = "member"


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str = "member"


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    name: str | None = None
    role: str = "member"


class TokenData(BaseModel):
    email: str | None = None
