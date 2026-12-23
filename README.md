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

## Extension

Requires Node 26.

```sh
cd extension
npm install
npm run build
```

Load it in Chrome: open `chrome://extensions`, turn on Developer mode, click **Load unpacked**, and select `extension/dist`. After changes, rebuild and click the reload icon on the extension card.

Checks: `npm run lint`, `npm run typecheck`, `npm test`.