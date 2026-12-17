import openpyxl
import csv

INPUT_FILE = "Students_Performance_data_set.xlsx"
CLEAN_FILE = "bayesmind_dataset_cleaned.csv"
QUALITY_FILE = "bayesmind_dataset_quality_flags.csv"

wb = openpyxl.load_workbook(INPUT_FILE, data_only=True)
ws = wb.active

headers = [cell.value for cell in ws[1]]
records = list(ws.iter_rows(min_row=2, values_only=True))

ATTENDANCE = "Average attendance on class"
STUDY = "How many hour do you study daily?"
PREVIOUS = "What was your previous SGPA?"
CURRENT = "What is your current CGPA?"

def to_number(value):
    try:
        return float(str(value).strip())
    except (ValueError, TypeError):
        return None

cleaned_rows = []
flagged_rows = []

for excel_row, values in enumerate(records, start=2):
    original = dict(zip(headers, values))
    row = original.copy()
    flags = []

    attendance = to_number(original[ATTENDANCE])
    study = to_number(original[STUDY])
    previous = to_number(original[PREVIOUS])
    current = to_number(original[CURRENT])

    # Keep original columns unchanged.
    # Separate analysis columns are created below.

    if attendance is None:
        flags.append("Attendance is not a single numeric value")

    if study is None:
        flags.append("Study hours could not be converted to numeric")

    if previous == 0:
        flags.append("Previous SGPA is zero; meaning unverified")

    if current == 0:
        flags.append("Current CGPA is zero; meaning unverified")

    # Provisional treatment: zero grades are marked missing
    # only in analysis columns. Original values are preserved.
    row["attendance_numeric"] = attendance
    row["study_hours_numeric"] = study
    row["previous_sgpa_analysis"] = (
        None if previous == 0 else previous
    )
    row["current_cgpa_analysis"] = (
        None if current == 0 else current
    )

    row["previous_sgpa_zero_flag"] = previous == 0
    row["current_cgpa_zero_flag"] = current == 0
    row["attendance_missing_flag"] = attendance is None
    row["quality_flags"] = "; ".join(flags)
    row["source_excel_row"] = excel_row

    cleaned_rows.append(row)

    if flags:
        flagged_rows.append(row)

wb.close()

output_headers = headers + [
    "attendance_numeric",
    "study_hours_numeric",
    "previous_sgpa_analysis",
    "current_cgpa_analysis",
    "previous_sgpa_zero_flag",
    "current_cgpa_zero_flag",
    "attendance_missing_flag",
    "quality_flags",
    "source_excel_row"
]

def save_csv(filename, data):
    with open(filename, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(
            file,
            fieldnames=output_headers,
            extrasaction="ignore"
        )
        writer.writeheader()
        writer.writerows(data)

save_csv(CLEAN_FILE, cleaned_rows)
save_csv(QUALITY_FILE, flagged_rows)

print("\n========== CLEANING SUMMARY ==========")
print("Original records:", len(records))
print("Records retained:", len(cleaned_rows))
print("Records with quality flags:", len(flagged_rows))
print("Records deleted:", 0)

print("\n========== QUALITY FLAGS ==========")
print(
    "Attendance non-numeric:",
    sum(r["attendance_missing_flag"] for r in cleaned_rows)
)
print(
    "Previous SGPA zero:",
    sum(r["previous_sgpa_zero_flag"] for r in cleaned_rows)
)
print(
    "Current CGPA zero:",
    sum(r["current_cgpa_zero_flag"] for r in cleaned_rows)
)

print("\nGenerated files:")
print(CLEAN_FILE)
print(QUALITY_FILE)
print("\nOriginal Excel file was not modified.")
