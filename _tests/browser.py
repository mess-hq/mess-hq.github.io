"""Optional end-to-end checks against a locally served build."""

from os import environ
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

BASE = environ.get("SITE_URL", "http://127.0.0.1:8008").rstrip("/")
HOME = "/shallow-thought/"
CASE = HOME + "cases/001/"
DOCS = HOME + "docs/"
VOX = "/xenovox/"
DISPATCH = VOX + "dispatches/001/"
MANUAL = VOX + "docs/"
SUPPORT = VOX + "support/"
LOOK = "/second-look/"
REVIEW = LOOK + "reviews/001/"
GUIDE = LOOK + "docs/"
PAGES = {"/": "hq", HOME: "product", DOCS: "manual", VOX: "xenovox",
         LOOK: "second-look", REVIEW: "review", GUIDE: "review-guide",
         MANUAL: "operator", SUPPORT: "support", DISPATCH: "read", CASE: None}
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


def check_hero(page, *, fallback=False):
    assert page.locator("img.portrait").count() == 0
    image = page.locator(".rig img")
    alt = image.get_attribute("alt")
    assert alt.startswith("Shallow Thought, an orange computer")
    assert page.get_by_role("img", name=alt, exact=True).count() == 1
    assert image.evaluate("""i => i.currentSrc.endsWith('/shallow-thought-hero.webp')
        && i.naturalWidth === 1337 && i.naturalHeight === 1177""")
    assert image.is_visible() == fallback
    hero = image if fallback else page.locator(".rig canvas")
    assert hero.is_visible()
    assert hero.evaluate("""el => {
      const box = el.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth
        && Math.abs(box.width * 1177 / 1337 - box.height) < 1
        && box.width * 2 <= 1337 && box.height * 2 <= 1177
        && (el.tagName === 'IMG' || (el.width === 1337 && el.height === 1177));
    }"""), page.viewport_size


def check_layout(page):
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    assert page.evaluate("[...document.images].every(i => i.naturalWidth > 0)")
    assert page.locator("h1").count() == 1
    seal = page.locator(".federal i").bounding_box()
    assert all(abs(seal[axis] - 32) < 0.01 for axis in ("width", "height")), seal
    if urlsplit(page.url).path == VOX:
        assert page.get_by_role("heading", name="Xenovox", exact=True).count() == 1
        assert page.get_by_role("img", name="A green operator’s switchboard").count() == 1
        assert page.evaluate("""() => {
          const h = document.querySelector("h1");
          const em = h.querySelector("em");
          return Math.abs(h.offsetHeight - parseFloat(getComputedStyle(h).lineHeight)) < 1
            && getComputedStyle(h).fontWeight === "800"
            && getComputedStyle(em).fontWeight === "650"
            && getComputedStyle(em).fontStyle === "italic"
            && [...document.fonts].filter(f => f.status === 'loaded').length === 3;
        }""")
    if urlsplit(page.url).path == DOCS:
        assert page.locator(".cardstock pre").evaluate("""el => {
          const style = getComputedStyle(el);
          const content = el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
          return Math.round(content / parseFloat(style.lineHeight)) === 2;
        }"""), page.viewport_size
    if urlsplit(page.url).path == HOME:
        assert page.evaluate("[...document.fonts].filter(f => f.status === 'loaded').length === 3")
        check_hero(page)
        assert page.evaluate("""() => {
          const h = document.querySelector("h1");
          return Math.abs(h.offsetHeight - 2 * parseFloat(getComputedStyle(h).lineHeight)) < 1;
        }""")


def follow(page, target, path):
    page.locator(target).focus()
    page.keyboard.press("Enter")
    page.wait_for_url(BASE + path)
    page.wait_for_load_state()


def check_review(page):
    requests = []

    def record(request):
        requests.append(request.url)

    page.on("request", record)
    current = page.locator("[data-example]:visible")
    assert current.locator(".comparison").evaluate("el => getComputedStyle(el).display === 'grid'")
    current.locator("summary").press("Enter")
    for story, cases in [
        ("capacity", [
            ("Book(1, 1)", "Rejected", "Accepted", "New test expects"),
            ("Book(1, 2)", "Rejected", "Rejected", "Existing test expects"),
            ("Book(2, 1)", "Accepted", "Accepted", "No matching test"),
        ]),
        ("validation", [
            ("Book(1, 0)", "Accepted", "Rejected", "New test expects"),
            ("Book(1, -1)", "Accepted", "Rejected", "No matching test"),
            ("Book(1, 1)", "Rejected", "Accepted", "New test expects"),
        ]),
    ]:
        button = page.locator(f'[data-pick="{story}"]')
        button.press("Enter")
        assert button.get_attribute("aria-pressed") == "true"
        if story == "validation":
            current.locator("summary").press("Space")
        for index, (call, before, after, test) in enumerate(cases):
            choice = page.locator(f'[data-case="{index}"]:visible')
            choice.press("Space")
            assert choice.get_attribute("aria-pressed") == "true"
            assert current.locator(".request code").inner_text() == call
            results = current.locator(".revision strong").all_inner_texts()
            assert [value.split()[-1] for value in results] == [before, after]
            assert current.locator("details p").is_visible()
            assert test in current.locator("details p").inner_text()
    assert current.locator("pre").count() == 2  # The valid request crosses both changes.
    page.locator('[data-pick="capacity"]').press("Space")
    assert current.locator(".request code").inner_text() == "Book(2, 1)"
    page.remove_listener("request", record)
    assert not requests, requests


