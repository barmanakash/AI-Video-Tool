"""Application settings, loaded from config.yaml (all fields have safe defaults)."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Literal

import yaml
from pydantic import BaseModel, Field

# Backend/app/config.py -> project root is two levels above Backend/app
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONFIG_PATH = PROJECT_ROOT / "config.yaml"


class OllamaConfig(BaseModel):
    host: str = "http://localhost:11434"
    model: str = "qwen2.5:7b-instruct"
    temperature: float = 0.3
    timeout_seconds: float = 300.0


class VoiceConfig(BaseModel):
    engine: str = "kokoro"
    default_voice: str = "af_heart"
    speed: float = 1.0


class RenderProfile(BaseModel):
    width: int
    height: int
    fps: int


class RenderConfig(BaseModel):
    draft: RenderProfile = RenderProfile(width=1280, height=720, fps=24)
    final: RenderProfile = RenderProfile(width=1920, height=1080, fps=30)


class HardwareConfig(BaseModel):
    device: Literal["auto", "cpu", "cuda"] = "auto"


class WhisperConfig(BaseModel):
    model: str = "base"


class IngestConfig(BaseModel):
    caption_languages: list[str] = ["en", "en-US", "en-GB"]
    cookies_from_browser: str | None = None
    max_duration_minutes: int = 240


class PathsConfig(BaseModel):
    workspace: str = "workspace"
    output: str = "output"
    assets: str = "assets"
    voices: str = "voices"


class ServerConfig(BaseModel):
    host: str = "127.0.0.1"
    port: int = 8000
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]


class Settings(BaseModel):
    """All configuration. `root` is the folder relative paths are resolved from."""

    ollama: OllamaConfig = Field(default_factory=OllamaConfig)
    voice: VoiceConfig = Field(default_factory=VoiceConfig)
    render: RenderConfig = Field(default_factory=RenderConfig)
    hardware: HardwareConfig = Field(default_factory=HardwareConfig)
    whisper: WhisperConfig = Field(default_factory=WhisperConfig)
    ingest: IngestConfig = Field(default_factory=IngestConfig)
    paths: PathsConfig = Field(default_factory=PathsConfig)
    server: ServerConfig = Field(default_factory=ServerConfig)
    root: Path = Field(default=PROJECT_ROOT, exclude=True)

    def resolve(self, value: str) -> Path:
        """Resolve a configured path against `root` unless it is already absolute."""
        p = Path(value).expanduser()
        return p if p.is_absolute() else self.root / p

    @property
    def workspace_dir(self) -> Path:
        return self.resolve(self.paths.workspace)

    @property
    def output_dir(self) -> Path:
        return self.resolve(self.paths.output)

    @property
    def db_path(self) -> Path:
        return self.workspace_dir / "jobs.db"


def load_settings(path: Path | None = None) -> Settings:
    """Load settings from `path`, $AI_VIDEO_CONFIG, or the default config.yaml."""
    cfg_path = Path(path or os.environ.get("AI_VIDEO_CONFIG") or DEFAULT_CONFIG_PATH)
    data: dict = {}
    if cfg_path.exists():
        data = yaml.safe_load(cfg_path.read_text(encoding="utf-8")) or {}
    settings = Settings(**data)
    settings.root = cfg_path.resolve().parent
    return settings
