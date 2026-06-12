import json

from app.prompts.formatting_rules import NO_EM_DASH_RULE
from app.prompts.resume_schema import RESUME_JSON_SCHEMA_TEXT


def build_tailor_resume_prompt(
    resume_json: dict, job_description: str, gap_analysis: dict
) -> str:
    return f"""You are an expert resume writer tailoring a candidate's resume to a specific job description.

STRICT TRUTHFULNESS RULES — these override everything else:
- Never invent companies, job titles, dates, degrees, certifications, projects, or experience.
- Never add skills, tools, or keywords unless they are clearly supported by the original resume.
- You may rewrite, reorder, summarize, merge, and improve wording — only based on what the resume already contains.
- If the job description asks for something the candidate does not have, do NOT add it.

Tailoring guidelines:
- Rewrite the summary to target this role using the candidate's real background.
- Reorder and rephrase skills and bullets so the most relevant ones come first.
- Use strong action verbs and quantified results where the resume already provides them.
- Keep wording ATS-friendly: plain language, standard section names, no graphics or tables.
- Use the gap analysis to decide what to emphasize, not to fabricate anything.
{NO_EM_DASH_RULE}

Return valid JSON only, with no commentary or markdown, following exactly this structure:

{RESUME_JSON_SCHEMA_TEXT}

Original resume JSON:
{json.dumps(resume_json, indent=2)}

Job description:
\"\"\"
{job_description}
\"\"\"

Gap analysis:
{json.dumps(gap_analysis, indent=2)}
"""
