from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pypdf.errors import PyPdfError

from app.matching import Match, match
from app.resume import resume_text
from app.skills import extract_skills

MAX_RESUME_BYTES = 5 * 1024 * 1024

app = FastAPI()
app.add_middleware(
    CORSMiddleware, allow_origin_regex=r"chrome-extension://[a-p]{32}", allow_methods=["POST"]
)


class MatchRequest(BaseModel):
    description: str = Field(max_length=100_000)
    profile_skills: list[str] = Field(max_length=200)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/match")
def match_job(request: MatchRequest) -> Match:
    return match(request.description, request.profile_skills)


class ResumeSkills(BaseModel):
    skills: list[str]


@app.post("/resume/skills")
def resume_skills(file: UploadFile) -> ResumeSkills:
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=422, detail="Upload a PDF")
    data = file.file.read(MAX_RESUME_BYTES + 1)
    if len(data) > MAX_RESUME_BYTES:
        raise HTTPException(status_code=413, detail="Resume is larger than 5 MB")
    try:
        text = resume_text(data)
    except PyPdfError:
        raise HTTPException(status_code=422, detail="Could not read that PDF") from None
    return ResumeSkills(skills=extract_skills(text))
