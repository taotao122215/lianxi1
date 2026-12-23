import json
from collections.abc import AsyncIterator

import httpx

from .config import settings


def _model_for(mode: str) -> str:
    if mode == "reasoner":
        return settings.deepseek_reasoner_model
    return settings.deepseek_model


async def stream_chat(messages: list[dict], mode: str) -> AsyncIterator[dict]:
    payload: dict = {
        "model": _model_for(mode),
        "messages": messages,
        "stream": True,
    }
    if mode == "search":
        payload["enable_search"] = True

    headers = {
        "Authorization": f"Bearer {settings.deepseek_api_key}",
        "Content-Type": "application/json",
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(120.0, connect=10.0)) as client:
        async with client.stream(
            "POST",
            f"{settings.deepseek_api_base}/chat/completions",
            headers=headers,
            json=payload,
        ) as resp:
            if resp.status_code != 200:
                text = await resp.aread()
                raise RuntimeError(
                    f"DeepSeek API {resp.status_code}: {text.decode(errors='ignore')[:300]}"
                )
            async for line in resp.aiter_lines():
                if not line.startswith("data:"):
                    continue
                data = line[5:].strip()
                if data == "[DONE]":
                    break
                try:
                    chunk = json.loads(data)
                except json.JSONDecodeError:
                    continue
                delta = chunk.get("choices", [{}])[0].get("delta", {})
                yield {
                    "reasoning": delta.get("reasoning_content") or "",
                    "content": delta.get("content") or "",
                }