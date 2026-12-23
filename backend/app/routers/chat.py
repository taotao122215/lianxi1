import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import SessionLocal, get_db
from ..deepseek_client import stream_chat
from ..deps import get_current_user
from ..models import Conversation, Message, User
from ..schemas import ChatStreamRequest, MessageOut

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.get("/history/{conv_id}", response_model=list[MessageOut])
def get_history(
    conv_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    conv = db.get(Conversation, conv_id)
    if conv is None or conv.user_id != user.id:
        raise HTTPException(status_code=404, detail="会话不存在")
    return (
        db.execute(
            select(Message).where(Message.conversation_id == conv_id).order_by(Message.id)
        )
        .scalars()
        .all()
    )


@router.post("/stream")
async def stream_chat_endpoint(
    body: ChatStreamRequest,
    user: User = Depends(get_current_user),
):
    db = SessionLocal()
    try:
        conv = db.get(Conversation, body.conversation_id)
        if conv is None or conv.user_id != user.id:
            raise HTTPException(status_code=404, detail="会话不存在")

        db.add(Message(conversation_id=conv.id, role="user", content=body.message))
        db.flush()
        if conv.title in ("新会话", "", None):
            conv.title = body.message[:20]
        history = (
            db.execute(
                select(Message).where(Message.conversation_id == conv.id).order_by(Message.id)
            )
            .scalars()
            .all()
        )
        messages = [{"role": m.role, "content": m.content} for m in history]
        db.commit()
    finally:
        db.close()

    async def event_stream():
        db2 = SessionLocal()
        reasoning_buf: list[str] = []
        content_buf: list[str] = []
        try:
            async for chunk in stream_chat(messages, body.mode):
                if chunk["reasoning"]:
                    reasoning_buf.append(chunk["reasoning"])
                    yield f"data: {json.dumps({'type': 'reasoning', 'text': chunk['reasoning']})}\n\n"
                if chunk["content"]:
                    content_buf.append(chunk["content"])
                    yield f"data: {json.dumps({'type': 'content', 'text': chunk['content']})}\n\n"

            msg = Message(
                conversation_id=body.conversation_id,
                role="assistant",
                content="".join(content_buf),
                reasoning_content="".join(reasoning_buf) or None,
            )
            db2.add(msg)
            conv2 = db2.get(Conversation, body.conversation_id)
            if conv2:
                conv2.updated_at = datetime.now()
            db2.commit()
            db2.refresh(msg)
            yield f"data: {json.dumps({'type': 'done', 'message_id': msg.id})}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        finally:
            db2.close()

    return StreamingResponse(event_stream(), media_type="text/event-stream")