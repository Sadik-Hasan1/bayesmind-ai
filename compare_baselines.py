import csv

ALPHA = 1

def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

train = read_csv("bayesmind_train.csv")
test = read_csv("bayesmind_test.csv")

# Train a one-feature CPT using Previous SGPA only
counts = {
    "Low": [0, 0],
    "High": [0, 0]
}

for row in train:
    g = "Low" if float(row["previous_sgpa"]) <= 2.68 else "High"

    if row["target"] == "Lower CGPA":
        counts[g][0] += 1
    else:
        counts[g][1] += 1

tp = fp = tn = fn = 0
brier_total = 0

for row in test:
    g = "Low" if float(row["previous_sgpa"]) <= 2.68 else "High"

    lower, higher = counts[g]
    probability = (higher + ALPHA) / (
        lower + higher + 2 * ALPHA
    )

    actual = row["target"]
    predicted = (
        "Higher CGPA" if probability >= 0.5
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

    y = 1 if actual_positive else 0
    brier_total += (probability - y) ** 2

total = len(test)
accuracy = (tp + tn) / total
precision = tp / (tp + fp) if tp + fp else 0
recall = tp / (tp + fn) if tp + fn else 0
f1 = (
    2 * precision * recall / (precision + recall)
    if precision + recall else 0
)
specificity = tn / (tn + fp) if tn + fp else 0
balanced = (recall + specificity) / 2
brier = brier_total / total

print("========== PREVIOUS SGPA-ONLY BASELINE ==========")
print("Test records:", total)
print(f"Accuracy:          {accuracy:.4f}")
print(f"Balanced Accuracy: {balanced:.4f}")
print(f"Precision:         {precision:.4f}")
print(f"Recall:            {recall:.4f}")
print(f"F1-score:          {f1:.4f}")
print(f"Brier Score:       {brier:.4f}")

print("\n========== COMPARISON ==========")
print("Three-feature BN accuracy: 0.7792")
print(f"Previous-SGPA-only accuracy: {accuracy:.4f}")
print("Three-feature BN Brier: 0.1687")
print(f"Previous-SGPA-only Brier: {brier:.4f}")
