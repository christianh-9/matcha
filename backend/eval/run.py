import json
from pathlib import Path

from app.skills import extract_skills

EVAL_DIR = Path(__file__).parent


def evaluate(results: list[tuple[set[str], set[str]]]) -> dict[str, float]:
    true_positives = sum(len(found & labeled) for found, labeled in results)
    false_positives = sum(len(found - labeled) for found, labeled in results)
    false_negatives = sum(len(labeled - found) for found, labeled in results)

    found_total = true_positives + false_positives
    labeled_total = true_positives + false_negatives

    precision = true_positives / found_total if found_total else 0.0
    recall = true_positives / labeled_total if labeled_total else 0.0

    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"precision": precision, "recall": recall, "f1": f1}


def main() -> None:
    labels: dict[str, list[str]] = json.loads((EVAL_DIR / "labels.json").read_text())
    results = []
    for name, labeled_skills in labels.items():
        text = (EVAL_DIR / "postings" / name).read_text()
        found = set(extract_skills(text))
        labeled = set(labeled_skills)
        results.append((found, labeled))
        if found != labeled:
            print(name)
            print(f"  missed: {sorted(labeled - found)}")
            print(f"  extra:  {sorted(found - labeled)}")

    scores = evaluate(results)
    print(f"\n{len(results)} postings")
    for metric, value in scores.items():
        print(f"{metric:>9}: {value:.2f}")


if __name__ == "__main__":
    main()
