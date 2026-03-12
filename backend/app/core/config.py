from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    app_host: str = "0.0.0.0"
    app_port: int = 8000

    mongo_uri: str
    mongo_db: str = "swiftboard"

    secret_key: str
    access_token_expire_minutes: int = 60


settings = Settings()
