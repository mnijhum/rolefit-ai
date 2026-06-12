"""Calls to the OpenAI API. All AI interaction happens here, backend-only.

Never log or return the API key or raw client errors that may contain it.
"""

import json
import re

from openai import OpenAI, OpenAIError

from app.core.config import settings
from app.prompts.analyze_gap_prompt import build_analyze_gap_prompt
from app.prompts.parse_resume_prompt import build_parse_resume_prompt
from app.prompts.tailor_resume_prompt import build_tailor_resume_prompt


class OpenAINotConfiguredError(Exception):
    """Raised when OPENAI_API_KEY is missing."""


class AIResponseError(Exception):
    """Raised when the model call fails or returns unusable output."""


# U+2014 em dash — hard-banned from all resume JSON text fields.
_EM_DASH = "\u2014"


def _strip_em_dashes(value: object) -> object:
    """Recursively remove em dashes from resume JSON string values."""
    if isinstance(value, str):
        return value.replace(_EM_DASH, " - ")
    if isinstance(value, dict):
        return {key: _strip_em_dashes(item) for key, item in value.items()}
    if isinstance(value, list):
        return [_strip_em_dashes(item) for item in value]
    return value


def _sanitize_resume_json(data: dict) -> dict:
    sanitized = _strip_em_dashes(data)
    if not isinstance(sanitized, dict):
        raise AIResponseError("The AI returned invalid resume JSON")
    return sanitized


def _get_client() -> OpenAI:
    if not settings.openai_api_key:
        raise OpenAINotConfiguredError(
            "OpenAI is not configured. Set the OPENAI_API_KEY environment variable."
        )
    return OpenAI(api_key=settings.openai_api_key)


def extract_json_from_response(content: str) -> dict:
    """Parse model output into a dict, tolerating markdown code fences."""
    text = content.strip()
    fenced = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, re.DOTALL)
    if fenced:
        text = fenced.group(1)
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise AIResponseError("The AI returned invalid JSON") from exc
    if not isinstance(data, dict):
        raise AIResponseError("The AI returned JSON that is not an object")
    return data


def _complete_json(prompt: str) -> dict:
    client = _get_client()
    try:
        response = client.chat.completions.create(
            model=settings.openai_model,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
        )
    except OpenAIError as exc:
        raise AIResponseError("The AI request failed") from exc

    content = response.choices[0].message.content
    if not content:
        raise AIResponseError("The AI returned an empty response")
    return extract_json_from_response(content)


def parse_resume_to_json(resume_text: str) -> dict:
    return _sanitize_resume_json(_complete_json(build_parse_resume_prompt(resume_text)))


def analyze_resume_gap(resume_json: dict, job_description: str) -> dict:
    return _complete_json(build_analyze_gap_prompt(resume_json, job_description))


def tailor_resume(
    resume_json: dict, job_description: str, gap_analysis: dict
) -> dict:
    return _sanitize_resume_json(
        _complete_json(
            build_tailor_resume_prompt(resume_json, job_description, gap_analysis)
        )
    )
