export interface ResumeHeader {
  full_name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface SkillGroup {
  category?: string;
  items?: string[];
}

export interface ExperienceEntry {
  company?: string;
  title?: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  bullets?: string[];
}

export interface ProjectEntry {
  name?: string;
  description?: string;
  tech_stack?: string[];
  bullets?: string[];
}

export interface EducationEntry {
  institution?: string;
  degree?: string;
  location?: string;
  start_date?: string;
  end_date?: string;
}

export type SpacingMode = "compact" | "normal" | "relaxed";

/** Editor display mode — local UI state only, does not change preview rendering. */
export type PageMode = "one-page" | "two-page" | "auto";

export interface ResumeSettings {
  spacing?: SpacingMode;
}

export interface ResumeJson {
  header?: ResumeHeader;
  summary?: string;
  skills?: SkillGroup[];
  experience?: ExperienceEntry[];
  projects?: ProjectEntry[];
  education?: EducationEntry[];
  certifications?: string[];
  settings?: ResumeSettings;
}

export interface GapAnalysis {
  match_score?: number;
  missing_keywords?: string[];
  missing_skills?: string[];
  strong_matches?: string[];
  weak_sections?: string[];
  recommendations?: string[];
  warnings?: string[];
}

export interface ResumeUploadResponse {
  id: string;
  original_filename: string;
  file_url: string;
  file_type: string;
  extracted_text_preview: string;
}

export interface TailorGenerateRequest {
  resume_id: string;
  title?: string | null;
  company?: string | null;
  job_description: string;
}

export interface TailorGenerateResponse {
  version_id: string;
  job_description_id: string;
  match_score: number | null;
  analysis_json: GapAnalysis;
  resume_json: ResumeJson;
  status: string;
}

export interface PdfDownloadResponse {
  pdf_url: string;
  version_id: string;
  expires_in: number;
}

export interface ResumeVersion {
  id: string;
  resume_id: string;
  job_description_id: string;
  title: string | null;
  status: string;
  analysis_json: GapAnalysis | null;
  resume_json: ResumeJson | null;
  template_id: string | null;
  has_pdf: boolean;
  pdf_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResumeVersionListItem {
  id: string;
  title: string | null;
  status: string;
  match_score: number | null;
  has_pdf: boolean;
  pdf_url: string | null;
  created_at: string;
  updated_at: string;
}
