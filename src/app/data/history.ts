import { findCard, type TarotCard } from "./cards";
import { parseReflection, type Reflection } from "./reflections";
import { isSign } from "./zodiac";

export interface HistoryEntry extends Reflection {
  date: string;
  cardId: number;
  cardName: string;
  cardNumber: string;
}

export interface Reading extends HistoryEntry {
  sign: string;
  status: "pending" | "ready" | "fallback";
}

export interface Session {
  sign: string | null;
  today: Reading | null;
  history: HistoryEntry[];
}

type StorageAccess = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function readJSON(storage: StorageAccess, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function isEntry(value: unknown): value is HistoryEntry {
  if (!parseReflection(value)) return false;
  const entry = value as HistoryEntry;
  return typeof entry.date === "string" && Number.isFinite(Date.parse(entry.date))
    && !!findCard(entry.cardId) && typeof entry.cardName === "string"
    && typeof entry.cardNumber === "string";
}

export function startReading(card: TarotCard, sign: string, date: string): Reading {
  return {
    date, sign, cardId: card.id, cardName: card.name, cardNumber: card.number,
    reflection: card.reflection, question: card.question, status: "pending",
  };
}

export function recordReading(session: Session, today: Reading): Session {
  const past = session.history.filter((entry) => entry.date !== today.date);
  return { sign: today.sign, today, history: [...past, today] };
}

export function changeSign(session: Session, sign: string): Session {
  if (session.sign === sign) return session;
  // Keep the previous draw in the archive until a new draw actually replaces it.
  return { ...session, sign, today: null };
}

export function loadSession(date: string, storage: StorageAccess | null): Session {
  const empty: Session = { sign: null, today: null, history: [] };
  if (!storage) return empty;
  try {
    const raw = readJSON(storage, "tarot_history");
    const history = Array.isArray(raw) ? raw.filter(isEntry) : [];
    const sign = storage.getItem("tarot_sign");
    if (!isSign(sign)) return { ...empty, history };
    const session = { sign, today: null, history };
    const cached = readJSON(storage, "tarot_today") as Partial<Reading> | null;
    if (cached?.date !== date || (cached.sign !== undefined && cached.sign !== sign)) {
      return session;
    }
    const card = findCard(cached.cardId);
    if (!card) return session;
    const reading = startReading(card, sign, date);
    // Older versions saved just the date and ID until the AI completed.
    const copy = parseReflection(cached);
    if (copy && cached.status !== "pending") {
      Object.assign(reading, copy);
      reading.status = cached.status === "fallback" ? "fallback" : "ready";
    }
    return recordReading(session, reading);
  } catch {
    return empty;
  }
}

// Keep the existing keys so earlier clients can still reopen a saved reading.
export function saveSession(session: Session, storage: StorageAccess | null): boolean {
  if (!storage || !session.sign) return false;
  try {
    if (!session.today) storage.removeItem("tarot_today");
    storage.setItem("tarot_sign", session.sign);
    storage.setItem("tarot_onboarded", "true");
    if (session.today) {
      storage.setItem("tarot_today", JSON.stringify(session.today));
      storage.setItem("tarot_history", JSON.stringify(session.history));
    }
    return true;
  } catch {
    // Private browsing and exhausted quotas must not prevent a reading.
    return false;
  }
}
