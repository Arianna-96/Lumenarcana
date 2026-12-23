import { useEffect } from "react";

export function useSparkleTrail() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const COLORS = ["#C9933A", "#E8B96A", "#D4A855", "#F5D68A", "#A67C35"];
    let lastSpawn = 0;

    const onMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastSpawn < 60) return;
      lastSpawn = now;

      const size = Math.random() * 5 + 3;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const half = size / 2;
      const jitter = () => (Math.random() - 0.5) * 16;

      const el = document.createElement("div");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = [
        "position:fixed",
        `left:${e.clientX + jitter() - half}px`,
        `top:${e.clientY + jitter() - half}px`,
        `width:${size}px`,
        `height:${size}px`,
        "pointer-events:none",
        "z-index:9999",
        "animation:sparkle-trail 600ms ease-out forwards",
      ].join(";");

      el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 0 C10.45 6.2 13.8 9.55 20 10 C13.8 10.45 10.45 13.8 10 20 C9.55 13.8 6.2 10.45 0 10 C6.2 9.55 9.55 6.2 10 0 Z" fill="${color}"/>
      </svg>`;

      document.body.appendChild(el);
      setTimeout(() => el.remove(), 640);
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
}
