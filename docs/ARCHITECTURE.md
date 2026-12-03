# Architecture

This standalone repository contains the arithmetic and UX demonstration layer. It does not contain the production application, real proving runtime, signer adapter or deployable smart contracts. The full integration project uses a local SDK custody session, proof generation, independently checked finalized settlement and a durable journal; the simulator represents only its deterministic economic behavior.

```mermaid
flowchart LR
    A[Curve market] -->|Threshold-clipped buy| B[Ready]
    B -->|Accounting-only graduation| C[Native pool]
    C -->|Buy / sell| C
    C -->|Creator / platform claims| C
    A -->|Synthetic note split and partial sell| A
```

## Model

The curve supply is 1,000,000,000 tokens with six decimals (10^15 raw units). Principal is stored in integer lamports. The curve model uses `ceil(K / (VQUOTE + quote)) - VBASE`, with the constants in `src/curve.mjs`. It clips a buy to the maximum accepted input at the threshold. Curve sells search the integer quote decrement, returning unused token input when rounding requires it.

At Ready, the fixed V5.9 graduation changes the phase but moves no principal. The pool model uses ceiling division to preserve its constant-product invariant. Every trade checks base conservation and conservation of accounted quote. The 2% fee is rounded up; creator/platform fee amounts use a 30/70 split with an integer carry. Claims reduce only accrued liabilities and add to paid counters, preserving principal. This model does not itself enforce legal ownership or prove on-chain custody.

## Development integration boundaries

| Layer | Role in full local fixture | Included in this repository |
|---|---|---|
| Original Ember UI | User input and fixed route staging | New standalone visual preview, not original public handlers |
| Arithmetic | Deterministic integer quote and settlement targets | Yes, adapted browser-compatible models |
| SDK custody and proofs | Disposable signers, proof composition, local validator | No |
| Ledger and journal | Exact-wire finality, independent recovery, durable evidence | No; simulation history is a local data report only |
| Metadata | Standard token metadata account | Build status only; no executable or metadata creation endpoint |
| Release controls | Production custody, security review, authorization | No deployment or release capability |

No keys, circuit artifacts, program binaries or private journals are in this repository. Local simulation status is intentionally distinct from the integration project's ledger acceptance. No claim is made that assets are anonymous, audited or permanently locked merely because the arithmetic passes.
