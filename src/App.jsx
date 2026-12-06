import { SmoothScroll } from "./motion.jsx";
import Hero from "./Hero.jsx";
import Try from "./Try.jsx";
import Inside from "./Inside.jsx";
import { Nav, Logos, Evals, Final } from "./Sections.jsx";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Logos />
        <Try />
        <Inside />
        <Evals />
        <Final />
      </main>
    </>
  );
}
