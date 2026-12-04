import { useEffect, useRef } from "react";
import { leafPaths } from "./LogoPaths.jsx";

// Abertura de 5 s: contorno, cor, logo voa até o cabeçalho. Botão "Pular" encerra.
// Props: onEnd() avisa o App que a abertura terminou.
export default function Intro({ onEnd }) {
  const bgRef = useRef(null);
  const flyRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onEnd();
      return undefined;
    }

    const flyTimer = setTimeout(() => {
      const fly = flyRef.current;
      const bg = bgRef.current;
      const target = document.getElementById("hlogo");
      if (!fly || !bg || !target) return;
      const a = fly.getBoundingClientRect();
      const h = target.getBoundingClientRect();
      const scale = h.height / a.height;
      const dx = h.left + h.width / 2 - (a.left + a.width / 2);
      const dy = h.top + h.height / 2 - (a.top + a.height / 2);
      fly.classList.add("go");
      bg.classList.add("out");
      fly.style.transform = `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${scale})`;
    }, 3500);
    const endTimer = setTimeout(onEnd, 5000);

    return () => {
      clearTimeout(flyTimer);
      clearTimeout(endTimer);
    };
  }, [onEnd]);

  return (
    <>
      <div id="introbg" ref={bgRef} aria-hidden="true" />
      <div id="fly" ref={flyRef} aria-hidden="true">
        <svg viewBox="0 0 65.00 87.25" aria-hidden="true">
          {leafPaths.map((d, i) => (
            <path key={i} className="pc" pathLength="1" style={{ "--d": `${i * 0.12}s` }} d={d} />
          ))}
          <circle className="btn-c" pathLength="1" cx="23.94" cy="54.49" r="6.74" />
        </svg>
      </div>
      <button className="skip" type="button" onClick={onEnd}>
        Pular
      </button>
    </>
  );
}
