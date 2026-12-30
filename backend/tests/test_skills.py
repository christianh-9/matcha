from app.skills import extract_skills


def test_finds_skills_by_any_alias_and_case():
    text = "We use PYTHON, Postgres and k8s. Experience with ReactJS is a plus."

    assert extract_skills(text) == ["Kubernetes", "PostgreSQL", "Python", "React"]


def test_does_not_find_a_skill_inside_another_word():
    assert extract_skills("Strong JavaScript skills") == ["JavaScript"]


def test_finds_skills_written_with_symbols():
    text = "Backend in C# and .NET, tools in C++. Deployed with CI/CD."

    assert extract_skills(text) == [".NET", "C#", "C++", "CI/CD"]


def test_matches_go_only_as_a_proper_name():
    assert extract_skills("Ready to go? Le's go build things.") == []
    assert extract_skills("Services written in Go and golang tooling") == ["Go"]


def test_finds_skills_at_the_end_of_a_sentence():
    assert extract_skills("our stack is Node.js. We also use Docker.") == ["Docker", "Node.js"]


def test_lists_each_skill_once():
    assert extract_skills("Python, python, and more Python") == ["Python"]


def test_returns_nothing_for_empty_text():
    assert extract_skills("") == []
