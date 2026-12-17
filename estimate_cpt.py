import csv
from collections import defaultdict

TRAIN_FILE = "bayesmind_train.csv"
ALPHA = 1

counts = defaultdict(lambda: [0, 0])

with open(TRAIN_FILE, newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        attendance = float(row["attendance"])
        study = float(row["study_hours"])
        previous = float(row["previous_sgpa"])

        a = "Low" if attendance < 93.5 else "High"
        s = "Low" if study <= 2 else "High"
        g = "Low" if previous <= 2.68 else "High"

        target = row["target"]
        key = (a, s, g)

        if target == "Lower CGPA":
            counts[key][0] += 1
        else:
            counts[key][1] += 1

print("========== TRAINING-ONLY EMPIRICAL CPT ==========")
print("Laplace alpha:", ALPHA)
print()
print("A | S | G | N | Lower | Higher | MLE Lower | MLE Higher | Smoothed Lower | Smoothed Higher")

for a in ["Low", "High"]:
    for s in ["Low", "High"]:
        for g in ["Low", "High"]:
            lower, higher = counts[(a, s, g)]
            total = lower + higher

            if total == 0:
                print(a, s, g, "NO TRAINING DATA")
                continue

            mle_lower = lower / total
            mle_higher = higher / total

            smoothed_lower = (lower + ALPHA) / (total + 2 * ALPHA)
            smoothed_higher = (higher + ALPHA) / (total + 2 * ALPHA)

            print(
                f"{a:4} | {s:4} | {g:4} | {total:3} | "
                f"{lower:3} | {higher:3} | "
                f"{mle_lower:.4f} | {mle_higher:.4f} | "
                f"{smoothed_lower:.4f} | {smoothed_higher:.4f}"
            )

print("\nAll probabilities are estimated from training data only.")
