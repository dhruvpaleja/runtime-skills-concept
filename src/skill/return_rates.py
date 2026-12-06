"""Compute Nacha return rates per originator.

Usage:
  python3 scripts/return_rates.py --returns r.csv --forwarded f.csv --as-of 2026-12-05 \
      [--lookback 60] [--thresholds reference/thresholds.json] --out out/rates.json

Exits 2 with a one-line reason when an input file or column is missing.
"""
import argparse, csv, json, os, sys
from collections import Counter, defaultdict
from datetime import date, timedelta

UNAUTHORIZED = {"R05", "R07", "R10", "R11", "R29", "R51"}
ADMINISTRATIVE = {"R02", "R03", "R04"}
RET_COLS = ["originator_id", "entry_id", "return_code", "amount_cents", "return_date"]
FWD_COLS = ["originator_id", "forwarded_debits"]
DEFAULT_THRESHOLDS = {"unauthorized": 0.005, "administrative": 0.03, "overall": 0.15, "watch_ratio": 0.8}


def fail(msg):
    print(f"ERROR {msg}", file=sys.stderr)
    sys.exit(2)


def read_csv(path, cols, label):
    if not os.path.exists(path):
        fail(f"missing file: {label} ({path})")
    with open(path, newline="", encoding="utf-8") as f:
        r = csv.DictReader(f)
        missing = [c for c in cols if c not in (r.fieldnames or [])]
        if missing:
            fail(f"{label} is missing column(s): {', '.join(missing)}")
        return list(r)


def status(rate, limit, watch_ratio):
    if rate >= limit:
        return "breach"
    if rate >= limit * watch_ratio:
        return "watch"
    return "ok"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--returns", required=True)
    ap.add_argument("--forwarded", required=True)
    ap.add_argument("--as-of", required=True)
    ap.add_argument("--lookback", type=int, default=60)
    ap.add_argument("--thresholds", default=os.path.join(os.path.dirname(__file__), "..", "reference", "thresholds.json"))
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    th = dict(DEFAULT_THRESHOLDS)
    if os.path.exists(a.thresholds):
        th.update(json.load(open(a.thresholds, encoding="utf-8")))

    as_of = date.fromisoformat(a.as_of)
    start = as_of - timedelta(days=a.lookback)
    returns = read_csv(a.returns, RET_COLS, "returns file")
    fwd_rows = read_csv(a.forwarded, FWD_COLS, "forwarded file")

    forwarded = {}
    for row in fwd_rows:
        forwarded[row["originator_id"]] = forwarded.get(row["originator_id"], 0) + int(row["forwarded_debits"])

    seen = set()
    by_orig = defaultdict(list)
    skipped = {"outside_window": 0, "duplicate_entry": 0}
    for row in returns:
        d = date.fromisoformat(row["return_date"])
        if not (start < d <= as_of):
            skipped["outside_window"] += 1
            continue
        key = (row["originator_id"], row["entry_id"])
        if key in seen:
            skipped["duplicate_entry"] += 1
            continue
        seen.add(key)
        by_orig[row["originator_id"]].append(row["return_code"].strip().upper())

    out = []
    for orig in sorted(set(forwarded) | set(by_orig)):
        codes = by_orig.get(orig, [])
        n = forwarded.get(orig, 0)
        if n == 0:
            out.append({"originator_id": orig, "forwarded_debits": 0, "error": "no forwarded debits in window"})
            continue
        unauth = sum(c in UNAUTHORIZED for c in codes)
        admin = sum(c in ADMINISTRATIVE for c in codes)
        rates = {"unauthorized": unauth / n, "administrative": admin / n, "overall": len(codes) / n}
        st = {k: status(v, th[k], th["watch_ratio"]) for k, v in rates.items()}
        worst = "breach" if "breach" in st.values() else "watch" if "watch" in st.values() else "ok"
        out.append({
            "originator_id": orig,
            "forwarded_debits": n,
            "returns": len(codes),
            "rates_pct": {k: round(v * 100, 3) for k, v in rates.items()},
            "status": st,
            "worst": worst,
            "top_codes": [[c, k] for c, k in Counter(codes).most_common(3)],
        })

    rank = {"breach": 0, "watch": 1, "ok": 2}
    out.sort(key=lambda o: (rank.get(o.get("worst"), 3), -max(o.get("rates_pct", {"x": 0}).values()), o["originator_id"]))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    json.dump({"as_of": a.as_of, "lookback_days": a.lookback,
               "thresholds_pct": {k: round(th[k] * 100, 3) for k in ("unauthorized", "administrative", "overall")},
               "skipped": skipped, "originators": out}, open(a.out, "w", encoding="utf-8"), indent=2)
    print(f"wrote {a.out}: {len(out)} originators, {sum(o.get('worst') == 'breach' for o in out)} in breach")


if __name__ == "__main__":
    main()
