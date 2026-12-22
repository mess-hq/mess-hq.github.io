"""Optional end-to-end checks against a locally served build."""

from os import environ
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

BASE = environ.get("SITE_URL", "http://127.0.0.1:8008").rstrip("/")
HOME = "/shallow-thought/"
CASE = HOME + "cases/001/"
DOCS = HOME + "docs/"
errors = []
captures = environ.get("CAPTURE_DIR")


def capture(page, name, width, theme):
    if captures and width in (1024, 390):
        page.mouse.move(1, 1)
        page.screenshot(path=Path(captures) / f"{name}-{width}-{theme}.png", full_page=True)


def monitor(page):
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.on("request", lambda r: errors.append(r.url) if not r.url.startswith(BASE + "/") else None)


def check_layout(page):
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    assert page.evaluate("[...document.images].every(i => i.naturalWidth > 0)")
    assert page.locator("h1").count() == 1
    seal = page.locator(".federal i").bounding_box()
    assert all(abs(seal[axis] - 32) < 0.01 for axis in ("width", "height")), seal
    if urlsplit(page.url).path == DOCS:
        assert page.locator(".cardstock pre").evaluate("""el => {
          const style = getComputedStyle(el);
          const content = el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
          return Math.round(content / parseFloat(style.lineHeight)) === 2;
        }"""), page.viewport_size
    if urlsplit(page.url).path == HOME:
        assert page.evaluate("[...document.fonts].filter(f => f.status === 'loaded').length === 3")
        assert page.evaluate("""() => {
          const h = document.querySelector("h1");
          const image = document.querySelector(".rig canvas");
          return Math.abs(h.offsetHeight - 2 * parseFloat(getComputedStyle(h).lineHeight)) < 1
            && Math.abs(image.clientWidth * 1120 / 1272 - image.clientHeight) < 1;
        }""")


def follow(page, target, path):
    page.locator(target).focus()
    page.keyboard.press("Enter")
    page.wait_for_url(BASE + path)
    page.wait_for_load_state()


with sync_playwright() as pw:
    if environ.get("BROWSER") == "firefox":
        browser = pw.firefox.launch()
    else:
        browser = pw.chromium.launch(executable_path=environ.get("CHROMIUM"))
    print("Checking", browser.browser_type.name, browser.version)
    for theme in ["light", "dark"]:
        page = browser.new_page(color_scheme=theme)
        monitor(page)
        for width in [1440, 1024, 791, 790, 681, 680, 390, 320]:
            page.set_viewport_size({"width": width, "height": 800})
            for path in ["/", HOME, DOCS, CASE]:
                assert page.goto(BASE + path).status in (200, 304), path
                check_layout(page)
                if path != CASE:
                    capture(page, {"/": "hq", HOME: "product", DOCS: "manual"}[path], width, theme)
                # Tab through every control, including the nested title link.
                for _ in range(page.locator("a, button").count()):
                    page.keyboard.press("Tab")
                    assert page.evaluate("""() => {
                      const el = document.activeElement;
                      return el.matches('a,button') && getComputedStyle(el).outlineStyle !== 'none'
                    }"""), (width, path)
            for test in ["euro", "newline"]:
                page.locator(f'[data-test="{test}"]').press("Space")
                check_layout(page)
                page.locator(f'[data-test="{test}"]').blur()
                capture(page, test, width, theme)
        page.close()

    page = browser.new_page(device_scale_factor=2)
    monitor(page)
    page.goto(BASE)
    follow(page, "#projects .control", HOME)
    assert page.locator(".rig img").evaluate("i => i.currentSrc.endsWith('-2x.png')")
    follow(page, ".actions .main", DOCS)
    page.go_back()
    assert page.url == BASE + HOME
    follow(page, "nav .outline", DOCS)
    follow(page, ".cardstock a", CASE)
    assert page.locator('[data-result="pending"]').is_visible()
    for test, stamp in [("euro", "Inconclusive"), ("newline", "Test selected"), ("euro", "Inconclusive")]:
        button = page.locator(f'[data-test="{test}"]')
        button.press("Space")
        assert button.get_attribute("aria-pressed") == "true"
        assert page.locator(".stamp:visible").text_content() == stamp
        assert page.url.endswith("?test=" + test)
    page.reload()
    assert page.locator('[data-result="euro"]').is_visible()
    for link in ["nav a:first-child", ".actions a:last-child", ".file .control"]:
        follow(page, ".back", HOME)
        follow(page, link, CASE)
        assert page.locator('[data-result="euro"]').is_visible()
    follow(page, ".actions .main", DOCS)
    follow(page, ".back", HOME)
    follow(page, ".wordmark", "/")
    page.goto(BASE + CASE + "?test=newline")
    assert page.locator('[data-result="newline"]').is_visible()
    page.close()

    page = browser.new_page()
    monitor(page)
    page.add_init_script("""Object.defineProperty(window, "sessionStorage", {
        get() {throw new DOMException("Storage disabled", "SecurityError")}
    })""")
    page.goto(BASE + CASE)
    page.locator('[data-test="newline"]').click()
    page.reload()
    assert page.locator('[data-result="newline"]').is_visible()
    page.close()

    page = browser.new_page(java_script_enabled=False)
    monitor(page)
    for path in ["/", HOME, DOCS, CASE]:
        assert page.goto(BASE + path).status in (200, 304), path
        assert page.locator("main").is_visible()
        if path in ["/", HOME]:
            assert page.locator(".rig img").is_visible()
    assert page.locator(".stamp:visible").count() == 2
    assert not page.locator(".choice").is_visible()
    browser.close()
    assert not errors, errors
    print("Passed layouts, keyboard focus, routes, history, case state, assets and no-JS fallback")
