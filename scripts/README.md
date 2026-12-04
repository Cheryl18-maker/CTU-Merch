# CTU Merch Kiosk — Selenium Automated Tests & Excel Report

## Structure
- `scripts/tests/pages/ts-001-login-page.py` — Login & Admin role tests (`TC-001`–`TC-003`)
- `scripts/tests/pages/ts-002-guest-cart-checkout.py` — Guest add-to-cart, Cash/GCash checkout & redirect tests (`TC-004`–`TC-006`)
- `scripts/tests/pages/ts-003-rewards-coupons-orders.py` — Guest restrictions & student Order History tests (`TC-007`–`TC-009`)
- `scripts/tests/pages/ts-004-catalog-product-detail.py` — Category cards, search, sort & Product Detail modal (`TC-010`–`TC-013`)
- `scripts/tests/pages/ts-005-cart-coupons-wallet.py` — Coupon gate, Top-Up methods, promo codes & Student Wallet checkout (`TC-014`–`TC-017`)
- `scripts/tests/pages/ts-006-admin-dashboard.py` — Admin tabs, Product CRUD, Coupon CRUD & Order filter tabs (`TC-018`–`TC-021`)
- `scripts/run_all_tests.py` — Runs all 6 test suites sequentially
- `scripts/tests/utils/msedgedriver.exe` — Microsoft Edge WebDriver
- `scripts/report/update_report.py` — Writes pass/fail results into `scripts/report/test-execution-report.xlsx`

## How to Run
1. Install Python 3.10+ and install dependencies:
   ```powershell
   C:\Users\nic\AppData\Local\Programs\Python\Python312\python.exe -m pip install -r scripts/requirements.txt
   ```
2. Start the frontend dev server in one terminal:
   ```powershell
   cd frontend
   npm.cmd run dev
   ```
3. Run all tests at once (or run individual files) from `C:\Users\nic\Documents\CTU_merchKiosk`:
   ```powershell
   C:\Users\nic\AppData\Local\Programs\Python\Python312\python.exe scripts/run_all_tests.py
   ```
4. Open `scripts/report/test-execution-report.xlsx` (sheet `Test Execution Result`) to view all 21 test results.
