"""Chat endpoint: a minimal real feature that calls a Mistral model as the app itself."""

from fastapi import APIRouter
from pydantic import BaseModel, Field
from utils.mistral import mistral_client

router = APIRouter()

CHAT_MODEL = "mistral-small-latest"


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    reply: str


@router.post("/chat", operation_id="chat", summary="Send a message to the app's Mistral model")
async def chat(request: ChatRequest) -> ChatResponse:
    client = mistral_client()
    completion = client.chat.complete(
        model=CHAT_MODEL,
        messages=[{"role": "user", "content": request.message}],
    )
    return ChatResponse(reply=completion.choices[0].message.content or "")
