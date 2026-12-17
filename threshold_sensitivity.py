import csv
import random
from collections import defaultdict
import statistics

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
        a = float(row["attendance_numeric"])
        s = float(row["study_hours_numeric"])
        g = float(row["previous_sgpa_analysis"])
        c = float(row["current_cgpa_analysis"])

        if c <= 0 or g <= 0 or not 0 <= a <= 100:
            continue

        records.append({
            "attendance": a,
            "study": s,
            "previous": g,
            "current": c
        })
    except (ValueError, TypeError):
        continue

rng = random.Random(SEED)
rng.shuffle(records)

folds = [[] for _ in range(FOLDS)]
for i, row in enumerate(records):
    folds[i % FOLDS].append(row)

def run_threshold(threshold):
    all_actual = []
    all_probabilities = []

    for fold_index in range(FOLDS):
        test = folds[fold_index]
        train = [
            row
            for i, fold in enumerate(folds)
            if i != fold_index
            for row in fold
        ]

        cutoffs = {
            "attendance": statistics.median(
                r["attendance"] for r in train
            ),
            "previous": statistics.median(
                r["previous"] for r in train
            )
        }

        counts = defaultdict(lambda: [0, 0])

        for row in train:
            a = "Low" if row["attendance"] < cutoffs["attendance"] else "High"
            g = "Low" if row["previous"] <= cutoffs["previous"] else "High"
            key = (a, g)

            index = 0 if row["current"] < threshold else 1
            counts[key][index] += 1

        for row in test:
            a = "Low" if row["attendance"] < cutoffs["attendance"] else "High"
            g = "Low" if row["previous"] <= cutoffs["previous"] else "High"
            lower, higher = counts[(a, g)]

            probability = (higher + ALPHA) / (
                lower + higher + 2 * ALPHA
            )

            actual = 1 if row["current"] >= threshold else 0

            all_actual.append(actual)
            all_probabilities.append(probability)

    tp = fp = tn = fn = 0
    brier = 0

    for actual, probability in zip(all_actual, all_probabilities):
        predicted = probability >= 0.5

        if actual == 1 and predicted:
            tp += 1
        elif actual == 0 and predicted:
            fp += 1
        elif actual == 0 and not predicted:
            tn += 1
        else:
            fn += 1

        brier += (probability - actual) ** 2

    total = len(all_actual)
    accuracy = (tp + tn) / total
    recall = tp / (tp + fn) if tp + fn else 0
    specificity = tn / (tn + fp) if tn + fp else 0
    balanced = (recall + specificity) / 2
    prevalence = sum(all_actual) / total

    print(f"\nCGPA threshold: {threshold:.2f}")
    print(f"Higher CGPA records: {sum(all_actual)} / {total}")
    print(f"Higher CGPA prevalence: {prevalence:.4f}")
    print(f"Accuracy: {accuracy:.4f}")
    print(f"Balanced Accuracy: {balanced:.4f}")
    print(f"Brier Score: {brier / total:.4f}")

print("========== TARGET THRESHOLD SENSITIVITY ==========")

for threshold in [3.00, 3.25, 3.50]:
    run_threshold(threshold)

print("\nAll predictions are out-of-fold.")
print("Features: Attendance + Previous SGPA.")
print("Thresholds are fixed before cross-validation.")
