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
TS = "TS-001"


def create_driver():
    driver = webdriver.Edge(service=Service(str(DRIVER_PATH)))
    driver.set_window_size(1280, 900)
    driver.get(BASE_URL)
    return driver


def attempt_login(driver, email, password):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.ID, "btn-header-login"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "input-login-email"))).send_keys(email)
    driver.find_element(By.ID, "input-login-password").send_keys(password)
    driver.find_element(By.ID, "btn-login-submit").click()


def run_case(tc, desc, email, password, check, pass_msg, fail_msg):
    driver = create_driver()
    try:
        attempt_login(driver, email, password)
        check(driver)
        status, actual = "Pass", pass_msg
    except Exception as exc:
        status, actual = "Fail", f"{fail_msg} ({type(exc).__name__})"
    finally:
        driver.quit()
    update_report(TS, tc, actual, status, BASE_URL, description=desc)
    print(f"{TS}/{tc} {status.upper()}: {actual}")


def expect_student_logged_in(driver):
    WebDriverWait(driver, 10).until(EC.invisibility_of_element_located((By.ID, "btn-login-submit")))
    WebDriverWait(driver, 10).until(EC.invisibility_of_element_located((By.ID, "btn-header-login")))


def expect_login_error(driver):
    WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "login-error")))
    assert driver.find_element(By.ID, "btn-login-submit").is_displayed()


def expect_admin_nav(driver):
    WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "nav-admin")))


# TC-001: Valid Student Login
run_case(
    "TC-001",
    "Valid student login signs in and closes login modal",
    "user@gmail.com",
    "user123",
    expect_student_logged_in,
    "Student logged in successfully and header updated from Guest to signed-in user.",
    "Student login did not complete as expected.",
)

# TC-002: Invalid Password Login
run_case(
    "TC-002",
    "Invalid password shows error message and keeps login modal open",
    "user@gmail.com",
    "wrong-password",
    expect_login_error,
    "Invalid credentials were rejected with an error message.",
    "Invalid credentials did not display an error message.",
)

# TC-003: Admin Login Shows Admin Tab
run_case(
    "TC-003",
    "Admin login displays Admin Dashboard navigation tab",
    "admin@gmail.com",
    "admin123",
    expect_admin_nav,
    "Admin logged in and Admin Dashboard tab became visible.",
    "Admin tab was not displayed after admin login.",
)
