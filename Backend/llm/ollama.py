"""Ollama integration: health check (M1). Chat / JSON-schema calls arrive in M2."""

from __future__ import annotations

import httpx
from pydantic import BaseModel

from app.config import OllamaConfig
from app.errors import PipelineError


class OllamaStatus(BaseModel):
    """Result of a health check."""

    ok: bool
    code: str
    message: str
    fix: str | None = None
    model: str
    installed_models: list[str] = []


def model_available(wanted: str, installed: list[str]) -> bool:
    """True if `wanted` is installed. A bare name like 'llama3' matches 'llama3:latest'."""
    if wanted in installed:
        return True
    if ":" not in wanted:
        return f"{wanted}:latest" in installed
    return False


async def check_ollama(
    cfg: OllamaConfig, transport: httpx.AsyncBaseTransport | None = None
) -> OllamaStatus:
    """Check that Ollama is reachable and the configured model is installed."""
    base = {"model": cfg.model}
    try:
        async with httpx.AsyncClient(base_url=cfg.host, timeout=5.0, transport=transport) as client:
            resp = await client.get("/api/tags")
            resp.raise_for_status()
            data = resp.json()
    except httpx.HTTPError as exc:
        return OllamaStatus(
            ok=False,
            code="ollama_unreachable",
            message=f"Ollama isn't running at {cfg.host} ({type(exc).__name__}).",
            fix=(
                "Install Ollama from https://ollama.com/download, then start it "
                "(open the Ollama app, or run `ollama serve`)."
            ),
            **base,
        )
    except ValueError:
        return OllamaStatus(
            ok=False,
            code="ollama_bad_response",
            message=f"The service at {cfg.host} didn't answer like Ollama.",
            fix="Check `ollama.host` in config.yaml.",
            **base,
        )

    installed = [
        str(m.get("name") or m.get("model") or "")
        for m in data.get("models", [])
        if isinstance(m, dict)
    ]
    if not model_available(cfg.model, installed):
        return OllamaStatus(
            ok=False,
            code="ollama_model_missing",
            message=f"The model '{cfg.model}' isn't installed in Ollama.",
            fix=f"ollama pull {cfg.model}",
            installed_models=installed,
            **base,
        )
    return OllamaStatus(
        ok=True,
        code="ok",
        message=f"Ollama is ready with '{cfg.model}'.",
        installed_models=installed,
        **base,
    )


async def ensure_ollama(cfg: OllamaConfig) -> None:
    """Raise a PipelineError (with fix instructions) if Ollama can't be used."""
    status = await check_ollama(cfg)
    if not status.ok:
        raise PipelineError(status.code, status.message, status.fix)
