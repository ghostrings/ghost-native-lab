# Data sheets

The CSV files are intended for GitHub viewing, spreadsheet import and research notes. `status.csv` distinguishes operator-reported local runtime passes, offline test results, compiled dependency status and blocked production requirements. `metrics.csv` records the aggregate counts and values reported in the supplied acceptance outputs. `pool-transitions.csv` and `split-transitions.csv` are deterministic outputs of the standalone simulator, matched against the reported V5.9 and V5.6 vectors. `reference-vectors.json` preserves the raw integer model data.

All SOL quantities in fields ending `_lamports` are integers (1 SOL = 1,000,000,000 lamports). All token quantities in fields ending `_raw` are integers (1 token = 1,000,000 raw units). Import long integer columns as text if the spreadsheet application rounds values. `receipt[0..10]` follows this order: base in, base out, quote in, quote out, unused base, unused quote, fee, creator accrual, platform accrual, creator claim, platform claim. The split-only synthetic step has no ledger receipt. Its row records simulated note partitioning, not a transaction.

No original transaction signatures or private account data are included. Figures are not prices, financial forecasts or live wallet balances. Snapshot date: 2026-12-03.

`input_cap_integer` uses the adjacent `input_unit` field. Graduation has no monetary input.
