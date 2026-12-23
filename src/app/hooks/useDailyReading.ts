import { useCallback, useEffect, useRef, useState } from "react";
import type { TarotCard } from "../data/cards";
import { changeSign, loadSession, recordReading, saveSession, startReading } from "../data/history";
import { requestReflection } from "../services/reflection";

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useDailyReading(date: string) {
  const [storage] = useState(browserStorage);
  const [session, setSession] = useState(() => loadSession(date, storage));
  const [saved, setSaved] = useState(!!storage);
  const initial = useRef(session);
  const { sign, today, history } = session;

  useEffect(() => {
    if (session !== initial.current) setSaved(saveSession(session, storage));
  }, [session, storage]);

  useEffect(() => {
    if (today?.status !== "pending") return;
    const controller = new AbortController();
    requestReflection(today, controller.signal).then((copy) => {
      if (controller.signal.aborted) return;
      setSession((current) => {
        if (current.today !== today) return current;
        return recordReading(current, {
          ...today, ...copy, status: copy ? "ready" : "fallback",
        });
      });
    });
    return () => controller.abort();
  }, [today]);

  function draw(card: TarotCard) {
    setSession((current) => {
      if (!current.sign || current.today) return current;
      return recordReading(current, startReading(card, current.sign, date));
    });
  }

  function retry() {
    if (today?.status === "fallback") {
      setSession(recordReading(session, { ...today, status: "pending" }));
    }
  }

  const selectSign = useCallback((next: string) => {
    setSession((current) => changeSign(current, next));
  }, []);

  return { sign, today, history, saved, draw, retry, selectSign };
}

// Recheck on wake as well as at local midnight. Calendar arithmetic handles DST.
export function useLocalDay() {
  const [day, setDay] = useState(() => new Date().toDateString());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function check() {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      setDay(now.toDateString());
      clearTimeout(timer);
      timer = setTimeout(check, next.getTime() - now.getTime());
    }
    check();
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return day;
}
