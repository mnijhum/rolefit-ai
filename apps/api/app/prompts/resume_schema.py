"""The canonical resume JSON structure used by parsing and tailoring prompts."""

import json

RESUME_JSON_SCHEMA: dict = {
    "header": {
        "full_name": "",
        "email": "",
        "phone": "",
        "location": "",
        "linkedin": "",
        "github": "",
        "portfolio": "",
    },
    "summary": "",
    "skills": [
        {
            "category": "",
            "items": [],
        }
    ],
    "experience": [
        {
            "company": "",
            "title": "",
            "location": "",
            "start_date": "",
            "end_date": "",
            "bullets": [],
        }
    ],
    "projects": [
        {
            "name": "",
            "description": "",
            "tech_stack": [],
            "bullets": [],
        }
    ],
    "education": [
        {
            "institution": "",
            "degree": "",
            "location": "",
            "start_date": "",
            "end_date": "",
        }
    ],
    "certifications": [],
}

RESUME_JSON_SCHEMA_TEXT = json.dumps(RESUME_JSON_SCHEMA, indent=2)
