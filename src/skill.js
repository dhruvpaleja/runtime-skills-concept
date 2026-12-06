// A browser port of scripts/return_rates.py from the ach-return-triage skill.
// Same code sets, same thresholds, same status rules; the evals in evals.json were run against the Python original.
export const UNAUTH = ["R05", "R07", "R10", "R11", "R29", "R51"];
export const ADMIN = ["R02", "R03", "R04"];
export const NACHA = { unauthorized: 0.005, administrative: 0.03, overall: 0.15, watch_ratio: 0.8 };

export const CODES = {
  R01: "Insufficient funds",
  R03: "No account / unable to locate account",
  R10: "Customer advises not authorized",
  R11: "Not in accordance with the authorization",
};

const status = (rate, limit, w) => (rate >= limit ? "breach" : rate >= limit * w ? "watch" : "ok");

export function rates({ forwarded, counts, th = NACHA }) {
  const codes = Object.entries(counts);
  const total = codes.reduce((s, [, n]) => s + n, 0);
  const unauth = codes.filter(([c]) => UNAUTH.includes(c)).reduce((s, [, n]) => s + n, 0);
  const admin = codes.filter(([c]) => ADMIN.includes(c)).reduce((s, [, n]) => s + n, 0);
  if (!forwarded) return { error: "no forwarded debits in window" };
  const r = { unauthorized: unauth / forwarded, administrative: admin / forwarded, overall: total / forwarded };
  const st = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, status(v, th[k], th.watch_ratio)]));
  const worst = Object.values(st).includes("breach") ? "breach" : Object.values(st).includes("watch") ? "watch" : "ok";
  const top = codes.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return { rates: r, status: st, worst, top, total };
}

// Presets are the eval fixtures themselves (evals/files/<slug>), so the numbers match the skill's expected outputs.
export const PRESETS = [
  { slug: "unauth-breach", ask: "Why is acme flagged? Check unauthorized returns.", who: "acme", forwarded: 1000, counts: { R01: 0, R03: 0, R10: 6, R11: 0 } },
  { slug: "admin-breach", ask: "acme's returns jumped, what's going on?", who: "acme", forwarded: 1000, counts: { R01: 0, R03: 31, R10: 0, R11: 0 } },
  { slug: "overall-breach", ask: "Overall returns for tiny?", who: "tiny", forwarded: 100, counts: { R01: 16, R03: 0, R10: 0, R11: 0 } },
  { slug: "unauth-watch", ask: "How close is acme to the unauthorized limit?", who: "acme", forwarded: 1000, counts: { R01: 0, R03: 0, R10: 4, R11: 0 } },
  { slug: "custom-threshold", ask: "Use our internal 0.3% unauthorized limit for acme.", who: "acme", forwarded: 1000, counts: { R01: 0, R03: 0, R10: 3, R11: 0 }, internal: true },
  { slug: "clean", ask: "Is acme over any Nacha return threshold this period?", who: "acme", forwarded: 1000, counts: { R01: 3, R03: 0, R10: 0, R11: 0 } },
];

export const pct = (v) => {
  const p = v * 100;
  return (p >= 1 ? p.toFixed(1) : p.toFixed(2)).replace(/\.?0+$/, "") + "%";
};

// The next-step table in SKILL.md, step 4.
export function nextStep(R, who) {
  if (R.status.unauthorized === "breach")
    return { line: `Request proof of authorization for the returned entries.`, approval: `Pause new debits for ${who} pending review` };
  if (R.status.administrative === "breach")
    return { line: `Ask ${who} to validate account data before resubmitting; turn on account validation for new payers.`, approval: `Hold resubmissions from ${who} until accounts are validated` };
  if (R.status.overall === "breach") {
    const r01 = R.top.find(([c]) => c === "R01" || c === "R09");
    return r01
      ? { line: `R01s can be reinitiated at most twice within 180 days. Propose a retry schedule, not an immediate retry.`, approval: `Schedule retries for ${who}'s R01 returns` }
      : { line: `Ask ${who} for their payer onboarding flow and recent volume change.`, approval: null };
  }
  if (R.worst === "watch") return { line: `Nothing to approve yet. Re-run daily; watch starts at 80% of each limit.`, approval: null };
  return { line: `All three rates are ok. Keep monitoring.`, approval: null };
}
