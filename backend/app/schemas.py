from datetime import datetime

from pydantic import BaseModel


class UserRegister(BaseModel):
    username: str
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    username: str

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    token: str
    user: UserOut


class ConversationOut(BaseModel):
    id: str
    title: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class ConversationRename(BaseModel):
    title: str


class ChatStreamRequest(BaseModel):
    conversation_id: str
    message: str
    mode: str = "chat"


class MessageOut(BaseModel):
    id: int
    role: str
    content: str
    reasoning_content: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}