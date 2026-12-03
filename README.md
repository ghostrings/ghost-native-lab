![GHOST Native Lab — V6.0](assets/banner.svg)

# GHOST Native Lab

**V6.0 · Standalone research preview**

GHOST Native Lab is a reproducible browser and command-line accounting laboratory for the GHOST native-market research project. Explore a bonding curve, threshold-clipped buys, accounting-only graduation into an internal constant-product pool, fee claims, simulated note splitting, and two independent market instances. Every economic quantity is represented as an integer, using JavaScript BigInt.

This is a self-contained offline simulation and development-status snapshot. It is not a trading service, executable blockchain program, proof system or deployment package. It does not connect to wallets, RPC services, or real funds.

![Development status](assets/status-banner.svg)

## Quick start

Install Node.js 22+ (22 and 24 are CI targets). No npm dependencies, Python, wallet or network credentials are required for the default checks or preview.

```sh
git clone https://github.com/ghostrings/ghost-native-lab.git
cd ghost-native-lab
npm ci --offline
npm start
```

Open **http://127.0.0.1:8765/** in a browser. Choose a scenario and a market. Select **Next step** or **Run scenario**. Switch between Market A and Market B, reset the selected market, or export the selected accounting history as JSON. Use Ctrl+C to stop the server. The simulator resets on reload.

## Verify and build

```sh
npm run check
npm run demo -- all
```

| Command | Purpose |
|---|---|
| `npm start` | Start the loopback-only read-only preview server |
| `npm test` | Run 31 Node model, UI-controller, release, HTTP and data checks |
| `npm run verify` | Validate SHA-256 release file checksums |
| `npm run build` | Recreate `dist/` with an allowlisted static preview and relative asset links |
| `npm run check` | Verify checksums, test, then build |
| `npm run demo -- pool` | Run the six-step pool scenario in the terminal |
| `npm run demo -- split` | Run the three-step note-splitting scenario |
| `npm run demo -- all --json` | Emit both simulations as JSON (use `npm run --silent demo -- all --json` for JSON-only stdout) |

Optional: Python 3.10+ for the retained static-server compatibility checks (`npm run test:python`, or `py -3 -B -m unittest discover -s tests -p test_*.py` on Windows). The optional Chromium fixture requires Python Playwright and an installed browser; see [verification](docs/VERIFICATION.md). GitHub Actions runs the Node and Python checks on pushes and pull requests. The static build can be hosted at a subpath, but no public deployment is configured.

## Interface previews

These screenshots show the built preview running in an in-memory Chromium document. All values are synthetic. [Browser test scope](docs/VERIFICATION.md).

[![Native pool lifecycle — desktop](docs/previews/native-pool-desktop.png)](docs/previews/native-pool-desktop.png)

[Note split and partial sell — desktop](docs/previews/note-split-desktop.png) · [Native pool lifecycle — mobile](docs/previews/native-pool-mobile.png)

## Reproducible scenarios

| Scenario | Initial synthetic SOL | Steps | Expected final outcome |
|---|---:|---:|---|
| Native pool lifecycle | 100 | 6 | Principal 88.576623265 SOL; paid fees 2.188467536 SOL; no outstanding fee liabilities |
| Split and partial sell | 0.25 | 3 | Trader proceeds 0.120503469 SOL; 0.022131 tokens of rounding change |

SOL uses nine decimals and tokens six. The fixed pool scenario uses a 2% fee with 30% creator / 70% platform allocation and integer carry. Graduation changes the accounting phase without moving principal. The two markets are independent in-memory model instances, not on-chain accounts. No external LP tokens or permanent liquidity lock are established.

The published [JSON reference vectors](data/reference-vectors.json), [pool transitions](data/pool-transitions.csv), [split transitions](data/split-transitions.csv), [reported status](data/status.csv) and [metrics](data/metrics.csv) are available directly from the UI or repository. See [data definitions](data/README.md).

## Verification results

- 31 Node tests and 7 retained Python tests passed on Node 22.16.0 and Python 3.13.5.
- 5 additional in-memory Chromium checks passed, including responsive layout and export.
- All six pool and three split transitions match the included reference data. Original arithmetic modules are byte-for-byte unchanged.
- The direct HTTP checks passed. Direct Chromium-to-loopback navigation was blocked by the test environment; the separate browser fixture exercises the built assets without HTTP navigation.

## Development status · 3 December 2026

The historical integration milestones below are reported by the project operator in the supplied snapshot, not independently rerun in this repository.

| Milestone | Reported scope |
|---|---|
| V5.6 | Local note split and partial sell: 18 coordinator receipts, one split receipt |
| V5.7 | Independent split recovery, sibling spendability simulation and second reservation |
| V5.8 FIX1 | Two funded/traded local markets: 36 coordinator receipts, six application proofs, two split recoveries |
| V5.9 | Native pool lifecycle: 42 coordinator receipts, seven application proofs, five movement proofs, 18 membership observations |
| V6.0 | 27 offline acceptance tests reported; staged Ember pages built |
| V6.0 metadata | Pinned SBF build reported; artifact review pending |
| Live metadata / live Ember routes | Not exercised |
| Production | Blocked: permanent liquidity custody and independent production audit not established |

These are historical status records only. The full integration workspace, SDKs, signing keys, proof keys, runtime journals, executable programs and original public Ember handlers are not included. No proof, privacy, custody or live settlement guarantee is provided.

## Repository map

```text
assets/            GHOST banner and visual identity
data/             Integer vectors, CSV sheets and development status
demo/             Standalone browser interface
src/              Deterministic curve, threshold, pool and scenario models
scripts/          Node server, CLI, build, verification and browser fixture
tests/            Model, controller, data, build and HTTP regression checks
docs/             Architecture, verification, release gates and screenshots
provenance/       Original archive hash and file inventory
.github/workflows/  Continuous integration
```

Read [architecture](docs/ARCHITECTURE.md), [local usage](docs/LOCAL-RUN.md), [development status](docs/STATUS.md), [verification](docs/VERIFICATION.md), [source scope](docs/SOURCE-SCOPE.md), [changelog](CHANGELOG.md) and [security](SECURITY.md). Distribution terms have not been selected; confirm publication rights before redistribution.
