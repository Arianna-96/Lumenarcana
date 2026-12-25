import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, Layers, Moon, VolumeX, X } from "lucide-react";
import { defaults, readLevels, RitualSound, volumeKey, type Levels } from "../services/sound";
import audioUrl from "../../assets/audio/ritual.mp3";

type SoundState = "off" | "loading" | "on" | "error";
interface SoundSettings {
  player: RitualSound;
  state: SoundState;
  levels: Levels;
  toggle: () => void;
  adjust: (key: keyof Levels, value: number) => void;
}

const Sound = createContext<SoundSettings | null>(null);
function useSettings() {
  const value = useContext(Sound);
  if (!value) throw new Error("Missing sound provider");
  return value;
}

export function useRitualSound() {
  return useSettings().player;
}

export function SoundProvider({ storage, children }: { storage?: () => Storage; children: ReactNode }) {
  const [levels, setLevels] = useState(() => {
    try { return readLevels(storage?.().getItem(volumeKey) ?? null); }
    catch { return defaults; }
  });
  const [player] = useState(() => new RitualSound(audioUrl, levels));
  const [state, setState] = useState<SoundState>("off");
  const enabled = useRef(false);
  const request = useRef(0);

  function changeLevels(next: Levels) {
    player.setLevels(next);
    setLevels(next);
    try { storage?.().setItem(volumeKey, JSON.stringify(next)); }
    catch { /* The mix still works for this visit. */ }
  }

  function adjust(key: keyof Levels, value: number) {
    const next = { ...levels, [key]: value };
    changeLevels(next);
    if (!next.cards && !next.ambience && enabled.current) toggle();
  }

  function toggle() {
    enabled.current = !enabled.current;
    request.current++;
    if (enabled.current) {
      if (!levels.cards && !levels.ambience) changeLevels(defaults);
      setState("loading");
      void resume();
    } else {
      player.pause();
      setState("off");
    }
  }

  async function resume() {
    const token = request.current;
    try {
      await player.start();
      if (token === request.current) setState("on");
    } catch {
      if (token !== request.current) return;
      enabled.current = false;
      player.pause();
      setState("error");
    }
  }

  useEffect(() => {
    function pause() {
      request.current++;
      player.pause();
    }
    function sync() {
      if (!enabled.current) return;
      if (document.hidden) pause();
      else void resume();
    }
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", sync);
    return () => {
      request.current++;
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", sync);
      player.dispose();
    };
  }, [player]);

  return <Sound.Provider value={{ state, player, levels, toggle, adjust }}>{children}</Sound.Provider>;
}

export function SoundControls() {
  const { state, levels, toggle, adjust } = useSettings();
  const active = state === "on" || state === "loading";
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useId();

  function close() {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!expanded) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setExpanded(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [expanded]);

  return (
    <div className="sound-controls" data-state={state} ref={root} onKeyDown={event => {
      if (expanded && event.key === "Escape") { event.preventDefault(); close(); }
    }}>
      <button type="button" className="sound-toggle" onClick={toggle}
        aria-label={active ? "Turn sound off" : "Turn sound on"} title={active ? "Turn sound off" : "Turn sound on"}>
        {active ? (
          <span className="sound-wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        ) : <VolumeX size={20} strokeWidth={1.6} aria-hidden="true" />}
        <span className="sound-label">{state === "loading" ? "Loading…" : active ? "Sound on" : "Sound off"}</span>
      </button>
      <button type="button" className="sound-settings" ref={trigger} aria-label="Sound settings"
        aria-expanded={expanded} aria-controls={panel} onClick={() => setExpanded(!expanded)}>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {state === "error" && !expanded && <p className="sound-error" role="status">Sound unavailable. Use the speaker to retry.</p>}
      <section id={panel} className="sound-panel" hidden={!expanded} aria-label="Sound settings">
        <div className="sound-heading">
          <h2>Sound settings</h2>
          <button type="button" onClick={close} aria-label="Close sound settings"><X size={18} aria-hidden="true" /></button>
        </div>
        {(["ambience", "cards"] as const).map(key => (
          <label key={key} className="sound-level">
            {key === "ambience" ? <Moon size={16} aria-hidden="true" /> : <Layers size={16} aria-hidden="true" />}
            {key === "ambience" ? "Night ambience" : "Card sounds"}
            <span aria-hidden="true">{levels[key]}%</span>
            <input type="range" style={{ "--level": levels[key] + "%" } as CSSProperties} min={0} max={100} step={1} value={levels[key]}
              aria-valuetext={levels[key] + "%"} onChange={event => adjust(key, event.target.valueAsNumber)} />
          </label>
        ))}
        {!active && <button className="text-action" type="button" onClick={() => {
          trigger.current?.focus({ preventScroll: true });
          toggle();
        }}>
          {state === "error" ? "Try sound again" : "Enable sound"}
        </button>}
      </section>
    </div>
  );
}
