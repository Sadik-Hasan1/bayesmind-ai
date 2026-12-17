import csv
from collections import defaultdict

ALPHA = 1

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

train = load("bayesmind_train.csv")
test = load("bayesmind_test.csv")

def feature_state(row, feature):
    if feature == "Attendance":
        return "Low" if float(row["attendance"]) < 93.5 else "High"
    if feature == "Study":
        return "Low" if float(row["study_hours"]) <= 2 else "High"
    if feature == "Previous SGPA":
        return "Low" if float(row["previous_sgpa"]) <= 2.68 else "High"

def evaluate(features):
    counts = defaultdict(lambda: [0, 0])

    for row in train:
        key = tuple(feature_state(row, f) for f in features)
        index = 0 if row["target"] == "Lower CGPA" else 1
        counts[key][index] += 1

    tp = fp = tn = fn = 0
    brier_total = 0

    for row in test:
        key = tuple(feature_state(row, f) for f in features)
        lower, higher = counts[key]

        probability = (higher + ALPHA) / (
            lower + higher + 2 * ALPHA
        )

        actual_positive = row["target"] == "Higher CGPA"
        predicted_positive = probability >= 0.5

        if actual_positive and predicted_positive:
            tp += 1
        elif not actual_positive and predicted_positive:
            fp += 1
        elif not actual_positive and not predicted_positive:
            tn += 1
        else:
            fn += 1

        y = 1 if actual_positive else 0
        brier_total += (probability - y) ** 2

    total = len(test)
    accuracy = (tp + tn) / total
    recall = tp / (tp + fn) if tp + fn else 0
    specificity = tn / (tn + fp) if tn + fp else 0
    balanced = (recall + specificity) / 2
    precision = tp / (tp + fp) if tp + fp else 0
    f1 = (
        2 * precision * recall / (precision + recall)
        if precision + recall else 0
    )
    brier = brier_total / total

    return accuracy, balanced, f1, brier

experiments = [
    ["Attendance"],
    ["Study"],
    ["Previous SGPA"],
    ["Attendance", "Study"],
    ["Attendance", "Previous SGPA"],
    ["Study", "Previous SGPA"],
    ["Attendance", "Study", "Previous SGPA"]
]

print("========== FEATURE ABLATION RESULTS ==========")
print("Features | Accuracy | Balanced Acc. | F1 | Brier")

for features in experiments:
    metrics = evaluate(features)
    print(
        f"{' + '.join(features):38} | "
        f"{metrics[0]:.4f} | {metrics[1]:.4f} | "
        f"{metrics[2]:.4f} | {metrics[3]:.4f}"
    )

print("\nAll experiments use the same train/test split.")
print("All CPTs are estimated from training data only.")