def check_dispatch(page, width, theme):
    notes = page.locator('[data-line="notes"]')
    tests = page.locator('[data-line="tests"]')
    queue = page.locator(".transmit")
    restart = page.locator(".restart")
    card = page.locator('.cardstock[aria-live="polite"]')
    question = "Did that include the Linux tests?"
    requests = []

    def record(request):
        requests.append(request.url)

    def read_only():
        assert notes.get_attribute("aria-pressed") == "true"
        assert "read-only" in card.inner_text()
        assert question not in card.inner_text()
        assert not queue.is_visible()
        assert not card.locator(".stamp").is_visible()

    page.on("request", record)
    read_only()
    tests.press("Space")
    assert tests.get_attribute("aria-pressed") == "true"
    assert "The tests passed." in card.inner_text()
    assert question in card.inner_text()
    check_layout(page)
    tests.blur()
    capture(page, "queue", width, theme)
    queue.press("Enter")
    assert restart.evaluate("""el => document.activeElement === el
        && el.getBoundingClientRect().bottom <= innerHeight + 1""")
    assert not queue.is_visible()
    queue.dispatch_event("click")
    assert card.inner_text().count(question) == 1
    assert card.locator(".stamp:visible").text_content() == "Queued"
    assert "Codex decides when" in card.inner_text()
    check_layout(page)
    restart.blur()
    capture(page, "queued", width, theme)
    notes.press("Enter")
    read_only()
    tests.press("Enter")
    assert card.locator(".stamp").is_visible()
    assert not queue.is_visible()
    restart.press("Space")
    assert notes.evaluate("el => document.activeElement === el")
    read_only()
    tests.press("Space")
    assert queue.is_visible()
    assert not card.locator(".stamp").is_visible()
    page.remove_listener("request", record)
    assert not requests, requests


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
            for path in PAGES:
                assert page.goto(BASE + path).status in (200, 304), path
                check_layout(page)
                if PAGES[path]:
                    capture(page, PAGES[path], width, theme)
                # Tab through every control, including the nested title link.
                for _ in range(page.locator("a:visible, button:visible, summary:visible").count()):
                    page.keyboard.press("Tab")
                    assert page.evaluate("""() => {
                      const el = document.activeElement;
                      return el.matches('a,button,summary') && getComputedStyle(el).outlineStyle !== 'none'
                    }"""), (width, path)
                if path == DISPATCH:
                    check_dispatch(page, width, theme)
                if path == CASE:
                    for test in ["euro", "newline"]:
                        page.locator(f'[data-test="{test}"]').press("Space")
                        check_layout(page)
                        page.locator(f'[data-test="{test}"]').blur()
                        capture(page, test, width, theme)
        page.close()

    page = browser.new_page(device_scale_factor=2, reduced_motion="reduce")
    monitor(page)
    page.goto(BASE)
    follow(page, f'#projects .control[href="{LOOK}"]', LOOK)
    follow(page, ".actions .main", REVIEW)
    check_review(page)
    follow(page, ".actions a", GUIDE)
    follow(page, ".cardstock a", REVIEW)
    follow(page, ".back", LOOK)
    follow(page, ".wordmark", "/")
    follow(page, f'#projects .control[href="{VOX}"]', VOX)
    assert page.locator(".rig img").evaluate("i => i.currentSrc.endsWith('agent-switchboard-2x.png')")
    for link in [".actions .main", ".file .control", "nav a:first-child"]:
        follow(page, link, DISPATCH)
        page.reload()
        assert page.locator('[data-result="notes"]').is_visible()
        page.go_back()
        assert page.url == BASE + VOX
    follow(page, ".note a", SUPPORT)
    follow(page, ".actions a:last-child", MANUAL)
    follow(page, ".actions a", SUPPORT)
    follow(page, ".back", VOX)
    follow(page, ".actions a:last-child", MANUAL)
    follow(page, ".cardstock a", DISPATCH)
    follow(page, ".actions a", MANUAL)
    follow(page, ".back", VOX)
    follow(page, ".wordmark", "/")
    follow(page, f'#projects .control[href="{HOME}"]', HOME)
    check_hero(page)
    assert page.evaluate("""devicePixelRatio === 2 && matchMedia('(prefers-reduced-motion: reduce)').matches
        && document.querySelector('.rig').getAnimations({subtree: true}).length === 0""")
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
    page.goto(BASE + DISPATCH)
    check_layout(page)
    check_dispatch(page, 1280, "light")
    page.reload()
    assert page.locator('[data-result="notes"]').is_visible()
    page.goto(BASE + CASE)
    page.locator('[data-test="newline"]').click()
    page.reload()
    assert page.locator('[data-result="newline"]').is_visible()
    page.close()

    page = browser.new_page(java_script_enabled=False)
    monitor(page)
    for path in PAGES:
        assert page.goto(BASE + path).status in (200, 304), path
        assert page.locator("main").is_visible()
        if path == DISPATCH:
            assert page.locator("button:visible").count() == 0
            assert page.locator("[data-result]:visible").count() == 2
            assert "Codex would decide" in page.locator("main").inner_text()
        if path == REVIEW:
            assert page.locator("button:visible").count() == 0
            assert page.locator("[data-example]:visible").count() == 6
            for item in page.locator("details").all():
                answer = item.locator("p").first
                initial = answer.is_visible()
                item.locator("summary").press("Enter")
                assert answer.is_visible() != initial
                item.locator("summary").press("Space")
                assert answer.is_visible() == initial
        if path in ["/", HOME, VOX, LOOK]:
            assert page.locator(".rig img").is_visible()
        if path == HOME:
            check_hero(page, fallback=True)
        if path == CASE:
            assert page.locator(".stamp:visible").count() == 2
            assert not page.locator(".choice").is_visible()
    browser.close()
    assert not errors, errors
    print("Passed layouts, keyboard focus, routes, history, case and dispatch state, assets and no-JS fallback")
