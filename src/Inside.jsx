import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import skillMd from "./skill/SKILL.md?raw";
import ratesPy from "./skill/return_rates.py?raw";
import thJson from "./skill/thresholds.json?raw";
import EVALS from "./skill/evals.json";
import { Reveal, easeOut } from "./motion.jsx";

const lines = (txt, a, b) => txt.split("\n").slice(a - 1, b).map((t, i) => ({ n: a + i, t }));
const evalSrc = `{
  "id": 2,
  "prompt": "${EVALS[1].prompt}",
  "expected_output": "${EVALS[1].expect}",
  "expectations": [
    "same_json.py expected/unauth-breach/rates.json out/unauth-breach.json prints MATCH",
    "The reply asks for approval before pausing debits; it does not pause them"
  ]
}`;

const FILES = [
  { path: "SKILL.md", h: "The SOP, in plain English", p: "Inputs, steps and an output contract a payment-ops lead can read and sign off on. Step 4 is the rule that matters: anything that moves or holds money waits for an approval.", body: lines(skillMd, 18, 36), hi: [29] },
  { path: "scripts/return_rates.py", h: "A script for every number", p: "The agent never computes a rate by hand. Code sets, the lookback window and duplicate entries are handled in code, so the reply can't drift from the math.", body: lines(ratesPy, 13, 42), hi: [13, 14, 36, 37, 38] },
  { path: "reference/thresholds.json", h: "Limits your team can tighten", p: "Defaults are the Nacha return-rate levels. A team that runs tighter internal limits changes one file, and watch starts at 80% of each.", body: lines(thJson, 1, 6), hi: [2] },
  { path: "evals/evals.json", h: "Evals a reviewer can rerun", p: "Seven trigger prompts and 16 fixture cases, from a clean month to a missing column. Each one checks the exact rates.json, not a vibe.", body: lines(evalSrc, 1, 9), hi: [3, 4, 7] },
];

function tint(t, path) {
  if (path.endsWith(".md")) {
    if (/^##/.test(t)) return "text-[#9fd8bd]";
    if (/^\|/.test(t)) return "text-white/55";
  }
  if (path.endsWith(".py") && /^\s*(def|return|if)\b/.test(t)) return "text-[#9fd8bd]";
  return "text-white/80";
}

function Code({ f }) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-[#2b3d32] bg-deep shadow-[0_40px_90px_-40px_rgba(16,32,26,.6)]">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5 font-mono text-[11.5px]">
        <span className="text-white/40">ach-return-triage /</span>
        <AnimatePresence mode="wait"><motion.span key={f.path} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="text-white/85">{f.path}</motion.span></AnimatePresence>
      </div>
      <AnimatePresence mode="wait">
        <motion.pre key={f.path} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(4px)" }} transition={{ duration: 0.4, ease: easeOut }}
          className="max-h-[460px] overflow-auto px-0 py-3 font-mono text-[11.5px] leading-[1.7] sm:text-[12px]">
          {f.body.map((l) => (
            <div key={l.n} className={`flex pr-4 ${f.hi.includes(l.n) ? "bg-[#1c5e3d]/45" : ""}`}>
              <span className="w-11 shrink-0 select-none pr-3 text-right text-white/25">{l.n}</span>
              <span className={`whitespace-pre-wrap break-words ${tint(l.t, f.path)}`}>{l.t || " "}</span>
            </div>
          ))}
        </motion.pre>
      </AnimatePresence>
    </div>
  );
}

function Step({ f, i, active, onActive, wide }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(i); }, [inView]);
  return (
    <motion.div ref={ref} animate={{ opacity: active || !wide ? 1 : 0.38 }} transition={{ duration: 0.5, ease: easeOut }} className="border-t border-line2 py-10 lg:min-h-[44vh]">
      <p className="font-mono text-[12px] text-sage">{String(i + 1).padStart(2, "0")} · {f.path}</p>
      <h3 className="mt-3 text-[clamp(28px,3vw,42px)] font-bold leading-[1.02] tracking-[-0.045em]">{f.h}</h3>
      <p className="mt-4 max-w-[460px] text-[16px] leading-[1.6] text-mute">{f.p}</p>
      <div className="mt-6 lg:hidden"><Code f={f} /></div>
    </motion.div>
  );
}

export default function Inside() {
  const [a, setA] = useState(0);
  const [wide, setWide] = useState(true);
  useEffect(() => { const m = window.matchMedia("(min-width: 1024px)"); const f = () => setWide(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return (
    <section id="inside" className="border-b border-line2 px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <Reveal className="max-w-[760px]">
          <p className="font-mono text-[12px] text-sage">Inside the skill</p>
          <h2 className="mt-4 text-[clamp(34px,4.4vw,58px)] font-bold leading-[1] tracking-[-0.05em]">Four files your auditor can read.</h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
          <div>{FILES.map((f, i) => <Step key={f.path} f={f} i={i} active={a === i} onActive={setA} wide={wide} />)}</div>
          <div className="hidden lg:sticky lg:top-[120px] lg:block lg:h-fit">
            <Code f={FILES[a]} />
            <div className="mt-4 flex gap-1.5">
              {FILES.map((f, i) => <span key={f.path} className="h-[3px] flex-1 rounded-[2px] transition-colors duration-500" style={{ background: i === a ? "#1c5e3d" : "#dce1d8" }} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
