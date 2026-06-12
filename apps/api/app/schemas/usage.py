from pydantic import BaseModel


class UserUsageOut(BaseModel):
    plan: str
    status: str
    daily_tailor_limit: int
    daily_pdf_limit: int
    today_tailor_count: int
    today_pdf_download_count: int
    remaining_tailors_today: int
    remaining_pdfs_today: int
