# Local demonstration guide

Install Node.js 22+ and run from the repository root:

```sh
npm ci --offline
npm start
```

Visit http://127.0.0.1:8765/ in a browser. The Node server binds to loopback and serves an allowlisted collection of files. It has no transaction endpoints. Stop it with Ctrl+C. To use a different local port, set `PORT` before starting and use the exact URL printed by the server. The original Python server remains available with `python3 serve.py` (Windows: `py -3 serve.py`).

### Native pool scenario

Choose Native pool lifecycle and click Next step six times (or Run scenario). Final state: Pool, version 6, principal 88.576623265 SOL, 9.234909199 SOL simulated trader balance, 789,103,277.925684 remaining trader tokens, and 2.188467536 SOL total fee payouts. The outstanding fees must be zero.

### Split and partial sell scenario

Choose Split and partial sell, run the three steps, and inspect the simulated notes. The split creates 4,052,601.108261 and 4,052,601.108262 tokens. Selling the first accepts 4,052,601.086130 tokens and returns 0.022131 tokens of rounding change. The retained notes sum to 4,052,601.130393 tokens. The final simulated SOL balance is 0.120503469 SOL.

### Market independence and reports

Run one scenario in Market A, change to Market B and run a different scenario. Return to A: its state has not changed. Export JSON to save the selected simulation's accounting history. Switching the scenario resets only the selected market. Refreshing the page resets both. The Reference data panel provides the included CSV sheets and JSON vectors.

### Command line and static build

```sh
npm run demo -- all
npm run --silent demo -- pool --json
npm run check
```

`npm run build` recreates `dist/` with 16 static files, including `.nojekyll`. It generates relative asset links for hosting under a subpath, such as a GitHub Pages project site. Serve the folder using a static HTTP server; opening the HTML directly via `file://` is not supported. No remote hosting or Pages deployment is configured by default. `dist/` is generated and ignored in Git.

### Scope

The demo cannot create accounts or mint tokens, run actual proofs, claim real fees or submit signed transactions. Those features require the separate full integration fixture, pinned program and SDK dependencies, local validator, proving setup and disposable signers. This repository does not redistribute that environment.
