# Standalone package verification

Release: `6.0.0-preview.1` · 2026-12-03

## Reproduce the default checks

```sh
npm ci --offline
npm run check
npm run demo -- all
```

Test environment: Node.js 22.16.0, npm 10.9.2, Python 3.13.5, Chromium 144.0.7559.96, Linux. The CI configuration targets Node 22 and 24; Node 24 and Windows were not executed in the packaging environment.

| Check | Result |
|---|---|
| Original Node model and DOM-double controller tests | 23 passed |
| Additional Node release/data/build/CLI/HTTP tests | 8 passed |
| Retained Python HTTP/data tests | 7 passed |
| In-memory Chromium interaction/layout checks | 5 passed |
| Published CSV transition rows | 9 matched, every column |
| Published JSON reference vectors | Matched |
| Source model bytes | 4/4 original `src/*.mjs` unchanged |
| Static build | 16 allowlisted files generated |
| Offline npm installation | Passed |

`npm run verify` checks the release SHA-256 manifest. The manifest excludes itself and generated or ignored directories. It is an integrity check, not a signature, audit or proof of authenticity. Local changes to a tracked file will cause the release check to fail; update the manifest only after reviewing the intended changes.

## Optional Python checks

```sh
npm run test:python
```

On Windows: `py -3 -B -m unittest discover -s tests -p test_*.py`.

## Optional browser fixture

With Python 3.10+ and Playwright installed, run `npm run build` and then:

```sh
python3 scripts/browser_smoke.py --chromium /path/to/chromium --screenshots docs/previews
```

Alternatively use Playwright-managed Chromium (install with `python3 -m playwright install chromium` after installing Playwright, and omit `--chromium`). The fixture does not need network access once its optional tools are installed. For a test-only run without modifying screenshot files, omit `--screenshots`.

The fixture reads the built static files, translates asset URLs and relative module imports into data URLs, and exercises the actual controller, model and CSS in Chromium. It verifies threshold and pool steps, split rounding, market isolation, JSON export, CSV download, reset and fresh-document behavior, and mobile layout. No HTTP navigation is attempted by this fixture. Direct Chromium navigation to the loopback server and a synthetic HTTP origin was blocked by the test environment's browser policy. The Node and Python HTTP tests separately passed. This is not a full end-to-end browser/server or hosted GitHub Pages test; verify the URL manually on your own machine after `npm start`.

The original snapshot reported a separate comparison against the private V6.0 arithmetic modules (six pool transitions and 27 curve vectors). Those private modules were not supplied here. The original reports of validator receipts, proofs and 27 V6.0 offline acceptance tests are not included in the newly executed test counts. No local validator, live proof, on-chain metadata, or real settlement was executed by this package.
