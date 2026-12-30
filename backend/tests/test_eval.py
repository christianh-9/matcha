from eval.run import evaluate


def test_scores_found_skills_against_labels():
    results = [
        ({"Python", "AWS", "Swift"}, {"Python", "AWS", "Go"}),
        ({"React"}, {"React"}),
    ]

    scores = evaluate(results)

    assert scores["precision"] == 3 / 4
    assert scores["recall"] == 3 / 4
    assert scores["f1"] == 3 / 4


def test_scores_zero_when_nothing_is_found():
    assert evaluate([(set(), {"Python"})]) == {"precision": 0.0, "recall": 0.0, "f1": 0.0}
