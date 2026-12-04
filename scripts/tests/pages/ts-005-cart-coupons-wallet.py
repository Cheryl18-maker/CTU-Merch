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
TS = "TS-005"


def create_driver():
    driver = webdriver.Edge(service=Service(str(DRIVER_PATH)))
    driver.set_window_size(1280, 900)
    driver.get(BASE_URL)
    return driver


def login_as_student(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.ID, "btn-header-login"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "input-login-email"))).send_keys("user@gmail.com")
    driver.find_element(By.ID, "input-login-password").send_keys("user123")
    driver.find_element(By.ID, "btn-login-submit").click()
    wait.until(EC.invisibility_of_element_located((By.ID, "btn-login-submit")))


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


def tc_guest_coupon_redeem_prompts_login(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "(//button[.//span[text()='ADD']])[1]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Shopping Cart']"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Log In to Redeem Coupon')]"))).click()
    wait.until(EC.visibility_of_element_located((By.ID, "btn-login-submit")))


def tc_student_topup_method_gui(driver):
    login_as_student(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Campus Wallet Balance']"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h3[text()='Top Up Student Wallet']")))
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[.//p[text()='Online Banking']]"))).click()
    confirm_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'via Online Bank')]")))
    confirm_btn.click()
    wait.until(EC.invisibility_of_element_located((By.XPATH, "//h3[text()='Top Up Student Wallet']")))


def tc_student_hidden_promo_input(driver):
    login_as_student(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//nav//button[contains(., 'Campus Rewards')]"))).click()
    promo_input = wait.until(
        EC.visibility_of_element_located((By.XPATH, "//input[contains(@placeholder, 'CTUPOINTS100')]"))
    )
    promo_input.send_keys("CTUPOINTS100")
    driver.find_element(By.XPATH, "//button[text()='Redeem Code']").click()
    # Either freshly redeemed or already redeemed message appears
    wait.until(
        EC.presence_of_element_located(
            (By.XPATH, "//*[contains(text(), 'CTU Points added') or contains(text(), 'already redeemed')]")
        )
    )


def tc_student_wallet_checkout(driver):
    login_as_student(driver)
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "(//button[.//span[text()='ADD']])[1]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Shopping Cart']"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Proceed to Checkout')]"))).click()
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Confirm & Pay')]"))).click()
    # Confirm Campus Wallet modal appears — click biometric/authorize button or Authorize
    wait.until(EC.presence_of_element_located((By.XPATH, "//*[text()='Confirm Campus Wallet']")))
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[@title='Bypass with Biometric']"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(text(), 'Order Successful!')]")))


run_case(
    "TC-014",
    "Guest clicking Redeem Coupon in Cart opens login modal",
    tc_guest_coupon_redeem_prompts_login,
    "Guest was prompted to log in when attempting to redeem a coupon in Cart.",
    "Login modal did not appear for guest coupon redemption.",
)

run_case(
    "TC-015",
    "Student can select Top-Up payment method and confirm top-up",
    tc_student_topup_method_gui,
    "Top-Up modal displayed payment methods and confirmed Online Banking top-up.",
    "Top-Up modal payment method flow failed.",
)

run_case(
    "TC-016",
    "Student can submit hidden promo code on Campus Rewards",
    tc_student_hidden_promo_input,
    "Hidden promo code submission returned a valid reward or already-redeemed status.",
    "Hidden promo code submission failed.",
)

run_case(
    "TC-017",
    "Student can complete checkout via Campus Student Wallet",
    tc_student_wallet_checkout,
    "Student completed order using Campus Student Wallet confirmation modal.",
    "Student Wallet checkout flow failed.",
)
