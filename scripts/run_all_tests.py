import subprocess
import sys
from pathlib import Path

TESTS_DIR = Path(__file__).resolve().parent / "tests" / "pages"
SUITES = [
    "ts-001-login-page.py",
    "ts-002-guest-cart-checkout.py",
    "ts-003-rewards-coupons-orders.py",
    "ts-004-catalog-product-detail.py",
    "ts-005-cart-coupons-wallet.py",
    "ts-006-admin-dashboard.py",
]

failed = []
for suite in SUITES:
    script = TESTS_DIR / suite
    print(f"\n=== Running {suite} ===")
    res = subprocess.run([sys.executable, str(script)])
    if res.returncode != 0:
        failed.append(suite)

print("\n=== Summary ===")
if failed:
    print(f"Suites with errors: {', '.join(failed)}")
    sys.exit(1)
print("All 6 test suites finished. Check scripts/report/test-execution-report.xlsx for results.")
