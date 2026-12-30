from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

EXTENSION = "chrome-extension://abcdefghijklmnopabcdefghijklmnop"


def test_returns_the_match_for_a_job():
    response = client.post(
        "/match", json={"description": "Python and Go services", "profile_skills": ["Python"]}
    )
    assert response.status_code == 200

    assert response.json() == {"score": 50, "matched": ["Python"], "missing": ["Go"]}


def test_rejects_a_request_without_a_description():
    response = client.post("/match", json={"profile_skills": []})

    assert response.status_code == 422


def test_allows_calls_from_the_extension_only():
    def preflight(origin: str):
        return client.options(
            "/match",
            headers={"Origin": origin, "Access-Control-Request-Method": "POST"},
        )

    assert preflight(EXTENSION).headers["access-control-allow-origin"] == EXTENSION
    assert "access-control-allow-origin" not in preflight("https://evil.example").headers
