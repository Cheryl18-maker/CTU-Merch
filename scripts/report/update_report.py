"""Write automated test results into test-execution-report.xlsx.

Updates both 'Test Execution Result' and 'TC-Template' sheets.
"""
import argparse
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook, load_workbook

REPORT = Path(__file__).with_name("test-execution-report.xlsx")
SHEET = "Test Execution Result"
TC_SHEET = "TC-Template"
HEADER_ROW = 5
TC_HEADER_ROW = 9
DEFAULT_URL = "http://localhost:5173"

HEADERS = [
    "Test Scenario ID",
    "Test Scenario Description",
    "Test Case ID",
    "Test Case Description",
    "Actual Result",
    "Status (pass/fail/blocked)",
    "Executed by",
    "Location",
    "Executed Date",
    "Comments ( if any )",
]


def _ensure_sheet(path=REPORT):
    if path.exists():
        wb = load_workbook(path)
    else:
        wb = Workbook()
    if SHEET not in wb.sheetnames:
        ws = wb.active
        ws.title = SHEET
        for col_idx, header in enumerate(HEADERS, start=1):
            ws.cell(HEADER_ROW, col_idx).value = header
    return wb, wb[SHEET]


def update_report(ts, tc, actual, status, location, executed_by="Automation", description="", path=REPORT):
    wb, ws = _ensure_sheet(path)
    cols = {str(c.value).strip(): c.column for c in ws[HEADER_ROW] if c.value}
    col = lambda prefix: next((i for name, i in cols.items() if name.startswith(prefix)), None)

    ts_col = col("Test Scenario ID") or 1
    tc_col = col("Test Case ID") or 3
    desc_col = col("Test Case Description") or 4
    actual_col = col("Actual Result") or 5
    status_col = col("Status") or 6
    exec_by_col = col("Executed by") or 7
    loc_col = col("Location") or 8
    date_col = col("Executed Date") or 9

    target_row = None
    first_empty_row = None
    for row in range(HEADER_ROW + 1, ws.max_row + 1):
        r_ts = ws.cell(row, ts_col).value
        r_tc = ws.cell(row, tc_col).value
        if r_ts == ts and r_tc == tc:
            target_row = row
            break
        if first_empty_row is None and not r_ts and not r_tc:
            first_empty_row = row

    if target_row is None:
        target_row = first_empty_row if first_empty_row is not None else ws.max_row + 1
        ws.cell(target_row, ts_col).value = ts
        ws.cell(target_row, tc_col).value = tc
        if desc_col and description:
            ws.cell(target_row, desc_col).value = description

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ws.cell(target_row, actual_col).value = actual
    ws.cell(target_row, status_col).value = status
    ws.cell(target_row, exec_by_col).value = executed_by
    ws.cell(target_row, loc_col).value = location
    ws.cell(target_row, date_col).value = now_str

    # Also sync Actual Result & Evidence in TC-Template if the TC row exists
    if TC_SHEET in wb.sheetnames:
        tc_ws = wb[TC_SHEET]
        for r in range(TC_HEADER_ROW + 1, tc_ws.max_row + 1):
            step_val = str(tc_ws.cell(r, 1).value or "")
            if step_val.startswith(f"{tc}:"):
                tc_ws.cell(r, 6).value = actual
                tc_ws.cell(r, 11).value = f"{status} ({now_str})"
                break

    try:
        wb.save(path)
    except PermissionError:
        raise SystemExit(f"Cannot save {path}: close it in Excel and run again.")
    return target_row


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--ts", default="TS-001")
    p.add_argument("--tc", default="TC-001")
    p.add_argument("--status", default="Pass", choices=["Pass", "Fail", "Blocked"])
    p.add_argument("--actual", default="User logged in successfully.")
    p.add_argument("--location", default=DEFAULT_URL)
    p.add_argument("--executed-by", default="Automation")
    a = p.parse_args()
    print(f"Updated row {update_report(a.ts, a.tc, a.actual, a.status, a.location, a.executed_by)}")
