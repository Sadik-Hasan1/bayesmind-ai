import openpyxl
import csv
import random

INPUT = "Students_Performance_data_set.xlsx"
TRAIN_FILE = "bayesmind_train.csv"
TEST_FILE = "bayesmind_test.csv"

SEED = 42
TEST_RATIO = 0.20

wb = openpyxl.load_workbook(INPUT, data_only=True)
ws = wb.active

headers = [c.value for c in ws[1]]
rows = list(ws.iter_rows(min_row=2, values_only=True))

indices = {
    "attendance": headers.index("Average attendance on class"),
    "study": headers.index("How many hour do you study daily?"),
    "previous": headers.index("What was your previous SGPA?"),
    "current": headers.index("What is your current CGPA?")
}

records = []

for excel_row, row in enumerate(rows, start=2):
    try:
        attendance = float(str(row[indices["attendance"]]).strip())
        study = float(str(row[indices["study"]]).strip())
        previous = float(str(row[indices["previous"]]).strip())
        current = float(str(row[indices["current"]]).strip())

        if previous <= 0 or current <= 0:
            continue

        if attendance < 0 or study < 0:
            continue

        records.append({
            "source_excel_row": excel_row,
            "attendance": attendance,
            "study_hours": study,
            "previous_sgpa": previous,
            "current_cgpa": current,
            "target": "Higher CGPA" if current >= 3.25 else "Lower CGPA"
        })

    except (ValueError, TypeError):
        continue

# Stratified split by target class
rng = random.Random(SEED)
train_records = []
test_records = []

for label in ["Lower CGPA", "Higher CGPA"]:
    group = [r for r in records if r["target"] == label]
    rng.shuffle(group)

    test_count = round(len(group) * TEST_RATIO)

    test_records.extend(group[:test_count])
    train_records.extend(group[test_count:])

rng.shuffle(train_records)
rng.shuffle(test_records)

fields = [
    "source_excel_row",
    "attendance",
    "study_hours",
    "previous_sgpa",
    "current_cgpa",
    "target"
]

for filename, data in [
    (TRAIN_FILE, train_records),
    (TEST_FILE, test_records)
]:
    with open(filename, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(data)

def show_distribution(label, data):
    lower = sum(r["target"] == "Lower CGPA" for r in data)
    higher = sum(r["target"] == "Higher CGPA" for r in data)

    print(f"\n{label}: {len(data)} records")
    print(f"Lower CGPA: {lower}")
    print(f"Higher CGPA: {higher}")

print("========== STRATIFIED SPLIT ==========")
print("Random seed:", SEED)
print("Total complete records:", len(records))

show_distribution("TRAINING SET", train_records)
show_distribution("TEST SET", test_records)

print("\nFiles created:")
print(TRAIN_FILE)
print(TEST_FILE)
print("\nOriginal Excel file was not modified.")

wb.close()
