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
TS = "TS-003"


def create_driver():
    driver = webdriver.Edge(service=Service(str(DRIVER_PATH)))
    driver.set_window_size(1280, 900)
    driver.get(BASE_URL)
    return driver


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


def tc_guest_order_history_gate(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//nav//button[contains(., 'Order History')]"))).click()
    wait.until(
        EC.presence_of_element_located((By.XPATH, "//*[contains(text(), 'Sign in to view your order history')]"))
    )


def tc_guest_rewards_redeem_prompts_login(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//nav//button[contains(., 'Campus Rewards')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "(//button[text()='Redeem'])[1]"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "btn-login-submit")))


def tc_student_views_order_history(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.ID, "btn-header-login"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "input-login-email"))).send_keys("user@gmail.com")
    driver.find_element(By.ID, "input-login-password").send_keys("user123")
    driver.find_element(By.ID, "btn-login-submit").click()
    wait.until(EC.invisibility_of_element_located((By.ID, "btn-login-submit")))
    wait.until(EC.element_to_be_clickable((By.XPATH, "//nav//button[contains(., 'Order History')]"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h2[text()='Order History']")))
    assert len(driver.find_elements(By.XPATH, "//*[contains(text(), 'Sign in to view your order history')]")) == 0


run_case(
    "TC-007",
    "Guest viewing Order History sees Sign in prompt",
    tc_guest_order_history_gate,
    "Order History displayed 'Sign in to view your order history' for guest.",
    "Guest Order History sign-in prompt was not shown.",
)

run_case(
    "TC-008",
    "Guest clicking Redeem in Campus Rewards opens login modal",
    tc_guest_rewards_redeem_prompts_login,
    "Clicking Redeem as guest opened the login modal.",
    "Login modal did not open when guest clicked Redeem.",
)

run_case(
    "TC-009",
    "Signed-in student can view Order History",
    tc_student_views_order_history,
    "Signed-in student accessed Order History without guest gate.",
    "Signed-in student could not view Order History.",
)
