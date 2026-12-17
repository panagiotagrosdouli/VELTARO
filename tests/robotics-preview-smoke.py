"""Browser checks of the allowlisted site and standalone preview, not product validation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    records = []
    for path in [root/'public-site/index.html', root/'preview/VELTARO-Robotics.html']:
        for width in [390, 1440]:
            context = browser.new_context(viewport={'width': width, 'height': 900})
            page = context.new_page()
            errors, external = [], []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('request', lambda r: external.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
            page.goto(path.as_uri())
            assert page.locator('#main h1').count() == 1
            assert page.locator('#main h1').inner_text() == 'Intelligence, made physical.'
            assert page.locator('img').count() == 3
            assert page.evaluate('Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
            if width == 390:
                page.click('.menu')
                assert page.locator('.menu').get_attribute('aria-expanded') == 'true'
            page.click('#language')
            assert page.locator('html').get_attribute('lang') == 'el'
            assert 'Νοημοσύνη' in page.locator('#main h1').inner_text()
            page.click('#language')
            assert page.locator('html').get_attribute('lang') == 'en'
            if width == 390:
                page.keyboard.press('Escape')
                assert page.locator('.menu').get_attribute('aria-expanded') == 'false'
            assert page.locator('form').count() == 0
            if 'preview/VELTARO' in path.as_posix():
                page.locator('a[href="#offline-privacy"]').click()
                assert page.locator('#offline-privacy').get_attribute('open') is not None
            assert not errors, errors
            assert not external, external
            records.append({'file': str(path.relative_to(root)), 'width':width, 'passed':True})
            context.close()
    browser.close()
    print(json.dumps(records))
