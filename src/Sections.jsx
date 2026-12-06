import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import EVALS from "./skill/evals.json";
import { Reveal, easeOut, Arrow } from "./motion.jsx";

const REPO = "https://github.com/dhruvpaleja/runtime-skills";

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 30));
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-ink px-4 py-1.5 text-center font-mono text-[10.5px] text-white/90 sm:text-[11.5px]">Concept by Dhruv Paleja · not Runtime's official site</div>
      <motion.nav animate={{ backgroundColor: solid ? "rgba(251,252,250,0.86)" : "rgba(251,252,250,0)", borderColor: solid ? "#dce1d8" : "rgba(220,225,216,0)" }} className="border-b backdrop-blur-[12px]">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <a href="#top" aria-label="Runtime skills, top"><img src="./media/runtime-logo.svg" alt="Runtime" className="h-[20px] w-auto" /></a>
          <div className="flex items-center gap-1 text-[14px]">
            <a href="#try" className="hidden px-3 py-2 text-mute transition hover:text-ink md:block">Try it</a>
            <a href="#inside" className="hidden px-3 py-2 text-mute transition hover:text-ink md:block">Inside</a>
            <a href="#evals" className="hidden px-3 py-2 text-mute transition hover:text-ink md:block">Evals</a>
            <a href="https://docs.runtm.com/" className="hidden px-3 py-2 text-mute transition hover:text-ink md:block">Docs ↗</a>
            <a href="https://www.runtm.com/demo" className="ml-2 rounded-[6px] bg-ink px-4 py-2 font-medium text-white transition hover:bg-ink2">Book a demo</a>
          </div>
        </div>
      </motion.nav>
    </header>
  );
}

const LOGOS = [
  ["rain.png", "Rain", "h-[22px]"], ["nixtla.png", "Nixtla", "h-[15px]"], ["mono.png", "Mono", "h-[22px]"], ["lineleap.png", "LineLeap", "h-[22px]"],
  ["forbes.svg", "Forbes", "h-[20px]"], ["aicpa-soc2.png", "SOC 2 Type II", "h-[42px]"],
];
export function Logos() {
  const row = [...LOGOS, ...LOGOS, ...LOGOS];
  return (
    <section className="border-b border-line2 py-10">
      <p className="text-center text-[13px] text-mute">Trusted by teams running mission-critical operations.</p>
      <div className="marquee mt-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="track flex w-max items-center gap-16 pl-16" style={{ animation: "ticker 40s linear infinite" }}>
          {row.map(([f, a, h], k) => <img key={k} src={`./media/${f}`} alt={k < LOGOS.length ? a : ""} className={`${h} w-auto shrink-0 opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0`} />)}
        </div>
      </div>
    </section>
  );
}

function EvalRow({ e, i }) {
  return (
    <motion.li initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.8, delay: (i % 2) * 0.06, ease: easeOut }}
      className="group grid grid-cols-[34px_1fr_auto] gap-3 border-b border-line2 py-4">
      <span className="pt-0.5 font-mono text-[12px] text-sage2">{String(e.id).padStart(2, "0")}</span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-[1.45] text-ink">“{e.prompt}”</span>
        <span className="mt-1 block text-[13.5px] leading-[1.5] text-mute">{e.expect}</span>
        <span className="mt-1 block font-mono text-[11px] text-sage2">evals/files/{e.slug}</span>
      </span>
      <motion.span initial={{ scale: 0.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.35, ease: easeOut }} className="pt-0.5 font-mono text-[12px] font-medium text-mint">PASS</motion.span>
    </motion.li>
  );
}
export function Evals() {
  const [copied, setCopied] = useState(false);
  const cmd = "cd ach-return-triage && python3 evals/checks/run_all.py";
  const copy = () => { navigator.clipboard?.writeText(cmd).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }); };
  return (
    <section id="evals" className="border-b border-line2 bg-mist px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal className="max-w-[720px]">
            <p className="font-mono text-[12px] text-sage">Evals</p>
            <h2 className="mt-4 text-[clamp(34px,4.4vw,58px)] font-bold leading-[1] tracking-[-0.05em]">Sixteen questions. Sixteen exact answers.</h2>
            <p className="mt-5 max-w-[580px] text-[17px] leading-[1.6] text-mute">Each case runs the script on a fixture and compares the rates.json it writes with the expected file. Two cases check that the skill stops and names the missing file or column instead of guessing.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <button type="button" onClick={copy} className="group flex w-full items-center gap-3 rounded-[8px] border border-line bg-white px-4 py-3 text-left font-mono text-[12px] text-ink2 transition hover:border-sage2 sm:w-auto">
              <span className="text-sage2">$</span><span className="truncate">{cmd}</span>
              <span className="ml-auto shrink-0 text-forest">{copied ? "copied" : "copy"}</span>
            </button>
          </Reveal>
        </div>
        <ul className="mt-12 grid gap-x-12 border-t border-line2 md:grid-cols-2">
          {EVALS.map((e, i) => <EvalRow key={e.id} e={e} i={i} />)}
        </ul>
      </div>
    </section>
  );
}

export function Final() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const rot = useTransform(scrollYProgress, [0, 1], [-30, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [80, 0]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-deep px-5 pb-12 pt-24 text-white sm:px-8 sm:pt-36">
      <div className="dots pointer-events-none absolute inset-0 opacity-[.5] [filter:invert(1)] [mask-image:radial-gradient(60%_70%_at_85%_30%,#000,transparent)]" />
      <motion.img style={{ rotate: rot, y }} src="./media/runtime-logomark-white.svg" alt="" className="pointer-events-none absolute right-[-60px] top-10 w-[300px] opacity-[.08] sm:w-[440px]" />
      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <h2 className="max-w-[900px] text-[clamp(40px,6vw,88px)] font-bold leading-[0.97] tracking-[-0.055em]">Your SOP, as a skill your agent can't improvise around.</h2>
          <p className="mt-6 max-w-[560px] text-[17px] leading-[1.6] text-white/65">Start with one team's runbook. The same context and controls carry to the next.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href="https://www.runtm.com/demo" className="inline-flex h-[50px] items-center justify-center rounded-[6px] bg-white px-7 text-[15px] font-medium text-ink transition hover:bg-wash">Book a demo</a>
            <a href={REPO} className="group inline-flex h-[50px] items-center justify-center gap-2 rounded-[6px] border border-white/25 px-7 text-[15px] font-medium transition hover:bg-white/10">Read the skill on GitHub <Arrow className="h-4 w-4 transition group-hover:translate-x-0.5" /></a>
          </div>
        </Reveal>
        <div className="mt-24 flex flex-col justify-between gap-4 border-t border-white/15 pt-7 font-mono text-[11.5px] leading-[1.6] text-white/50 sm:flex-row">
          <span>runtm-ai/skills · skill 001 · ach-return-triage</span>
          <span className="max-w-[600px] sm:text-right">A concept by Dhruv Paleja, not affiliated with Runtime. The Runtime logo, customer logos and SOC 2 badge are Runtime's own. Thresholds default to Nacha return-rate levels; check the current Nacha Operating Rules before relying on them.</span>
        </div>
      </div>
    </section>
  );
}
