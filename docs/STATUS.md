# Status and release gates

Snapshot: 2026-12-03, based on the operator's supplied terminal reports and the retained V6.0 development report. Exact private session paths and transaction identifiers have been omitted. The historical results are not newly executed by this repository.

## Completed local integration

- V5.4/V5.5: threshold clipping, four-output native settlement and independent recovery on a disposable ledger.
- V5.6 FIX1: same-owner note splitting, actual partial sell, exact-wire split journaling.
- V5.7 FIX1: independent split receipt recovery, signed sibling simulation (not submitted), second-market reservation.
- V5.8 FIX1: two funded/traded markets on the same ledger, distinct registered assets, unchanged first market, unchanged protocol configuration and restored upstream fixture source.
- V5.9: actual native graduation, post-graduation buy/sell, creator/platform claims, 42 finalized coordinator receipts and seven publication chains.
- V6.0: 27 offline acceptance tests, retained V5.8/V5.9 evidence verification and pinned Ember staging. A separate pinned Token Metadata SBF build completed successfully (685,688 bytes, Agave 2.0.9, platform-tools v1.42, Rust 1.75.0).

## Pending local work

| Gate | State | Acceptance needed |
|---|---|---|
| Metadata artifact | Built, review pending | Actual binary and build provenance inspected; explicit local-artifact review |
| On-chain metadata | Not exercised | Reviewed executable; create canonical metadata before mint authority revocation; exact finalized receipt; unchanged metadata through full lifecycle |
| Live Ember route integration | Staged only | Fixed loopback create/action driver and all six proof-backed transitions verified; no public handlers |
| Real user/browser migration | Not deployed | Separate reviewed signing, custody, authentication and route integration design |

A successful local metadata and route run will still not authorize production.

## Release decision

**NO_GO_MAINNET.** The V5.9/V6.0 reports observe two mutable dependency program authorities. Permanent liquidity custody remains unestablished. Withdrawal constraints, safe exit/liveness, dependency governance, independent audit and remediation, production trusted setup and key custody, real user authorization, operational controls and a deployment-specific review remain open. No external liquidity pool integration is included in the selected native-only product scope.

Do not infer permanent locked liquidity from a sealed mint, immutable metadata, a successful fee claim or a local test pass. No timetable for production activation is certified here.
