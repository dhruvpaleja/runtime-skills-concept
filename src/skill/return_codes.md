# ACH return codes used by this skill

| Code | Meaning | Counts toward |
| --- | --- | --- |
| R01 | Insufficient funds | overall (reinitiation allowed, max 2 times within 180 days) |
| R02 | Account closed | administrative, overall |
| R03 | No account / unable to locate account | administrative, overall |
| R04 | Invalid account number structure | administrative, overall |
| R05 | Unauthorized debit to consumer account using corporate SEC code | unauthorized, overall |
| R07 | Authorization revoked by customer | unauthorized, overall |
| R09 | Uncollected funds | overall (reinitiation allowed, max 2 times within 180 days) |
| R10 | Customer advises not authorized / improper | unauthorized, overall |
| R11 | Customer advises entry not in accordance with the terms of the authorization | unauthorized, overall |
| R16 | Account frozen | overall |
| R20 | Non-transaction account | overall |
| R29 | Corporate customer advises not authorized | unauthorized, overall |
| R51 | Item related to RCK entry is ineligible or improper | unauthorized, overall |

Check the current Nacha Operating Rules before changing the code lists in `scripts/return_rates.py`.
