import re

SKILLS: dict[str, list[str]] = {
    "Python": ["python"],
    "Java": ["java"],
    "JavaScript": ["javascript", "js"],
    "TypeScript": ["typescript", "ts"],
    "Go": ["golang", "Go"],
    "Rust": ["rust"],
    "C++": ["c++"],
    "C#": ["c#"],
    "Ruby": ["ruby"],
    "PHP": ["php"],
    "Kotlin": ["kotlin"],
    "Swift": ["swift"],
    "Scala": ["scala"],
    "SQL": ["sql"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "React": ["react", "react.js", "reactjs"],
    "Angular": ["angular"],
    "Vue": ["vue", "vue.js", "vuejs"],
    "Next.js": ["next.js", "nextjs"],
    "Node.js": ["node.js", "nodejs"],
    "Express": ["express.js", "expressjs"],
    "Django": ["django"],
    "Flask": ["flask"],
    "FastAPI": ["fastapi"],
    "Spring Boot": ["spring boot"],
    "Ruby on Rails": ["ruby on rails", "rails"],
    ".NET": [".net", "asp.net"],
    "GraphQL": ["graphql"],
    "REST": ["restful", "REST"],
    "gRPC": ["grpc"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongodb", "mongo"],
    "Redis": ["redis"],
    "Elasticsearch": ["elasticsearch"],
    "Kafka": ["kafka"],
    "Spark": ["spark", "pyspark"],
    "Snowflake": ["snowflake"],
    "AWS": ["aws", "amazon web services"],
    "GCP": ["gcp", "google cloud"],
    "Azure": ["azure"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "Terraform": ["terraform"],
    "Linux": ["linux"],
    "Git": ["git"],
    "CI/CD": ["ci/cd"],
    "GitHub Actions": ["github actions"],
    "Jenkins": ["jenkins"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow"],
    "scikit-learn": ["scikit-learn", "sklearn"],
    "Machine Learning": ["machine learning", "ml"],
    "Tableau": ["tableau"],
    "Figma": ["figma"],
    "Jest": ["jest"],
    "Pytest": ["pytest"],
}

_BEFORE = r"(?<![\w+#.])"
_AFTER = r"(?![\w+#])"


def _alias_pattern(alias: str) -> str:
    escaped = re.escape(alias)
    return escaped if alias != alias.lower() else f"(?i:{escaped})"


_PATTERNS = {
    skill: re.compile(
        _BEFORE + "(?:" + "|".join(_alias_pattern(alias) for alias in aliases) + ")" + _AFTER
    )
    for skill, aliases in SKILLS.items()
}
_CANONICAL = {alias.lower(): skill for skill, aliases in SKILLS.items() for alias in aliases} | {
    skill.lower(): skill for skill in SKILLS
}


def extract_skills(text: str) -> list[str]:
    return sorted(skill for skill, pattern in _PATTERNS.items() if pattern.search(text))


def canonical_skill(name: str) -> str:
    return _CANONICAL.get(name.strip().lower(), name.strip())


def mentions(text: str, phrase: str) -> bool:
    return re.search(_BEFORE + f"(?i:{re.escape(phrase)})" + _AFTER, text) is not None
