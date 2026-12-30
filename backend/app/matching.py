from pydantic import BaseModel

from app.skills import SKILLS, canonical_skill, extract_skills, mentions


class Match(BaseModel):
    score: int | None
    matched: list[str]
    missing: list[str]


def match(description: str, profile_skills: list[str]) -> Match:
    mine = {canonical_skill(skill) for skill in profile_skills if skill.strip()}
    extra = {skill for skill in mine if skill not in SKILLS and mentions(description, skill)}
    wanted = set(extract_skills(description)) | extra

    matched = sorted(wanted & mine)
    score = round(100 * len(matched) / len(wanted)) if wanted else None
    return Match(score=score, matched=matched, missing=sorted(wanted - mine))
