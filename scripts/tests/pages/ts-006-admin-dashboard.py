import sys
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.edge.service import Service
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "report"))
from update_report import update_report

DRIVER_PATH = Path(__file__).resolve().parents[1] / "utils" / "msedgedriver.exe"
BASE_URL = "http://localhost:5173"
TS = "TS-006"


def create_driver():
    driver = webdriver.Edge(service=Service(str(DRIVER_PATH)))
    driver.set_window_size(1280, 900)
    driver.get(BASE_URL)
    return driver


def open_admin_dashboard(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.ID, "btn-header-login"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "input-login-email"))).send_keys("admin@gmail.com")
    driver.find_element(By.ID, "input-login-password").send_keys("admin123")
    driver.find_element(By.ID, "btn-login-submit").click()
    wait.until(EC.element_to_be_clickable((By.ID, "nav-admin"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h2[text()='Kiosk Management']")))


def run_case(tc, desc, action, pass_msg, fail_msg):
    driver = create_driver()
    try:
        action(driver)
        status, actual = "Pass", pass_msg
    except Exception as exc:
        status, actual = "Fail", f"{fail_msg} ({type(exc).__name__})"
    finally:
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL, description=desc)
    print(f"{TS}/{tc} {status.upper()}: {actual}")


def tc_admin_tabs_switch(driver):
    open_admin_dashboard(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Coupons & Rewards')]"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h3[text()='Campus Rewards & Coupons']")))
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Orders')]"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h3[text()='Recent Kiosk Orders']")))


def tc_admin_create_and_delete_product(driver):
    open_admin_dashboard(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Upload New Item')]"))).click()
    wait.until(EC.visibility_of_element_located((By.XPATH, "//input[@placeholder='e.g. CTU Varsity Jacket']"))).send_keys(
        "Selenium Test Tee"
    )
    driver.find_element(By.XPATH, "//input[@placeholder='350.00']").send_keys("199")
    driver.find_element(By.XPATH, "//button[text()='Create Item']").click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h4[text()='Selenium Test Tee']")))

    # Clean up the test product
    delete_btn = driver.find_element(
        By.XPATH, "//div[.//h4[text()='Selenium Test Tee']]//button[contains(., 'Delete')]"
    )
    delete_btn.click()
    driver.switch_to.alert.accept()
    wait.until(EC.invisibility_of_element_located((By.XPATH, "//h4[text()='Selenium Test Tee']")))


def tc_admin_create_and_delete_coupon(driver):
    open_admin_dashboard(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Coupons & Rewards')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Add New Coupon')]"))).click()
    wait.until(
        EC.visibility_of_element_located((By.XPATH, "//input[@placeholder='e.g. ₱100 Apparel Voucher']"))
    ).send_keys("Selenium Test Coupon")
    driver.find_element(By.XPATH, "//button[text()='Create Coupon']").click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h4[text()='Selenium Test Coupon']")))

    # Clean up the test coupon
    delete_btn = driver.find_element(
        By.XPATH, "//div[.//h4[text()='Selenium Test Coupon']]//button[@title='Delete coupon']"
    )
    delete_btn.click()
    driver.switch_to.alert.accept()
    wait.until(EC.invisibility_of_element_located((By.XPATH, "//h4[text()='Selenium Test Coupon']")))


def tc_admin_order_filter_tabs(driver):
    open_admin_dashboard(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Orders')]"))).click()
    for label in ["All (", "Pending (", "Preparing (", "Ready for Pickup (", "Completed (", "Cancelled ("]:
        btn = wait.until(EC.element_to_be_clickable((By.XPATH, f"//button[contains(., '{label}')]")))
        btn.click()


run_case(
    "TC-018",
    "Admin can switch between Menu Items, Coupons & Rewards, and Orders tabs",
    tc_admin_tabs_switch,
    "Admin navigated all three Kiosk Management tabs successfully.",
    "Admin tab navigation failed.",
)

run_case(
    "TC-019",
    "Admin can create and delete a menu product in Supabase",
    tc_admin_create_and_delete_product,
    "Admin created 'Selenium Test Tee' and deleted it cleanly.",
    "Admin product create/delete failed.",
)

run_case(
    "TC-020",
    "Admin can create and delete a coupon/reward in Supabase",
    tc_admin_create_and_delete_coupon,
    "Admin created 'Selenium Test Coupon' and deleted it cleanly.",
    "Admin coupon create/delete failed.",
)

run_case(
    "TC-021",
    "Admin Orders tab displays and switches status filter tabs",
    tc_admin_order_filter_tabs,
    "Admin Orders status filter tabs (All, Pending, Preparing, Ready for Pickup, Completed, Cancelled) worked.",
    "Admin Orders filter tabs failed.",
)
