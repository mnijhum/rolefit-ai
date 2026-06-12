from app.prompts.formatting_rules import NO_EM_DASH_RULE
from app.prompts.resume_schema import RESUME_JSON_SCHEMA_TEXT


def build_parse_resume_prompt(resume_text: str) -> str:
    return f"""You are a precise resume parser. Convert the resume text below into structured JSON.

Rules:
- Return valid JSON only, with no commentary or markdown.
- Follow exactly this structure (omit nothing, use empty strings or empty lists for missing fields):

{RESUME_JSON_SCHEMA_TEXT}

- Do NOT invent any information that is not present in the resume text.
- Preserve company names, job titles, dates, locations, projects, education, and certifications exactly as written.
- Keep each bullet point's meaning intact; do not embellish or add detail.
- If a section does not exist in the resume, return it empty.
{NO_EM_DASH_RULE}

Resume text:
\"\"\"
{resume_text}
\"\"\"
"""
