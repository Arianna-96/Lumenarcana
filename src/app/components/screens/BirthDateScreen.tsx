import { Fragment, useRef, useState, useEffect } from "react";
import { getZodiacSign, isValidBirthday } from "../../data/zodiac";

interface BirthDateScreenProps {
  onComplete: (sign: string) => void;
}

const labels = ["Day, first digit", "Day, second digit", "Month, first digit", "Month, second digit"];

export function BirthDateScreen({ onComplete }: BirthDateScreenProps) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = digits.every(Boolean);
  const day = Number(digits[0] + digits[1]);
  const month = Number(digits[2] + digits[3]);
  const ready = complete && isValidBirthday(day, month);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => onComplete(getZodiacSign(day, month)), 500);
    return () => clearTimeout(timer);
  }, [ready, day, month, onComplete]);

  function change(index: number, input: string) {
    const next = digits.slice();
    const numbers = input.replace(/\D/g, "").slice(0, 4 - index);
    if (!numbers) next[index] = "";
    for (let i = 0; i < numbers.length; i++) next[index + i] = numbers[i];
    setDigits(next);
    if (numbers) inputs.current[Math.min(index + numbers.length, 3)]?.focus();
  }

  return (
    <div
      className="flex w-full flex-col items-center justify-center gap-8 px-6 text-center"
      style={{
        animation: "fade-in-up 1200ms ease-in-out forwards",
      }}
    >
      <div className="flex flex-col items-center gap-3">
        <h2
          style={{
            fontFamily: "'Italiana', serif",
            fontSize: "clamp(28px, 5vw, 44px)",
            color: "#e1e1e1",
            fontWeight: 400,
            margin: 0,
            letterSpacing: "0.01em",
          }}
        >
          What's your date of birth?
        </h2>
        <p
          style={{
            fontFamily: "'Raleway', sans-serif",
            fontSize: "clamp(14px, 2vw, 20px)",
            color: "#e1e1e1",
            fontWeight: 300,
            letterSpacing: "0.01em",
            margin: 0,
          }}
        >
          Your star sign adds a layer of meaning to every card
          you draw.
        </p>
      </div>

      <div className="birthday-inputs" role="group" aria-label="Day and month">
        {digits.map((digit, index) => (
          <Fragment key={index}>
            {index === 2 && <span aria-hidden="true">✦</span>}
            <input
              ref={(input) => { inputs.current[index] = input; }}
              aria-label={labels[index]}
              aria-invalid={complete && !ready}
              aria-describedby={complete && !ready ? "birthday-error" : undefined}
              autoFocus={index === 0}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={digit}
              maxLength={1}
              placeholder={index < 2 ? "d" : "m"}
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
      {complete && !ready ? (
        <p id="birthday-error" role="alert" className="text-sm text-[#E8B96A]">
          Enter a valid day and month (DD MM).
        </p>
      ) : (
        <span aria-hidden="true" className="birthday-ready" data-ready={ready}>✦ ✦ ✦</span>
      )}
    </div>
  );
}
