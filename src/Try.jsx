import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CODES, NACHA, PRESETS, nextStep, pct, rates } from "./skill.js";
import { Reveal, easeOut } from "./motion.jsx";

const TONE = { ok: "#199e70", watch: "#b7791f", breach: "#b4412f" };
const LABEL = { unauthorized: "Unauthorized", administrative: "Administrative", overall: "Overall" };

function Meter({ k, rate, limit, st }) {
  const scale = limit * 1.6;
  const w = Math.min(rate / scale, 1) * 100;
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 sm:grid-cols-[124px_1fr_auto]">
      <span className="text-[12.5px] text-ink2">{LABEL[k]}</span>
      <span className="relative col-span-2 row-start-2 h-[8px] rounded-[2px] bg-wash sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <span className="absolute inset-y-[-4px] w-px bg-ink/40" style={{ left: `${(limit / scale) * 100}%` }} />
        <span className="absolute inset-y-[-4px] w-px bg-ink/15" style={{ left: `${((limit * 0.8) / scale) * 100}%` }} />
        <motion.span className="absolute inset-y-0 left-0 rounded-[2px]" animate={{ width: `${w}%`, backgroundColor: TONE[st] }} transition={{ duration: 0.6, ease: easeOut }} />
      </span>
      <span className="text-right font-mono text-[12px] tnum sm:w-[92px]"><span style={{ color: TONE[st] }}>{pct(rate)}</span><span className="text-sage2"> / {pct(limit)}</span></span>
    </div>
  );
}

function Stepper({ code, n, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line2 py-2.5 last:border-0">
      <span className="min-w-0">
        <span className="font-mono text-[12.5px] text-ink">{code}</span>
        <span className="ml-2 text-[12.5px] text-mute">{CODES[code]}</span>
      </span>
      <span className="flex shrink-0 items-center">
        <button type="button" aria-label={`Fewer ${code}`} onClick={() => onChange(Math.max(0, n - 1))} className="h-8 w-8 rounded-l-[5px] border border-line bg-white text-[15px] text-ink transition hover:bg-wash active:scale-95">−</button>
        <span className="flex h-8 w-11 items-center justify-center border-y border-line bg-white font-mono text-[13px] tnum">{n}</span>
        <button type="button" aria-label={`More ${code}`} onClick={() => onChange(n + 1)} className="h-8 w-8 rounded-r-[5px] border border-line bg-white text-[15px] text-ink transition hover:bg-wash active:scale-95">+</button>
      </span>
    </div>
  );
}

