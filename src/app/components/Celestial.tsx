import type { ReactNode } from "react";

export function Brand({ compact }: { compact: boolean }) {
  return (
    <div className={compact ? "wordmark compact" : "wordmark"}>
      <svg viewBox="0 0 36 38" width="34" height="36" fill="currentColor" aria-hidden="true">
        <path d="M25 29A14 14 0 0 1 11 4a14.6 14.6 0 0 0 14 25Z" />
        <path d="M22 3Q23 15 33 16Q23 17 22 29Q21 17 11 16Q21 15 22 3Z" />
        <path d="M13 8 30 24M30 8 13 24" stroke="currentColor" strokeWidth=".8" />
        <circle cx="30" cy="5" r="1.3" />
      </svg>
      <span>Lumen Arcana</span>
    </div>
  );
}

export function MoonPhases() {
  return (
    <div className="phases" aria-hidden="true">
      <svg width="140" height="26" viewBox="0 0 140 26" fill="currentColor">
        <path d="M12 6a7 7 0 1 0 0 14 9 9 0 0 1 0-14M128 6a7 7 0 1 1 0 14 9 9 0 0 0 0-14" />
        <path d="M40 5a8 8 0 0 0 0 16ZM100 5a8 8 0 0 1 0 16Z" />
        <circle cx="70" cy="13" r="9" />
        <circle cx="70" cy="13" r="12" stroke="currentColor" fill="none" strokeWidth=".6" />
      </svg>
    </div>
  );
}

export function DateLabel({ date, sign }: { date: string; sign?: string }) {
  const label = new Date(date).toLocaleDateString("en-US", {
    weekday: sign ? undefined : "long", month: "long", day: "numeric",
  });
  return (
    <p className="eyebrow">
      {label}{sign && <><span aria-hidden="true">✦</span>{sign}</>}
    </p>
  );
}

export function CelestialFrame({ children }: { children: ReactNode }) {
  return (
    <div className="celestial">
      <svg className="orbits" viewBox="0 0 420 450" fill="none" aria-hidden="true">
        <defs>
          <path id="ray" d="M0 -13Q.8 -1.3 8 0Q.8 1.3 0 13Q-.8 1.3 -8 0Q-.8 -1.3 0 -13" fill="currentColor" />
        </defs>
        <g stroke="currentColor" strokeWidth=".65">
          <circle cx="210" cy="225" r="168" opacity=".34" />
          <circle cx="210" cy="225" r="174" opacity=".72" strokeDasharray="1 5" />
          <ellipse cx="210" cy="225" rx="114" ry="211" opacity=".55" transform="rotate(39 210 225)" />
          <ellipse cx="210" cy="225" rx="127" ry="197" opacity=".3" transform="rotate(-49 210 225)" />
          <circle cx="52" cy="168" r="4" fill="#14112d" strokeWidth="1.25" />
          <circle cx="368" cy="282" r="3" fill="currentColor" />
          <circle cx="71" cy="320" r="2" fill="currentColor" />
          <circle cx="354" cy="125" r="2" fill="currentColor" />
        </g>
        <use href="#ray" transform="translate(332,91) scale(1.35)" />
        <use href="#ray" transform="translate(58,292) scale(1.05)" />
        <use href="#ray" transform="translate(45,311) scale(.5)" />
        <use href="#ray" transform="translate(393,206) scale(.7)" />
        <use href="#ray" transform="translate(98,73) scale(.7)" />
        <use href="#ray" transform="translate(280,388) scale(.8)" />
      </svg>
      {children}
    </div>
  );
}
