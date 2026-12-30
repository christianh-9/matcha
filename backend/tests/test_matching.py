from app.matching import match


def test_scores_the_share_of_job_skills_you_have():
    result = match("We use Python, PostgreSQL, AWS and Docker.", ["python", "aws", "Figma"])

    assert result.matched == ["AWS", "Python"]
    assert result.missing == ["Docker", "PostgreSQL"]
    assert result.score == 50


def test_matches_profile_skills_written_as_aliases():
    assert match("Experience with PostgreSQL", ["postgres"]).matched == ["PostgreSQL"]


def test_counts_profile_skills_missing_from_the_dictionary():
    result = match("Frontend in Svelte and TypeScript", ["svelte"])
    assert result.matched == ["svelte"]
    assert result.missing == ["TypeScript"]
    assert result.score == 50


def test_has_no_score_when_the_job_lists_no_skills():
    result = match("Join our friendly team!", ["Python"])

    assert result.score is None
    assert result.matched == []
    assert result.missing == []
