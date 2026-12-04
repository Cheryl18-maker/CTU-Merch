import sys
import time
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
TS = "TS-002"


def create_driver():
    driver = webdriver.Edge(service=Service(str(DRIVER_PATH)))
    driver.set_window_size(1280, 900)
    driver.get(BASE_URL)
    return driver


def add_first_item_as_guest(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    add_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "(//button[.//span[text()='ADD']])[1]")))
    add_btn.click()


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


def tc_guest_add_to_cart(driver):
    add_first_item_as_guest(driver)
    WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.XPATH, "//button[@title='Shopping Cart']//span[text()='1']"))
    )


def tc_guest_checkout_payment_methods(driver):
    add_first_item_as_guest(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Shopping Cart']"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Proceed to Checkout')]"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(text(), 'Cash at Counter')]")))
    assert len(driver.find_elements(By.XPATH, "//*[contains(text(), 'GCash / QRPh')]")) > 0
    assert len(driver.find_elements(By.XPATH, "//*[contains(text(), 'Campus Student Wallet')]")) == 0


def tc_guest_cash_order_redirects(driver):
    add_first_item_as_guest(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Shopping Cart']"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Proceed to Checkout')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Confirm & Pay')]"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(text(), 'Order Successful!')]")))
    # Wait for 5s auto-redirect back to Welcome page
    WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.XPATH, "//button[contains(., 'START SHOPPING')]"))
    )


run_case(
    "TC-004",
    "Guest can add items to cart without logging in",
    tc_guest_add_to_cart,
    "Guest added an item to the cart and cart badge updated to 1.",
    "Guest was unable to add item to cart.",
)

run_case(
    "TC-005",
    "Guest checkout only shows Cash at Counter and GCash / QRPh",
    tc_guest_checkout_payment_methods,
    "Guest checkout displayed Cash at Counter and GCash / QRPh and hid Campus Student Wallet.",
    "Guest checkout payment methods did not match expected options.",
)

run_case(
    "TC-006",
    "Guest cash order succeeds and auto-redirects to Welcome page",
    tc_guest_cash_order_redirects,
    "Guest order completed and automatically redirected back to Welcome screen.",
    "Guest order or auto-redirect to Welcome screen failed.",
)
