import { parseReflection, type Reflection } from "../data/reflections";
import type { Reading } from "../data/history";

const RETRY_DELAYS = [2000, 5000];
const TOTAL_TIMEOUT = 18_000;

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(finish, ms);
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    }
    signal.addEventListener("abort", finish, { once: true });
  });
}

// One deadline covers requests, response bodies and both retry delays.
export async function requestReflection(
  { sign, cardId }: Pick<Reading, "sign" | "cardId">,
  signal: AbortSignal,
): Promise<Reflection | null> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal.aborted) return null;
  signal.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, TOTAL_TIMEOUT);
  try {
    for (let attempt = 0; !controller.signal.aborted; attempt++) {
      try {
        const response = await fetch("/api/reflection", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sign, cardId }),
          signal: controller.signal,
        });
        if (response.ok) {
          const result = parseReflection(await response.json());
          if (result) return result;
        } else if (![429, 502, 503, 504].includes(response.status)) {
          return null;
        }
      } catch {
        // Network errors and malformed responses may be temporary.
      }
      if (attempt >= RETRY_DELAYS.length || controller.signal.aborted) break;
      await pause(RETRY_DELAYS[attempt], controller.signal);
    }
    return null;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}
