import { Fragment, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getZodiacSign, isValidBirthday, ZODIAC_SIGNS } from "../../data/zodiac";
import { ZODIAC_IMAGES } from "../../data/zodiacImages";
import { CelestialFrame } from "../Celestial";

function ZodiacWheel({ sign }: { sign: string | null }) {
  return (
    <div className="zodiac-wheel" aria-hidden="true">
      <svg viewBox="0 0 300 300" fill="currentColor">
        <circle cx="150" cy="150" r="95" fill="none" stroke="currentColor" opacity=".55" />
        {Object.values(ZODIAC_SIGNS).map(({ name, glyph }, i) => (
          <g key={name} transform={`rotate(${i * 30} 150 150)`} opacity={!sign || name === sign ? 1 : 0.4}>
            <text x="150" y="41" textAnchor="middle" transform={`rotate(${-i * 30} 150 33)`}>{glyph}{"\uFE0E"}</text>
            <path d="M150 55v-8" stroke="currentColor" />
          </g>
        ))}
        {!sign && (
          <g transform="translate(82 82) scale(3.75)">
            <path d="M25 29A14 14 0 0 1 11 4a14.6 14.6 0 0 0 14 25Z" />
            <path d="M22 3Q23 15 33 16Q23 17 22 29Q21 17 11 16Q21 15 22 3Z" />
            <path d="M13 8 30 24M30 8 13 24" stroke="currentColor" strokeWidth=".35" />
          </g>
        )}
      </svg>
      {sign && <img src={ZODIAC_IMAGES[sign]} alt="" />}
    </div>
  );
}

const labels = ["Day, first digit", "Day, second digit", "Month, first digit", "Month, second digit"];

export function BirthDateScreen({ onComplete }: { onComplete: (sign: string) => void }) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = digits.every(Boolean);
  const day = Number(digits[0] + digits[1]);
  const month = Number(digits[2] + digits[3]);
  const ready = complete && isValidBirthday(day, month);
  const sign = ready ? getZodiacSign(day, month) : null;

  function change(index: number, input: string) {
    const next = digits.slice();
    const numbers = input.replace(/\D/g, "").slice(0, 4 - index);
    if (!numbers) next[index] = "";
    for (let i = 0; i < numbers.length; i++) next[index + i] = numbers[i];
    setDigits(next);
    if (numbers) inputs.current[Math.min(index + numbers.length, 3)]?.focus();
  }

  return (
    <div className="spread birthday">
      <CelestialFrame><ZodiacWheel sign={sign} /></CelestialFrame>
      <form className="copy" onSubmit={(event) => {
        event.preventDefault();
        if (sign) onComplete(sign);
      }}>
        <p className="eyebrow">Your zodiac sign</p>
        <h1>When were <br />you born?</h1>
        <p className="intro">Your day and month of birth tell us which horoscope to pair with your card.</p>
        <div className="birthday-inputs" role="group" aria-label="Day and month">
          {digits.map((digit, index) => (
            <Fragment key={index}>
              {index === 2 && <span aria-hidden="true">✦</span>}
              <input
                ref={(input) => { inputs.current[index] = input; }}
                aria-label={labels[index]}
                aria-invalid={complete && !ready}
                aria-describedby={complete && !ready ? "birthday-error" : undefined}
                autoFocus={index === 0 && window.matchMedia("(pointer: fine)").matches}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={digit}
                maxLength={1}
                placeholder={index < 2 ? "D" : "M"}
                onFocus={(event) => event.target.select()}
                onChange={(event) => change(index, event.target.value)}
                onPaste={(event) => {
                  event.preventDefault();
                  const text = event.clipboardData.getData("text");
                  if (/\d/.test(text)) change(index, text);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !digit) inputs.current[index - 1]?.focus();
                }}
              />
            </Fragment>
          ))}
        </div>
        <p id="birthday-error" className="date-hint" aria-live="polite">
          {sign || (complete ? "Enter a valid day and month (DD MM)." : "Day / Month")}
        </p>
        <button className="primary" type="submit" disabled={!ready}>
          Continue <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}
