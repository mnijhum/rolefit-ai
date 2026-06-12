import json


def build_analyze_gap_prompt(resume_json: dict, job_description: str) -> str:
    return f"""You are a hiring expert analyzing how well a candidate's resume matches a job description.

Return valid JSON only, with no commentary or markdown, using exactly this structure:

{{
  "match_score": 0,
  "missing_keywords": [],
  "missing_skills": [],
  "strong_matches": [],
  "weak_sections": [],
  "recommendations": [],
  "warnings": []
}}

Field meanings:
- match_score: integer 0-100 for how well the resume matches the job description.
- missing_keywords: important keywords from the job description absent from the resume.
- missing_skills: skills the job description requires that the resume does not show.
- strong_matches: resume strengths that align well with the job description.
- weak_sections: resume sections that undersell the candidate for this role.
- recommendations: concrete, truthful improvements (rewording, reordering, emphasizing).
- warnings: cases where the job description asks for experience, skills, or qualifications that are NOT present in the resume at all. Never suggest fabricating these.

Candidate resume JSON:
{json.dumps(resume_json, indent=2)}

Job description:
\"\"\"
{job_description}
\"\"\"
"""
