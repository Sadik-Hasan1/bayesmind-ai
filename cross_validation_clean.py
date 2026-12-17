import csv
import random
import statistics
from collections import defaultdict

ALPHA = 1
FOLDS = 5
SEED = 42

def load(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

data = load("bayesmind_dataset_cleaned.csv")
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

experiments = [
    ["Attendance"],
    ["Study"],
    ["Previous SGPA"],
    ["Attendance", "Study"],
    ["Attendance", "Previous SGPA"],
    ["Study", "Previous SGPA"],
    ["Attendance", "Study", "Previous SGPA"]
]

def feature_state(row, feature, cutoffs):
    if feature == "Attendance":
        return "Low" if row["attendance"] < cutoffs["attendance"] else "High"
    if feature == "Study":
        return "Low" if row["study_hours"] <= 2 else "High"
    if feature == "Previous SGPA":
        return "Low" if row["previous_sgpa"] <= cutoffs["previous_sgpa"] else "High"

def evaluate(train, test, features):
    # Learn feature thresholds from training data only.
    cutoffs = {
        "attendance": statistics.median(
            row["attendance"] for row in train
        ),
        "previous_sgpa": statistics.median(
            row["previous_sgpa"] for row in train
        )
    }

    counts = defaultdict(lambda: [0, 0])

    for row in train:
        key = tuple(
            feature_state(row, f, cutoffs) for f in features
        )
        index = 0 if row["target"] == "Lower CGPA" else 1
        counts[key][index] += 1

    tp = fp = tn = fn = 0
    brier_total = 0

    for row in test:
        key = tuple(
            feature_state(row, f, cutoffs) for f in features
        )
        lower, higher = counts[key]

        probability = (higher + ALPHA) / (
            lower + higher + 2 * ALPHA
        )

        actual = row["target"] == "Higher CGPA"
        predicted = probability >= 0.5

        if actual and predicted:
            tp += 1
        elif not actual and predicted:
            fp += 1
        elif not actual and not predicted:
            tn += 1
        else:
            fn += 1

        brier_total += (
            probability - (1 if actual else 0)
        ) ** 2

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

    return [
        accuracy,
        balanced,
        f1,
        brier_total / total
    ]

rng = random.Random(SEED)
class_rows = defaultdict(list)

for row in records:
    class_rows[row["target"]].append(row)

folds = [[] for _ in range(FOLDS)]

for rows in class_rows.values():
    rng.shuffle(rows)
    for i, row in enumerate(rows):
        folds[i % FOLDS].append(row)

print("Records:", len(records))
print("Fold sizes:", [len(fold) for fold in folds])
print("\n========== LEAKAGE-CONTROLLED 5-FOLD CV ==========")
print("Features | Accuracy mean±SD | Balanced mean±SD | F1 mean±SD | Brier mean±SD")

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
        variance = sum(
            (x - mean) ** 2 for x in values
        ) / (FOLDS - 1)
        summaries.append(
            f"{mean:.4f} ± {variance ** 0.5:.4f}"
        )

    print(
        f"{' + '.join(features):38} | "
        f"{summaries[0]} | {summaries[1]} | "
        f"{summaries[2]} | {summaries[3]}"
    )

print("\nFeature cutoffs are learned from each training fold only.")
print("Laplace smoothing alpha =", ALPHA)
print("Target definition remains fixed: CGPA >= 3.25.")
