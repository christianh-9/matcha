# matcha

A Chrome extension that saves job postings, pulls out the skills they ask for, and shows how well they match your profile.

## Structure

- `extension/`: Chrome extension (Manifest V3, TypeScript, React)
- `backend/`: API for syncing saved jobs and profiles, and for skill matching (Python, FastAPI)

## Backend

Requires [uv](https://docs.astral.sh/uv/).

```sh
cd backend
uv sync
uv run fastapi dev app/main.py   # http://127.0.0.1:8000/health
uv run ruff check .
uv run pytest
```
