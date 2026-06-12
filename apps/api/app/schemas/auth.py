import uuid

from pydantic import BaseModel, EmailStr


class SyncUserRequest(BaseModel):
    email: EmailStr
    name: str | None = None
    image_url: str | None = None
    provider: str | None = None


class SyncUserResponse(BaseModel):
    id: uuid.UUID
    email: str
    name: str | None
    image_url: str | None
    role: str
    status: str
    plan: str

    model_config = {"from_attributes": True}


class CurrentUserOut(BaseModel):
    id: uuid.UUID
    email: str
    name: str | None
    image_url: str | None
    role: str
    status: str
    plan: str
    daily_tailor_limit: int | None
    daily_pdf_limit: int | None
    monthly_tailor_limit: int | None
    monthly_pdf_limit: int | None

    model_config = {"from_attributes": True}
