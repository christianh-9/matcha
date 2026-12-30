from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.matching import Match, match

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
