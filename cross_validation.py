import csv
import random
from collections import defaultdict

ALPHA = 1
FOLDS = 5
SEED = 42

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

data = load("bayesmind_dataset_cleaned.csv")

# Use the same complete records and target definitions as before.
records = []

for row in data:
    try:
        attendance = float(row["attendance_numeric"])
        study = float(row["study_hours_numeric"])
        previous = float(row["previous_sgpa_analysis"])
        current = float(row["current_cgpa_analysis"])

        if current <= 0 or previous <= 0:
            continue

        if attendance < 0 or attendance > 100:
            continue

        records.append({
            "attendance": attendance,
            "study_hours": study,
            "previous_sgpa": previous,
            "target": "Higher CGPA" if current >= 3.25 else "Lower CGPA"
        })
    except (ValueError, TypeError):
        continue

def feature_state(row, feature):
    if feature == "Attendance":
        return "Low" if row["attendance"] < 93.5 else "High"
    if feature == "Study":
        return "Low" if row["study_hours"] <= 2 else "High"
    if feature == "Previous SGPA":
        return "Low" if row["previous_sgpa"] <= 2.68 else "High"

experiments = [
    ["Attendance"],
    ["Study"],
    ["Previous SGPA"],
    ["Attendance", "Study"],
    ["Attendance", "Previous SGPA"],
    ["Study", "Previous SGPA"],
    ["Attendance", "Study", "Previous SGPA"]
]

# Create stratified folds.
rng = random.Random(SEED)
class_rows = defaultdict(list)

for row in records:
    class_rows[row["target"]].append(row)

folds = [[] for _ in range(FOLDS)]

for label, rows in class_rows.items():
    rng.shuffle(rows)
    for i, row in enumerate(rows):
        folds[i % FOLDS].append(row)

def evaluate(train, test, features):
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

    return [accuracy, balanced, f1, brier]

print("Records:", len(records))
print("Fold sizes:", [len(fold) for fold in folds])
print("\n========== 5-FOLD CROSS-VALIDATION ==========")
print("Feature set | Accuracy mean±SD | Balanced mean±SD | F1 mean±SD | Brier mean±SD")

for features in experiments:
    results = []

    for fold_index in range(FOLDS):
        test = folds[fold_index]
        train = [
            row
            for i, fold in enumerate(folds)
            if i != fold_index
            for row in fold
        ]

        results.append(evaluate(train, test, features))

    summaries = []

    for metric_index in range(4):
        values = [result[metric_index] for result in results]
        mean = sum(values) / FOLDS
        variance = sum((x - mean) ** 2 for x in values) / (FOLDS - 1)
        sd = variance ** 0.5
        summaries.append(f"{mean:.4f} ± {sd:.4f}")

    print(
        f"{' + '.join(features):38} | "
        f"{summaries[0]} | {summaries[1]} | "
        f"{summaries[2]} | {summaries[3]}"
    )

print("\nEach fold uses training-only CPT estimation with Laplace smoothing.")
print("All models use identical stratified folds.")
print("SD is the sample standard deviation across the five folds.")
