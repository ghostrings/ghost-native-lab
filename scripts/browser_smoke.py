#!/usr/bin/env python3
"""Exercise built preview assets in an in-memory Chromium document, without network navigation."""
import argparse
import json
import base64
import re
import mimetypes
from pathlib import Path
from functools import lru_cache
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chromium', help='Path to an installed Chromium executable')
    parser.add_argument('--screenshots', type=Path, help='Directory for desktop and mobile screenshots')
    args = parser.parse_args()
    if not (DIST / 'index.html').is_file():
        parser.error('Run npm run build first')
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    def data_url(path, content=None):
        kind = 'text/javascript' if path.suffix == '.mjs' else mimetypes.guess_type(path)[0] or 'application/octet-stream'
        return f'data:{kind};base64,' + base64.b64encode(path.read_bytes() if content is None else content).decode()

    @lru_cache(maxsize=None)
    def module_text(path):
        source = path.read_text()
        return re.sub(r"(from\s+)(['\"])(\.[^'\"]+)\2", lambda m: m[1]+m[2]+module_url((path.parent/m[3]).resolve())+m[2], source)

    def module_url(path):
        assert path.is_relative_to(DIST.resolve())
        return data_url(path, module_text(path).encode())

    html = (DIST / 'index.html').read_text()
    html = re.sub(r'<script type="module" src="[^"]+"></script>', '', html)
    html = re.sub(r'(src|href)="\./([^"\n]+)"', lambda m: f'{m[1]}="{data_url(DIST / m[2])}"', html)
    # The document is loaded from memory: asset URLs are data URLs, and module imports
    # resolve to the actual compiled source bytes. No HTTP navigation is attempted.
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium, headless=True)
        errors, blocked = [], []

        def load_preview(page):
            page.set_content(html, wait_until='load')
            page.add_script_tag(type='module', content=module_text((DIST/'demo/app.mjs').resolve()))
            expect(page.locator('#progress')).to_have_text('0 / 6 simulated steps')

        def open_preview(width, height):
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1, accept_downloads=True)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('request', lambda request: blocked.append(request.url) if request.url.startswith(('http://','https://')) else None)
            load_preview(page)
            return page

        def snapshot(page, name):
            if args.screenshots:
                page.screenshot(path=str(args.screenshots / name), full_page=True, animations='disabled')

        page = open_preview(1440, 1000)
        page.locator('#advance').click()
        expect(page.locator('#phase')).to_have_text('Ready')
        page.locator('#run').click()
        expect(page.locator('#progress')).to_have_text('6 / 6 simulated steps')
        expect(page.locator('#principal')).to_have_text('88.576623265')
        expect(page.locator('#fees')).to_have_text('2.188467536')
        expect(page.locator('#due')).to_have_text('Outstanding: 0.000000000 SOL')
        expect(page.locator('#conservation')).to_contain_text('conservation matched')
        expect(page.locator('#run')).to_be_disabled()
        snapshot(page, 'native-pool-desktop.png')
        print('PASS 1/5: threshold, pool lifecycle, fees and rendered conservation')

        page.locator('#market').select_option('B')
        expect(page.locator('#progress')).to_have_text('0 / 6 simulated steps')
        page.locator('#scenario').select_option('split')
        page.locator('#run').click()
        expect(page.locator('#balance')).to_have_text('0.120503469')
        expect(page.locator('#note')).to_contain_text('0.022131')
        expect(page.locator('#progress')).to_have_text('3 / 3 simulated steps')
        snapshot(page, 'note-split-desktop.png')
        page.locator('#market').select_option('A')
        expect(page.locator('#principal')).to_have_text('88.576623265')
        print('PASS 2/5: split, rounding change and market isolation')

        with page.expect_download() as downloaded:
            page.locator('#export').click()
        download = downloaded.value
        assert download.suggested_filename == 'ghost-simulation-A.json'
        report = json.loads(download.path().read_text())
        assert report['market'] == 'A' and report['production'] == 'BLOCKED'
        assert report['stage'] == 6 and report['state']['quote'] == '88576623265'
        with page.expect_download() as downloaded:
            page.get_by_role('link', name='Pool CSV').click()
        assert downloaded.value.path().read_bytes() == (DIST / 'data/pool-transitions.csv').read_bytes()
        print('PASS 3/5: JSON export and published CSV download')

        page.locator('#reset').click()
        expect(page.locator('#progress')).to_have_text('0 / 6 simulated steps')
        page.locator('#market').select_option('B')
        expect(page.locator('#progress')).to_have_text('3 / 3 simulated steps')
        page.close()
        page = open_preview(1440, 1000)
        expect(page.locator('#progress')).to_have_text('0 / 6 simulated steps')
        print('PASS 4/5: selected reset and fresh document behavior')
        page.close()

        mobile = open_preview(390, 844)
        mobile.locator('#run').click()
        expect(mobile.locator('#principal')).to_have_text('88.576623265')
        assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile document overflows horizontally'
        snapshot(mobile, 'native-pool-mobile.png')
        mobile.close()
        assert not errors, errors
        assert not blocked, blocked
        print('PASS 5/5: responsive 390px mobile layout, no page errors or external requests')
        print('Chromium:', browser.version)
        browser.close()


if __name__ == '__main__':
    main()
