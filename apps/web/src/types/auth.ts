export interface SyncUserResponse {
  id: string;
  email: string;
  name: string | null;
  image_url: string | null;
  role: string;
  status: string;
  plan: string;
}

export interface BackendUser extends SyncUserResponse {
  daily_tailor_limit: number | null;
  daily_pdf_limit: number | null;
  monthly_tailor_limit: number | null;
  monthly_pdf_limit: number | null;
}
