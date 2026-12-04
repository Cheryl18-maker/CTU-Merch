"""Initialize and populate both 'Test Execution Result' and 'TC-Template' in test-execution-report.xlsx."""
from pathlib import Path
from openpyxl import load_workbook

REPORT = Path(__file__).with_name("test-execution-report.xlsx")

CASES = [
    ("TS-001", "Verify Login & Role Access", "TC-001", "Valid student login signs in and closes login modal",
     "TC-001: 1. Click Log In\n2. Enter user@gmail.com & user123\n3. Click LOG IN",
     "Kiosk open as Guest", "user@gmail.com / user123", "Student signed in", "Header displays student name & wallet; modal closes"),
    ("TS-001", "Verify Login & Role Access", "TC-002", "Invalid password shows error message and keeps login modal open",
     "TC-002: 1. Click Log In\n2. Enter user@gmail.com & wrong-password\n3. Click LOG IN",
     "Kiosk open as Guest", "user@gmail.com / wrong-password", "User stays on login modal", "Error banner displays; login modal remains open"),
    ("TS-001", "Verify Login & Role Access", "TC-003", "Admin login displays Admin Dashboard navigation tab",
     "TC-003: 1. Click Log In\n2. Enter admin@gmail.com & admin123\n3. Click LOG IN",
     "Kiosk open as Guest", "admin@gmail.com / admin123", "Admin signed in", "Admin nav tab becomes visible in Header"),

    ("TS-002", "Verify Guest Ordering & Payment Flow", "TC-004", "Guest can add items to cart without logging in",
     "TC-004: 1. Click START SHOPPING\n2. Click ADD on first product",
     "User is in Guest mode", "First catalog item", "Cart has 1 item", "Cart badge updates to 1 without login prompt"),
    ("TS-002", "Verify Guest Ordering & Payment Flow", "TC-005", "Guest checkout only shows Cash at Counter and GCash / QRPh",
     "TC-005: 1. Add item as Guest\n2. Open Cart -> Proceed to Checkout",
     "Guest has 1 item in cart", "Guest session", "On Checkout screen", "Only Cash at Counter & GCash / QRPh shown; Student Wallet hidden"),
    ("TS-002", "Verify Guest Ordering & Payment Flow", "TC-006", "Guest cash order succeeds and auto-redirects to Welcome page",
     "TC-006: 1. Checkout as Guest with Cash at Counter\n2. Click Confirm & Pay\n3. Wait 5s",
     "Guest on Checkout screen", "Cash at Counter", "Order created as Pending; cart cleared", "Order Successful! shown then auto-redirects to Welcome page"),

    ("TS-003", "Verify Guest Restrictions & Student Order History", "TC-007", "Guest viewing Order History sees Sign in prompt",
     "TC-007: 1. As Guest, click Order History tab in Header",
     "User is in Guest mode", "Guest session", "On Order History screen", "'Sign in to view your order history' message displayed"),
    ("TS-003", "Verify Guest Restrictions & Student Order History", "TC-008", "Guest clicking Redeem in Campus Rewards opens login modal",
     "TC-008: 1. Open Campus Rewards as Guest\n2. Click Redeem on a reward",
     "User is in Guest mode", "Guest session", "Login modal open", "Login modal opens to require authentication"),
    ("TS-003", "Verify Guest Restrictions & Student Order History", "TC-009", "Signed-in student can view Order History",
     "TC-009: 1. Log in as user@gmail.com\n2. Click Order History tab",
     "Student signed in", "user@gmail.com / user123", "On Order History screen", "Student orders list displayed without guest lock screen"),

    ("TS-004", "Verify Catalog Browsing & Product Details", "TC-010", "Welcome page category card navigates to filtered Catalog",
     "TC-010: 1. On Welcome page, click Shop Apparel category card",
     "On Welcome screen", "Category: Apparel", "On Catalog screen", "Catalog opens with Apparel category selected"),
    ("TS-004", "Verify Catalog Browsing & Product Details", "TC-011", "Catalog search filters products and Clear resets search",
     "TC-011: 1. Open Catalog\n2. Type Backpack in search\n3. Click Clear",
     "On Catalog screen", "Query: Backpack", "Search input cleared", "Matching Backpack product shown, then Clear resets input"),
    ("TS-004", "Verify Catalog Browsing & Product Details", "TC-012", "Catalog sort Price Low to High orders items ascending",
     "TC-012: 1. Open Catalog\n2. Select Price: Low to High",
     "On Catalog screen", "Sort: price-low", "Catalog reordered", "Product prices are ordered ascending"),
    ("TS-004", "Verify Catalog Browsing & Product Details", "TC-013", "Product detail modal opens and adds item to cart",
     "TC-013: 1. Click first product card\n2. Click Add to Cart",
     "On Catalog screen", "First product", "Item added to cart", "ProductDetailModal opens and adds item to cart"),

    ("TS-005", "Verify Cart Coupons, Top-Up & Wallet Checkout", "TC-014", "Guest clicking Redeem Coupon in Cart opens login modal",
     "TC-014: 1. Add item as Guest\n2. Open Cart\n3. Click Log In to Redeem Coupon",
     "Guest has 1 item in cart", "Guest session", "Login modal open", "Login modal opens when guest tries to redeem coupon"),
    ("TS-005", "Verify Cart Coupons, Top-Up & Wallet Checkout", "TC-015", "Student can select Top-Up payment method and confirm top-up",
     "TC-015: 1. Log in as student\n2. Click Wallet Balance\n3. Select Online Banking & Confirm",
     "Student signed in", "user@gmail.com / +500 / Online Bank", "Wallet balance increased", "Top-Up modal closes and balance updates"),
    ("TS-005", "Verify Cart Coupons, Top-Up & Wallet Checkout", "TC-016", "Student can submit hidden promo code on Campus Rewards",
     "TC-016: 1. Log in as student\n2. Open Campus Rewards\n3. Enter CTUPOINTS100 & click Redeem Code",
     "Student signed in", "Promo: CTUPOINTS100", "Promo status displayed", "Points credited or already-redeemed message shown"),
    ("TS-005", "Verify Cart Coupons, Top-Up & Wallet Checkout", "TC-017", "Student can complete checkout via Campus Student Wallet",
     "TC-017: 1. Log in as student\n2. Add item -> Cart -> Checkout\n3. Confirm & Pay -> Authorize",
     "Student signed in with sufficient balance", "Campus Student Wallet", "Order created; balance deducted", "Order Successful! displayed"),

    ("TS-006", "Verify Admin Dashboard CRUD & Order Filters", "TC-018", "Admin can switch between Menu Items, Coupons & Rewards, and Orders tabs",
     "TC-018: 1. Log in as admin\n2. Open Admin tab\n3. Click Coupons & Rewards and Orders tabs",
     "Admin signed in", "admin@gmail.com / admin123", "On Admin Dashboard", "All 3 management tabs render properly"),
    ("TS-006", "Verify Admin Dashboard CRUD & Order Filters", "TC-019", "Admin can create and delete a menu product in Supabase",
     "TC-019: 1. Click Upload New Item\n2. Enter Selenium Test Tee (199) -> Create Item\n3. Delete item",
     "Admin on Menu Items tab", "Selenium Test Tee / 199", "Test item removed", "Product appears in list then deletes cleanly"),
    ("TS-006", "Verify Admin Dashboard CRUD & Order Filters", "TC-020", "Admin can create and delete a coupon/reward in Supabase",
     "TC-020: 1. Open Coupons & Rewards\n2. Add New Coupon -> Selenium Test Coupon\n3. Delete coupon",
     "Admin on Coupons tab", "Selenium Test Coupon", "Test coupon removed", "Coupon appears in list then deletes cleanly"),
    ("TS-006", "Verify Admin Dashboard CRUD & Order Filters", "TC-021", "Admin Orders tab displays and switches status filter tabs",
     "TC-021: 1. Open Orders tab\n2. Click All, Pending, Preparing, Ready for Pickup, Completed, Cancelled",
     "Admin on Orders tab", "All 6 status tabs", "Filtered order list shown", "Each filter tab switches and updates displayed orders"),
]


