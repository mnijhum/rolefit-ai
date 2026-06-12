from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env",),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = Field(
        default="development",
        validation_alias=AliasChoices("APP_ENV"),
    )
    database_url: str = "postgresql://postgres:postgres@localhost:5433/resume_tailor"
    frontend_origin: str = Field(
        default="http://localhost:3000",
        validation_alias=AliasChoices("FRONTEND_URL", "FRONTEND_ORIGIN"),
    )
    api_secret: str = Field(
        default="",
        validation_alias=AliasChoices("API_SECRET"),
    )

    # S3-compatible storage. Endpoint URL is optional (set for MinIO/R2/etc.).
    s3_access_key_id: str = ""
    s3_secret_access_key: str = ""
    s3_bucket_name: str = ""
    s3_region: str = ""
    s3_endpoint_url: str = ""

    max_upload_size_mb: int = 5

    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"


settings = Settings()