export default function Try() {
  const [p, setP] = useState(0);
  const [forwarded, setF] = useState(PRESETS[0].forwarded);
  const [counts, setC] = useState(PRESETS[0].counts);
  const [internal, setI] = useState(false);
  const [decision, setD] = useState(null);
  const pr = PRESETS[p];
  const th = internal ? { ...NACHA, unauthorized: 0.003 } : NACHA;
  const R = useMemo(() => rates({ forwarded, counts, th }), [forwarded, counts, internal]);
  const ns = nextStep(R, pr.who);
  const worstKey = ["unauthorized", "administrative", "overall"].filter((k) => R.status[k] === R.worst).sort((a, b) => R.rates[b] / th[b] - R.rates[a] / th[a])[0];
  const pick = (i) => { setP(i); setF(PRESETS[i].forwarded); setC(PRESETS[i].counts); setI(!!PRESETS[i].internal); setD(null); };
  const edit = (fn) => { fn(); setD(null); };
  const key = JSON.stringify([forwarded, counts, internal]);

  return (
    <section id="try" className="relative border-b border-line2 bg-mist px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="max-w-[760px]">
          <p className="font-mono text-[12px] text-sage">Try the skill</p>
          <h2 className="mt-4 text-[clamp(34px,4.4vw,58px)] font-bold leading-[1] tracking-[-0.05em]">Ask it what your ops lead would.</h2>
          <p className="mt-5 max-w-[600px] text-[17px] leading-[1.6] text-mute">Pick a question from the skill's own evals, then change the returns. The rates come from the same rules as <span className="font-mono text-[14px] text-ink2">return_rates.py</span>, ported to the browser. Nothing here moves money.</p>
        </Reveal>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[.92fr_1.08fr]">
          {/* inputs */}
          <Reveal className="rounded-[10px] border border-line bg-white p-5 sm:p-6">
            <p className="font-mono text-[11.5px] text-sage">1 · Ask</p>
            <div className="mt-3 grid gap-1.5">
              {PRESETS.map((x, i) => (
                <button key={x.slug} type="button" onClick={() => pick(i)} aria-pressed={p === i}
                  className={`relative rounded-[6px] border px-3.5 py-2 text-left text-[14px] transition ${p === i ? "border-ink bg-ink text-white" : "border-line2 bg-paper text-ink2 hover:border-sage2"}`}>
                  <span className={p === i ? "text-[#9fd8bd]" : "text-sage"}>@Payment Ops</span> {x.ask}
                </button>
              ))}
            </div>
            <p className="mt-7 font-mono text-[11.5px] text-sage">2 · Change the returns for {pr.who}, last 60 days</p>
            <label className="mt-3 block">
              <span className="flex items-baseline justify-between text-[12.5px]"><span className="text-mute">Forwarded debits</span><span className="font-mono tnum text-ink">{forwarded.toLocaleString("en-US")}</span></span>
              <input type="range" min={50} max={5000} step={50} value={forwarded} onChange={(e) => edit(() => setF(+e.target.value))} className="mt-2 w-full accent-[#1c5e3d]" aria-label="Forwarded debits" />
            </label>
            <div className="mt-3 grid gap-x-6 xl:grid-cols-1">
              {Object.keys(CODES).map((c) => <Stepper key={c} code={c} n={counts[c]} onChange={(v) => edit(() => setC({ ...counts, [c]: v }))} />)}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-[6px] bg-wash px-3.5 py-2.5">
              <span className="text-[12.5px] text-ink2">Unauthorized limit</span>
              <span className="flex rounded-[5px] border border-line bg-white p-0.5 font-mono text-[12px]">
                {[[false, "Nacha 0.5%"], [true, "Internal 0.3%"]].map(([v, l]) => (
                  <button key={l} type="button" onClick={() => edit(() => setI(v))} aria-pressed={internal === v} className={`rounded-[4px] px-2.5 py-1 transition ${internal === v ? "bg-ink text-white" : "text-mute hover:text-ink"}`}>{l}</button>
                ))}
              </span>
            </div>
          </Reveal>

          {/* thread */}
          <Reveal delay={0.08} className="flex h-fit flex-col overflow-hidden rounded-[10px] border border-line bg-white lg:sticky lg:top-[100px]">
            <div className="flex items-center justify-between border-b border-line2 px-5 py-3">
              <span className="text-[14px] font-semibold"># payment-ops</span>
              <span className="font-mono text-[11.5px] text-sage2">skill: ach-return-triage</span>
            </div>
            <div className="flex-1 px-5 py-5" aria-live="polite">
              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#e4d9c8] text-[12px] font-semibold text-[#6b5434]">MR</span>
                <div><p className="text-[13px]"><b>Maya</b> <span className="text-[11px] text-sage2">9:12 AM</span></p><p className="text-[14px] text-ink2"><span className="text-forest">@Payment Ops</span> {pr.ask}</p></div>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={key + p} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(4px)" }} transition={{ duration: 0.45, ease: easeOut }} className="mt-5 flex gap-3">
                  <img src="./media/runtime-logomark.svg" alt="" className="h-8 w-8 shrink-0 rounded-[6px] border border-line2 bg-mist p-1.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px]"><b>Payment Ops</b> <span className="rounded-[3px] bg-wash px-1 font-mono text-[9.5px] text-mute">APP</span> <span className="text-[11px] text-sage2">9:13 AM</span></p>
                    {R.error ? (
                      <p className="mt-1 text-[14px] text-ink2">{pr.who} has no forwarded debits in the window, so I can't compute a rate. I won't report it as 0%.</p>
                    ) : (
                      <>
                        <p className="mt-1 text-[14px] leading-[1.55] text-ink2">
                          {R.worst === "ok" ? <>{pr.who} is under all three limits.</> :
                            <>{pr.who}'s {LABEL[worstKey].toLowerCase()} rate is <b style={{ color: TONE[R.worst] }}>{pct(R.rates[worstKey])}</b>{R.worst === "breach" ? <>, {R.rates[worstKey] > th[worstKey] + 1e-12 ? "above" : "right at"} the {pct(th[worstKey])} {internal && worstKey === "unauthorized" ? "internal" : "Nacha"} limit.</> : <>, past 80% of the {pct(th[worstKey])} limit.</>}</>}
                          {R.top.length > 0 && <> Top codes: {R.top.map(([c, n]) => `${c} ×${n}`).join(", ")}.</>}
                        </p>
                        <div className="mt-4 grid gap-3 rounded-[8px] border border-line2 bg-paper p-4">
                          {["unauthorized", "administrative", "overall"].map((k) => <Meter key={k} k={k} rate={R.rates[k]} limit={th[k]} st={R.status[k]} />)}
                        </div>
                        <p className="mt-4 text-[14px] leading-[1.55] text-ink2">{ns.line}</p>
                        {ns.approval && (
                          <div className="mt-3 border-l-2 pl-3" style={{ borderColor: decision === "approve" ? "#199e70" : decision === "deny" ? "#81957a" : "#b7791f" }}>
                            <p className="text-[12px] font-semibold" style={{ color: decision === "approve" ? "#199e70" : decision === "deny" ? "#63715f" : "#b7791f" }}>
                              {decision === "approve" ? "Approved by you · logged to the run" : decision === "deny" ? "Denied by you · nothing changed" : "Approval needed"}
                            </p>
                            <p className="text-[13.5px] text-ink2">{ns.approval}</p>
                            {!decision && (
                              <div className="mt-2 flex gap-1.5">
                                <button type="button" onClick={() => setD("approve")} className="rounded-[5px] bg-forest px-3 py-1.5 text-[12.5px] font-medium text-white transition hover:bg-[#174f33] active:scale-95">Approve</button>
                                <button type="button" onClick={() => setD("deny")} className="rounded-[5px] border border-line px-3 py-1.5 text-[12.5px] text-ink2 transition hover:bg-wash active:scale-95">Deny</button>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line2 bg-paper px-5 py-3 font-mono text-[11.5px] text-sage">
              <span>1 script run · out/rates.json</span>
              <span>every number above is in that file</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
