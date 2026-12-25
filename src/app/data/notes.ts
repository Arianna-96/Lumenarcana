import type { HistoryEntry } from "./history";
import { findCard } from "./cards";

export type Prompt = Pick<HistoryEntry, "date" | "cardId" | "question">;
export interface Note extends Prompt { text: string }
export type NoteStorage = Pick<Storage, "getItem" | "setItem">;
const storageKey = "tarot_notes";

// Keep the original question even if a retry or a change of sign replaces the reading.
export function noteKey({ date, cardId, question }: Prompt) {
  return JSON.stringify([date, cardId, question]);
}

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") return false;
  const { date, cardId, question, text } = value as Partial<Note>;
  return typeof date === "string" && Number.isFinite(Date.parse(date)) && !!findCard(cardId)
    && typeof question === "string" && !!question.trim() && typeof text === "string" && !!text.trim();
}

export function readNotes(storage: NoteStorage) {
  const values: unknown = JSON.parse(storage.getItem(storageKey) ?? "[]");
  if (!Array.isArray(values) || !values.every(isNote)) throw new Error("Unreadable notes");
  return new Map(values.map(note => [noteKey(note), note]));
}

export function updateNote(storage: NoteStorage, prompt: Prompt, original: string | undefined, text: string | null) {
  const notes = readNotes(storage);
  const key = noteKey(prompt);
  if (notes.get(key)?.text !== original) throw new Error("Note changed in another tab");
  if (text === null) {
    notes.delete(key);
  } else {
    if (!text.trim()) throw new Error("Empty note");
    const { date, cardId, question } = prompt;
    notes.set(key, { date, cardId, question, text: text.trim() });
  }
  storage.setItem(storageKey, JSON.stringify([...notes.values()]));
  return notes;
}
