export interface UserUsage {
  plan: string;
  status: string;
  daily_tailor_limit: number;
  daily_pdf_limit: number;
  today_tailor_count: number;
  today_pdf_download_count: number;
  remaining_tailors_today: number;
  remaining_pdfs_today: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  image_url: string | null;
  plan: string;
  role: string;
  status: string;
  daily_tailor_limit: number | null;
  daily_pdf_limit: number | null;
  monthly_tailor_limit: number | null;
  monthly_pdf_limit: number | null;
  created_at: string;
  today_tailor_count: number;
  today_pdf_download_count: number;
}

export interface AdminUserList {
  items: AdminUser[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminUserListParams {
  search?: string;
  status?: string;
  role?: string;
  page?: number;
  page_size?: number;
}

export interface UsageSummary {
  total_users: number;
  active_users: number;
  suspended_users: number;
  admin_users: number;
  total_resumes: number;
  total_resume_versions: number;
  total_pdf_exports: number;
  today_tailor_count: number;
  today_pdf_download_count: number;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  admin_email: string | null;
  target_user_email: string | null;
  metadata_json: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditLogList {
  items: AuditLogEntry[];
  total: number;
  page: number;
  page_size: number;
}

export interface UserLimitsPayload {
  daily_tailor_limit?: number | null;
  daily_pdf_limit?: number | null;
  monthly_tailor_limit?: number | null;
  monthly_pdf_limit?: number | null;
}
