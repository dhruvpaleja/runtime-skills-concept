import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import EVALS from "./skill/evals.json";
import { easeOut, Arrow } from "./motion.jsx";

const WORDS = ["ACH returns", "R10 spikes", "Nacha limits", "return rates"];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Typed() {
  const [w, setW] = useState(0);
  const [n, setN] = useState(WORDS[0].length);
  const [del, setDel] = useState(false);
  useEffect(() => {
    if (reduced()) return;
    const word = WORDS[w];
    let t;
    if (!del && n === word.length) t = setTimeout(() => setDel(true), 1900);
    else if (del && n === 0) t = setTimeout(() => { setDel(false); setW((w + 1) % WORDS.length); }, 220);
    else t = setTimeout(() => setN(n + (del ? -1 : 1)), del ? 38 : 70);
    return () => clearTimeout(t);
  }, [n, del, w]);
  return (
    <span className="relative block whitespace-nowrap text-forest" aria-label={WORDS[w]}>
      <span aria-hidden>{WORDS[w].slice(0, n)}</span>
      <span aria-hidden className="caret ml-[0.04em] inline-block h-[0.82em] w-[0.42em] translate-y-[0.1em] bg-forest" />
    </span>
  );
}

function EvalRun() {
  const [k, setK] = useState(reduced() ? EVALS.length + 1 : 0);
  useEffect(() => {
    if (reduced()) return;
    const t = setTimeout(() => setK((v) => (v > EVALS.length + 6 ? 0 : v + 1)), k === 0 ? 700 : k > EVALS.length ? 520 : 150);
    return () => clearTimeout(t);
  }, [k]);
  const shown = EVALS.slice(0, Math.min(k, EVALS.length)).slice(-12);
  return (
    <div className="overflow-hidden rounded-[10px] border border-[#2b3d32] bg-deep text-[#d8e2d6] shadow-[0_40px_90px_-30px_rgba(16,32,26,.55)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-white/15" />)}
        <span className="ml-2 font-mono text-[11.5px] text-white/45">ach-return-triage</span>
      </div>
      <div className="h-[318px] overflow-hidden px-4 py-3 font-mono text-[12px] leading-[1.62] sm:h-[352px] sm:text-[12.5px]">
        {k <= 12 && <p className="text-white/55">$ python3 evals/checks/run_all.py</p>}
        {shown.map((e) => (
          <motion.p layout key={e.slug} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: easeOut }} className="flex gap-3 whitespace-nowrap">
            <span className="text-[#5fd3a2]">PASS</span>
            <span className="w-[19ch] shrink-0 text-white/90">{e.slug}</span>
            <span className="truncate text-white/40">{e.slug.startsWith("missing") ? "stops, names what's missing" : "MATCH"}</span>
          </motion.p>
        ))}
        {k > EVALS.length && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-white">
            16 passed, 0 failed<span className="caret ml-1 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-[#5fd3a2]" />
          </motion.p>
        )}
      </div>
    </div>
  );
}

function Approval() {
  return (
    <div className="w-[300px] rounded-[10px] border border-line bg-white p-4 shadow-[0_24px_60px_-24px_rgba(37,55,44,.45)]">
      <div className="flex items-center gap-2.5">
        <img src="./media/runtime-logomark.svg" alt="" className="h-6 w-6 rounded-[5px] border border-line2 bg-mist p-1" />
        <span className="text-[13px] font-semibold">Payment Ops</span>
        <span className="rounded-[3px] bg-wash px-1 font-mono text-[9.5px] text-mute">APP</span>
        <span className="text-[11px] text-sage2">9:14 AM</span>
      </div>
      <p className="mt-2 text-[12.5px] leading-[1.5] text-ink2">acme's unauthorized rate is <b className="text-brick">0.6%</b>, above the 0.5% Nacha threshold. Six R10s: customers say they didn't authorize the debit.</p>
      <div className="mt-3 border-l-2 border-amber pl-3">
        <p className="text-[11.5px] font-semibold text-amber">Approval needed</p>
        <p className="text-[12px] text-ink2">Pause new debits for acme pending review</p>
        <div className="mt-2 flex gap-1.5">
          <span className="rounded-[4px] bg-forest px-2.5 py-1 text-[11.5px] font-medium text-white">Approve</span>
          <span className="rounded-[4px] border border-line px-2.5 py-1 text-[11.5px] text-ink2">Deny</span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const dotsY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const termY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  return (
    <section ref={ref} id="top" className="relative overflow-hidden border-b border-line2 pb-16 pt-[124px] sm:pb-24 sm:pt-[150px]">
      <motion.div style={{ y: dotsY }} className="dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_75%_40%,#000,transparent)]" />
      <div className="relative mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <motion.div style={{ y: textY }}>
          <p className="rise flex items-center gap-2 font-mono text-[12px] text-sage" style={{ animationDelay: ".02s" }}>
            <span className="h-[7px] w-[7px] bg-mint" /> runtm-ai/skills · skill 001 · ach-return-triage
          </p>
          <h1 className="rise mt-6 text-[clamp(42px,6.2vw,84px)] font-bold leading-[0.98] tracking-[-0.05em]" style={{ animationDelay: ".08s" }}>
            <span className="block">A skill for</span>
            <Typed />
          </h1>
          <p className="rise mt-7 max-w-[520px] text-[17px] leading-[1.6] text-mute sm:text-[18px]" style={{ animationDelay: ".16s" }}>
            Nacha return rates per originator, breach and watch flags, and drafted next steps that wait for your approval. Written as a SOP your ops team can read, with 16 evals that pass.
          </p>
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: ".24s" }}>
            <a href="#try" className="group inline-flex h-[48px] items-center justify-center gap-2 rounded-[6px] bg-ink px-6 text-[15px] font-medium text-white transition hover:bg-ink2 active:scale-[.98]">
              Run it on a returns file <Arrow className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </a>
            <a href="https://www.runtm.com/demo" className="inline-flex h-[48px] items-center justify-center rounded-[6px] border border-line bg-white/70 px-6 text-[15px] font-medium text-ink transition hover:border-sage2">Book a demo</a>
          </div>
        </motion.div>
        <div className="relative lg:pl-6">
          <motion.div style={{ y: termY }} initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.2, ease: easeOut }}>
            <EvalRun />
          </motion.div>
          <motion.div style={{ y: cardY }} className="relative z-10 -mt-24 ml-auto mr-[-8px] w-fit sm:-mt-28 sm:mr-[-20px] lg:mr-[-36px]">
            <motion.div initial={{ opacity: 0, y: 30, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: 0.55, ease: easeOut }}>
              <Approval />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
