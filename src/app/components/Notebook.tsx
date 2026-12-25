import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Feather, Pencil, Trash2 } from "lucide-react";
import { findCard } from "../data/cards";
import { CARD_IMAGES } from "../data/cardImages";
import { noteKey, readNotes, updateNote, type Note, type NoteStorage, type Prompt } from "../data/notes";
import { Background } from "./Background";
import { Brand, CelestialFrame } from "./Celestial";
import { SoundControls, useRitualSound } from "./Sound";
import { PrimaryAction } from "./PrimaryAction";

interface NotebookState {
  notes: Map<string, Note>;
  open: (prompt: Prompt, fromList?: boolean) => void;
  unavailable: boolean;
}

const Context = createContext<NotebookState | null>(null);

export function useNotebook() {
  const notebook = useContext(Context);
  if (!notebook) throw new Error("Missing notebook");
  return notebook;
}

export function Notebook({ children, storage, demo = false }: {
  children: ReactNode; storage: () => NoteStorage; demo?: boolean;
}) {
  const [saved, setSaved] = useState(() => {
    try { return readNotes(storage()); }
    catch { return null; }
  });
  const [active, setActive] = useState<{ prompt: Prompt; fromList: boolean } | null>(null);
  const notes = saved ?? new Map<string, Note>();
  const current = active && notes.get(noteKey(active.prompt));
  const open = (prompt: Prompt, fromList = false) => setActive({ prompt, fromList });

  return (
    <Context.Provider value={{ notes, open, unavailable: !saved }}>
      {children}
      {active && <NotePage {...active} demo={demo} initial={current?.text} close={() => setActive(null)}
        commit={text => setSaved(updateNote(storage(), active.prompt, current?.text, text))} />}
    </Context.Provider>
  );
}

export function NoteAction({ entry }: { entry: Prompt }) {
  const { notes, open } = useNotebook();
  return (
    <button className="text-action note-link" aria-haspopup="dialog" onClick={() => open(entry)}>
      <Feather size={19} strokeWidth={1.5} aria-hidden="true" />
      {notes.has(noteKey(entry)) ? "Read my note" : "Write a note"}
    </button>
  );
}

interface NotePageProps {
  prompt: Prompt;
  initial?: string;
  demo: boolean;
  fromList: boolean;
  close: () => void;
  commit: (text: string | null) => void;
}

function NotePage({ prompt, initial, demo, fromList, close, commit }: NotePageProps) {
  const sound = useRitualSound();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const edit = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const [text, setText] = useState(initial ?? "");
  const [editing, setEditing] = useState(!initial);
  const [confirm, setConfirm] = useState<"delete" | "discard" | null>(null);
  const [message, setMessage] = useState("");
  const card = findCard(prompt.cardId)!;
  const day = new Date(prompt.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const dirty = editing && text.trim() !== (initial ?? "");

  useEffect(() => {
    const page = dialog.current!;
    page.showModal();
    sound.writing(true);
    return () => {
      sound.writing(false);
      page.close();
    };
  }, [sound]);

  useEffect(() => {
    if (confirm) cancel.current?.focus();
    else if (!editing) edit.current?.focus({ preventScroll: true });
    else if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [editing, confirm]);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function back() {
    if (confirm) setConfirm(null);
    else if (dirty) setConfirm("discard");
    else close();
  }

  function save(value: string | null) {
    try {
      commit(value);
      if (value === null) return close();
      setText(value.trim());
      setEditing(false);
      setMessage(demo ? "Saved for this demo." : "Saved in this browser.");
    } catch {
      setConfirm(null);
      setMessage("Couldn’t save changes. Copy your note before reloading the page.");
    }
  }

  return (
    <dialog ref={dialog} className="note-page" aria-label="My note" onCancel={event => {
      event.preventDefault();
      back();
    }}>
      <Background id="notebook-stars" />
      <div className="shell">
        <header className="masthead">
          <Brand compact />
          <div className="masthead-tools">
            <SoundControls />
            <button type="button" className="text-action" onClick={back}>
              <ArrowLeft size={17} aria-hidden="true" /> Back to {fromList ? "notes" : "reading"}
            </button>
          </div>
        </header>
        <div className="note-sheet">
          <CelestialFrame>
            <img className="arcana" src={CARD_IMAGES[card.id]} alt="" />
          </CelestialFrame>
          <div className="note-copy">
            <p className="eyebrow">{card.name}<span aria-hidden="true">✦</span>{day}</p>
            <h1>{prompt.question}</h1>
            <div className="note-heading eyebrow">
              <Feather size={19} strokeWidth={1.5} aria-hidden="true" /> My note
            </div>
            {editing ? (
              <textarea ref={input} readOnly={!!confirm} aria-label="My note" aria-describedby="note-privacy" rows={4} value={text}
                placeholder="What comes to mind?" autoComplete="off" spellCheck={false}
                onChange={event => { setText(event.target.value); setMessage(""); }}
                onKeyDown={event => {
                  if (!confirm && dirty && text.trim() && (event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault();
                    save(text);
                  }
                }} />
            ) : <p className="note-text">{initial}</p>}
            <p className="note-privacy" id="note-privacy">
              {demo ? "Demo notes disappear when you reload." : "Stored in this browser only. Never sent to AI."}
            </p>
            <p role="status" className="note-message">{message}</p>
            {confirm ? (
              <div className="note-actions">
                <p role="alert">{confirm === "delete" ? "Delete this note permanently?" : "Discard your changes?"}</p>
                <button className="text-action" ref={cancel} onClick={() => setConfirm(null)}>
                  {editing ? "Keep writing" : "Keep note"}
                </button>
                <button className="text-action remove-note" onClick={() => confirm === "delete" ? save(null) : close()}>
                  {confirm === "delete" ? "Delete note" : "Discard"}
                </button>
              </div>
            ) : editing ? (
              <div className="note-actions">
                <PrimaryAction disabled={!dirty || !text.trim()} onClick={() => save(text)}>Save note</PrimaryAction>
                <button className="text-action" onClick={back}>Cancel</button>
              </div>
            ) : (
              <div className="note-actions">
                <button ref={edit} className="text-action" onClick={() => { setEditing(true); setMessage(""); }}>
                  <Pencil size={16} aria-hidden="true" /> Edit note
                </button>
                <button className="text-action" onClick={() => setConfirm("delete")}>
                  <Trash2 size={16} aria-hidden="true" /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
