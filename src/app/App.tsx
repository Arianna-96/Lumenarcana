import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SoundControls, SoundProvider } from "./components/Sound";
import { Notebook } from "./components/Notebook";
import { Background } from "./components/Background";
import { Brand, MoonPhases } from "./components/Celestial";
import { Archive } from "./components/Archive";
import { useBookmarks } from "./hooks/useBookmarks";
import { WelcomeScreen, RitualGuide } from "./components/screens/WelcomeScreen";
import { BirthDateScreen } from "./components/screens/BirthDateScreen";
import { DeckScreen } from "./components/screens/DeckScreen";
import { CardReflectionScreen } from "./components/screens/CardReflectionScreen";
import { ZODIAC_IMAGES } from "./data/zodiacImages";
import { useDailyReading, useLocalDay } from "./hooks/useDailyReading";

const pages = ["Today", "Readings", "Collection"] as const;
type Page = typeof pages[number];

function getStorage() {
  return window.localStorage;
}

export default function App() {
  const day = useLocalDay();
  return (
    <>
      <Background />
      <SoundProvider storage={getStorage}>
        <Notebook storage={getStorage}><DailyApp key={day} date={day} /></Notebook>
      </SoundProvider>
    </>
  );
}

function DailyApp({ date }: { date: string }) {
  const { sign, today, history, saved, draw, selectSign, retry } = useDailyReading(date);
  const bookmarks = useBookmarks();
  const [page, setPage] = useState<Page>("Today");
  const [editing, setEditing] = useState(false);
  const [reveal, setReveal] = useState<{ phase: "gather" | "turn"; origin: DOMRect } | null>(null);
  const main = useRef<HTMLElement>(null);
  function currentScreen() {
    if (editing) return "birthday";
    if (!sign) return "welcome";
    if (page !== "Today") return page;
    return today && reveal?.phase !== "gather" ? "reading" : "deck";
  }
  const screen = currentScreen();

  // The chosen card is saved immediately, even if the user leaves during the animation.
  useEffect(() => {
    if (reveal?.phase !== "gather") return;
    const timer = window.setTimeout(() => setReveal({ ...reveal, phase: "turn" }), 360);
    return () => window.clearTimeout(timer);
  }, [reveal]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (screen !== "birthday") main.current?.focus({ preventScroll: true });
  }, [screen]);

  function navigate(next: Page) {
    setReveal(null);
    setPage(next);
  }

  function content() {
    switch (screen) {
      case "birthday":
        return <BirthDateScreen onComplete={(next) => {
          selectSign(next);
          setEditing(false);
          navigate("Today");
        }} />;
      case "welcome":
        return <WelcomeScreen date={date} onBegin={() => setEditing(true)} />;
      case "Readings":
      case "Collection":
        return <Archive page={screen} entries={history} bookmarks={bookmarks} onToday={() => navigate("Today")}
          pendingDate={today?.status === "pending" ? date : undefined} />;
      case "reading":
        return today && <CardReflectionScreen reading={today} origin={reveal?.origin} onRetry={retry} />;
      case "deck":
        return sign && (
          <DeckScreen sign={sign} date={date} leaving={reveal?.phase === "gather"}
            onCardPicked={(card, origin) => {
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                setReveal({ phase: "gather", origin });
              }
              draw(card);
            }} />
        );
    }
  }

  return (
    <div className="shell">
      <header className="masthead">
        <Brand compact={!!sign && !editing} />
        <div className="masthead-tools">
          {editing ? (
            <button className="text-action" onClick={() => setEditing(false)}>
              <ArrowLeft size={17} /> {sign ? "Cancel" : "Back"}
            </button>
          ) : sign ? (
            <nav aria-label="Main">
              {pages.map(item => (
                <button key={item} aria-current={page === item ? "page" : undefined}
                  onClick={() => navigate(item)}>{item}</button>
              ))}
            </nav>
          ) : <RitualGuide />}
          <SoundControls />
          {sign && !editing && (
            <button className="sign-button" aria-label={`Change sign (currently ${sign})`}
              title={`${sign} · Change sign`} onClick={() => { setReveal(null); setEditing(true); }}>
              <img src={ZODIAC_IMAGES[sign]} alt="" />
            </button>
          )}
        </div>
      </header>
      <main key={screen} ref={main} tabIndex={-1}>
        {content()}
        {!saved && today && (
          <p role="status" className="warning">Storage is unavailable. This reading may disappear when you leave.</p>
        )}
      </main>
      <MoonPhases />
    </div>
  );
}
