import sys
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.edge.service import Service
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "report"))
from update_report import update_report

DRIVER_PATH = Path(__file__).resolve().parents[1] / "utils" / "msedgedriver.exe"
BASE_URL = "http://localhost:5173"
TS = "TS-004"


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


def tc_welcome_category_card_filters_catalog(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//span[text()='Shop Apparel']"))).click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//span[text()='Apparel']")))


def tc_catalog_search_and_clear(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    search_input = wait.until(
        EC.visibility_of_element_located((By.XPATH, "//input[contains(@placeholder, 'Search merchandise')]"))
    )
    search_input.send_keys("Backpack")
    wait.until(EC.presence_of_element_located((By.XPATH, "//h3[contains(., 'Backpack')]")))
    driver.find_element(By.XPATH, "//button[text()='Clear']").click()
    assert search_input.get_attribute("value") == ""


def tc_catalog_sort_low_to_high(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    select_el = wait.until(EC.presence_of_element_located((By.TAG_NAME, "select")))
    Select(select_el).select_by_value("price-low")
    prices = driver.find_elements(By.XPATH, "//span[starts-with(text(), '₱') and contains(@class, 'font-black')]")
    vals = [float(p.text.replace("₱", "").replace(",", "").strip()) for p in prices[:4]]
    assert vals == sorted(vals), f"Expected sorted prices, got {vals}"


def tc_product_detail_modal_add_to_cart(driver):
    wait = WebDriverWait(driver, 10)
    wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'START SHOPPING')]"))).click()
    first_card = wait.until(
        EC.element_to_be_clickable((By.XPATH, "(//div[contains(@class, 'rounded-3xl') and .//h3])[1]"))
    )
    first_card.click()
    wait.until(EC.presence_of_element_located((By.XPATH, "//h2[text()='Make it yours']")))
    add_btn = wait.until(EC.element_to_be_clickable((By.XPATH, "//button[contains(., 'Add to Cart')]")))
    add_btn.click()
    wait.until(
        EC.presence_of_element_located((By.XPATH, "//button[@title='Shopping Cart']//span[text()='1']"))
    )


run_case(
    "TC-010",
    "Welcome page category card navigates to filtered Catalog",
    tc_welcome_category_card_filters_catalog,
    "Clicking Shop Apparel navigated to Catalog with Apparel category active.",
    "Category card did not filter Catalog as expected.",
)

run_case(
    "TC-011",
    "Catalog search filters products and Clear resets search",
    tc_catalog_search_and_clear,
    "Search filtered matching products and Clear button reset input.",
    "Catalog search or Clear button failed.",
)

run_case(
    "TC-012",
    "Catalog sort Price Low to High orders items ascending",
    tc_catalog_sort_low_to_high,
    "Catalog items were sorted from lowest to highest price.",
    "Catalog price sorting failed.",
)

run_case(
    "TC-013",
    "Product detail modal opens and adds item to cart",
    tc_product_detail_modal_add_to_cart,
    "ProductDetailModal opened and added item to cart.",
    "ProductDetailModal failed to add item to cart.",
)
