---
name: ach-return-triage
description: Triage ACH returns for originators. Computes Nacha unauthorized, administrative and overall return rates per originator over a lookback window, flags breaches and near-breaches, and drafts next steps. Use when an ops teammate asks why returns spiked, whether an originator is over Nacha thresholds, or what to do about a batch of R-codes.
version: 0.1.0
---
# ACH return triage

Use this when someone in payment ops, risk or compliance asks about ACH returns for one originator or a portfolio: "are we over the unauthorized threshold?", "why did R10s jump?", "what do we do with these returns?".

## Inputs you need

1. **Returns file** (CSV): `originator_id, entry_id, return_code, amount_cents, return_date` (ISO date).
2. **Forwarded debit counts** (CSV): `originator_id, forwarded_debits` for the same lookback window.
3. **As-of date** and **lookback** in days. Default lookback is 60 days, the window Nacha uses for return-rate reporting.

If either file is missing, or a required column is missing, stop and say exactly which file or column is missing. Do not estimate counts.

## Steps

1. Run the script. Never compute rates by hand:
   ```
   python3 scripts/return_rates.py --returns <returns.csv> --forwarded <forwarded.csv> --as-of <YYYY-MM-DD> --lookback 60 --out out/rates.json
   ```
2. Read `out/rates.json`. For each originator it has the three rates, the status of each (`ok`, `watch`, `breach`) and the top return codes.
3. Write the reply in this order:
   - One line per originator in `breach`, worst first: which rate, its value, the threshold.
   - Originators on `watch` (at or above 80% of a threshold).
   - The top return codes driving each flagged rate, using `reference/return_codes.md` for plain-English meanings.
4. Draft next steps from the table below. **Anything that moves or holds money, pauses an originator, or contacts the originator needs an approval request. Never do it directly.**

| Driver | Draft next step |
| --- | --- |
| Unauthorized (R05, R07, R10, R11, R29, R51) | Request proof of authorization for the returned entries; propose pausing new debits for the originator pending review (approval). |
| Administrative (R02, R03, R04) | Ask the originator to validate account data before resubmitting; recommend account validation on new payers. |
| R01 / R09 | Reinitiation is allowed at most twice within 180 days of the original entry; propose a retry schedule, not an immediate retry. |
| Overall above threshold, no single driver | Ask for the originator's payer onboarding flow and recent volume change. |

## Thresholds

Thresholds live in `reference/thresholds.json` so a team can tighten them below the network levels. Defaults are the Nacha return-rate levels: unauthorized 0.5%, administrative 3.0%, overall 15.0%. `watch` starts at 80% of each.

## Output contract

`out/rates.json` is the source of truth for every number in your reply. If a number in your reply is not in that file, remove it.