def main():
    wb = load_workbook(REPORT)
    ws = wb["Test Execution Result"]

    # Preserve existing CTU results (where Location == http://localhost:5173)
    existing = {}
    for r in range(6, ws.max_row + 1):
        ts = ws.cell(r, 1).value
        tc = ws.cell(r, 3).value
        loc = ws.cell(r, 8).value
        if ts and tc and loc == "http://localhost:5173":
            existing[(ts, tc)] = (
                ws.cell(r, 5).value,
                ws.cell(r, 6).value,
                ws.cell(r, 7).value,
                loc,
                ws.cell(r, 9).value,
            )

    ws.cell(1, 2).value = "CTU Merch Kiosk Web Application"
    ws.cell(2, 2).value = "http://localhost:5173/"
    ws.cell(3, 2).value = "CTU Merch Team"

    for r in range(6, ws.max_row + 1):
        for c in range(1, 11):
            ws.cell(r, c).value = None

    for idx, (ts, ts_desc, tc, tc_desc, steps, pre, data, post, exp) in enumerate(CASES, start=6):
        ws.cell(idx, 1).value = ts
        ws.cell(idx, 2).value = ts_desc
        ws.cell(idx, 3).value = tc
        ws.cell(idx, 4).value = tc_desc
        if (ts, tc) in existing:
            act, st, ex_by, loc, dt = existing[(ts, tc)]
            ws.cell(idx, 5).value = act
            ws.cell(idx, 6).value = st
            ws.cell(idx, 7).value = ex_by
            ws.cell(idx, 8).value = loc
            ws.cell(idx, 9).value = dt

    tc_ws = wb["TC-Template"]
    tc_ws.cell(1, 2).value = "CTU Merch Kiosk Web Application"
    tc_ws.cell(2, 2).value = "http://localhost:5173/ (Full Kiosk End-to-End)"
    tc_ws.cell(3, 2).value = "TC-001 to TC-021"
    tc_ws.cell(4, 2).value = "Complete Automated Test Cases for CTU Merch Kiosk"
    tc_ws.cell(5, 2).value = "See Test Execution Result & Actual Result columns"

    for r in range(10, tc_ws.max_row + 1):
        for c in range(1, 12):
            tc_ws.cell(r, c).value = None

    for idx, (ts, ts_desc, tc, tc_desc, steps, pre, data, post, exp) in enumerate(CASES, start=10):
        tc_ws.cell(idx, 1).value = steps
        tc_ws.cell(idx, 2).value = pre
        tc_ws.cell(idx, 3).value = data
        tc_ws.cell(idx, 4).value = post
        tc_ws.cell(idx, 5).value = exp
        if (ts, tc) in existing:
            act, st, _, _, dt = existing[(ts, tc)]
            tc_ws.cell(idx, 6).value = act
            tc_ws.cell(idx, 11).value = f"{st} ({dt})"

    try:
        wb.save(REPORT)
    except PermissionError:
        raise SystemExit(f"Cannot save {REPORT}: close it in Excel and run again.")
    print("Successfully populated Test Execution Result and TC-Template with all 21 CTU test cases.")


if __name__ == "__main__":
    main()
