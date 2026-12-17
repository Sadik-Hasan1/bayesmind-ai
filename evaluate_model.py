import csv
from collections import defaultdict

ALPHA = 1
THRESHOLD = 0.50

# Rebuild CPT using training data ONLY
counts = defaultdict(lambda: [0, 0])

with open("bayesmind_train.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        a = "Low" if float(row["attendance"]) < 93.5 else "High"
        s = "Low" if float(row["study_hours"]) <= 2 else "High"
        g = "Low" if float(row["previous_sgpa"]) <= 2.68 else "High"

        key = (a, s, g)

        if row["target"] == "Lower CGPA":
            counts[key][0] += 1
        else:
            counts[key][1] += 1

# Evaluate on untouched test data
tp = fp = tn = fn = 0
brier_total = 0
predictions = []

with open("bayesmind_test.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        a = "Low" if float(row["attendance"]) < 93.5 else "High"
        s = "Low" if float(row["study_hours"]) <= 2 else "High"
        g = "Low" if float(row["previous_sgpa"]) <= 2.68 else "High"

        lower, higher = counts[(a, s, g)]
        probability_higher = (higher + ALPHA) / (
            lower + higher + 2 * ALPHA
        )

        actual = row["target"]
        predicted = (
            "Higher CGPA"
            if probability_higher >= THRESHOLD
            else "Lower CGPA"
        )

        actual_positive = actual == "Higher CGPA"
        predicted_positive = predicted == "Higher CGPA"

        if actual_positive and predicted_positive:
            tp += 1
        elif not actual_positive and predicted_positive:
            fp += 1
        elif not actual_positive and not predicted_positive:
            tn += 1
        else:
            fn += 1

        actual_value = 1 if actual_positive else 0
        brier_total += (probability_higher - actual_value) ** 2

        predictions.append({
            "source_excel_row": row["source_excel_row"],
            "actual": actual,
            "predicted": predicted,
            "probability_higher_cgpa": round(probability_higher, 6)
        })

total = tp + tn + fp + fn

accuracy = (tp + tn) / total if total else 0
precision = tp / (tp + fp) if tp + fp else 0
recall = tp / (tp + fn) if tp + fn else 0
specificity = tn / (tn + fp) if tn + fp else 0
f1 = (
    2 * precision * recall / (precision + recall)
    if precision + recall else 0
)
balanced_accuracy = (recall + specificity) / 2
brier = brier_total / total if total else 0

with open("bayesmind_test_predictions.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(
        f,
        fieldnames=[
            "source_excel_row",
            "actual",
            "predicted",
            "probability_higher_cgpa"
        ]
    )
    writer.writeheader()
    writer.writerows(predictions)

print("========== TEST SET EVALUATION ==========")
print("Test records:", total)
print("Classification threshold:", THRESHOLD)

print("\nCONFUSION MATRIX")
print("                  Predicted Lower | Predicted Higher")
print(f"Actual Lower      {tn:14} | {fp:16}")
print(f"Actual Higher     {fn:14} | {tp:16}")

print("\nMETRICS")
print(f"Accuracy:          {accuracy:.4f} ({accuracy*100:.2f}%)")
print(f"Precision:         {precision:.4f}")
print(f"Recall:            {recall:.4f}")
print(f"Specificity:       {specificity:.4f}")
print(f"F1-score:          {f1:.4f}")
print(f"Balanced Accuracy: {balanced_accuracy:.4f}")
print(f"Brier Score:       {brier:.4f}")

print("\nPrediction file created: bayesmind_test_predictions.csv")
print("CPT was estimated from training data only.")
