import { useState, useCallback, useEffect, useRef } from "react";
import { Background } from "./components/Background";
import { ZodiacIcon } from "./components/ZodiacIcon";
import { HistoryOverlay } from "./components/HistoryOverlay";
import { SplashScreen } from "./components/screens/SplashScreen";
import { IntroScreen } from "./components/screens/IntroScreen";
import { BirthDateScreen } from "./components/screens/BirthDateScreen";
import { ZodiacRevealScreen } from "./components/screens/ZodiacRevealScreen";
import { TransitionDeckScreen } from "./components/screens/TransitionDeckScreen";
import { DeckScreen } from "./components/screens/DeckScreen";
import { CardReflectionScreen } from "./components/screens/CardReflectionScreen";
import { MAJOR_ARCANA, type TarotCard } from "./data/cards";
import { useDailyReading, useLocalDay } from "./hooks/useDailyReading";
import { useSparkleTrail } from "./hooks/useSparkleTrail";

type Screen =
  | "splash"
  | "intro"
  | "birthdate"
  | "zodiac-reveal"
  | "transition-deck"
  | "deck"
  | "card-reflection";

export default function App() {
  const day = useLocalDay();
  useSparkleTrail();
  return (
    <div className="relative w-full" style={{ minHeight: "100vh", fontFamily: "'Raleway', sans-serif" }}>
      <Background />
      <DailyApp key={day} date={day} />
    </div>
  );
}

function DailyApp({ date }: { date: string }) {
  const { sign, today, history, saved, draw, selectSign, retry } = useDailyReading(date);
  const [screen, setScreen] = useState<Screen>(today ? "card-reflection" : "splash");
  const [returnScreen, setReturnScreen] = useState<Screen | null>(null);
  const [skipReveal, setSkipReveal] = useState(!!today);
  const [showHistory, setShowHistory] = useState(false);
  const [visible, setVisible] = useState(true);
  const transition = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (transition.current) clearTimeout(transition.current);
  }, []);

  const navigateTo = useCallback((next: Screen) => {
    if (transition.current) return;
    setVisible(false);
    transition.current = setTimeout(() => {
      transition.current = null;
      setScreen(next);
      setVisible(true);
    }, 1200);
  }, []);

  const handleSplashComplete = useCallback(() => navigateTo("intro"), [navigateTo]);
  const handleIntroComplete = useCallback(() => navigateTo(sign ? "deck" : "birthdate"), [navigateTo, sign]);
  const handleZodiacRevealComplete = useCallback(() => navigateTo("transition-deck"), [navigateTo]);
  const handleTransitionDeckComplete = useCallback(() => navigateTo("deck"), [navigateTo]);

  const handleBirthDateComplete = useCallback((next: string) => {
    if (transition.current) return;
    setReturnScreen(null);
    if (next === sign && today) {
      setSkipReveal(true);
      navigateTo("card-reflection");
      return;
    }
    selectSign(next);
    navigateTo("zodiac-reveal");
  }, [sign, today, selectSign, navigateTo]);

  function handleCardPicked(card: TarotCard) {
    if (transition.current) return;
    draw(card);
    setSkipReveal(false);
    navigateTo("card-reflection");
  }

  function handleChangeSign() {
    if (transition.current) return;
    setReturnScreen(screen);
    navigateTo("birthdate");
  }

  function handleCancelChangeSign() {
    if (!returnScreen || transition.current) return;
    if (returnScreen === "card-reflection") setSkipReveal(true);
    navigateTo(returnScreen);
    setReturnScreen(null);
  }

  const isReflection = screen === "card-reflection";
  const showZodiacIcon = screen === "transition-deck" || screen === "deck" || isReflection;
  const showArchiveIcon = history.length > 0 && showZodiacIcon;

  function renderScreen() {
    switch (screen) {
      case "splash":
        return <SplashScreen onComplete={handleSplashComplete} />;
      case "intro":
        return <IntroScreen onComplete={handleIntroComplete} isReturning={!!sign} sign={sign} />;
      case "birthdate":
        return <BirthDateScreen onComplete={handleBirthDateComplete} />;
      case "zodiac-reveal":
        return sign && <ZodiacRevealScreen sign={sign} onComplete={handleZodiacRevealComplete} />;
      case "transition-deck":
        return <TransitionDeckScreen onComplete={handleTransitionDeckComplete} />;
      case "deck":
        return <DeckScreen onCardPicked={handleCardPicked} availableCards={MAJOR_ARCANA} />;
      case "card-reflection":
        return today && (
          <CardReflectionScreen reading={today} isReturnVisit={skipReveal} onRetry={retry} />
        );
    }
  }

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between"
        style={{ padding: "16px 24px", pointerEvents: "none" }}
      >
        <div style={{ pointerEvents: "auto" }}>
          {returnScreen && screen === "birthdate" ? (
            <button
              onClick={handleCancelChangeSign}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#C9933A",
                fontSize: "28px",
                lineHeight: 1,
                padding: "4px",
                opacity: 0.85,
                transition: "opacity 150ms",
              }}
              title="Cancel"
              aria-label="Cancel sign change"
            >
              ✕
            </button>
          ) : (
            sign && (
              <ZodiacIcon
                sign={sign}
                visible={showZodiacIcon && visible}
                onClick={handleChangeSign}
              />
            )
          )}
        </div>

        <div style={{ pointerEvents: "auto" }}>
          <button
            onClick={() => setShowHistory(true)}
            disabled={!showArchiveIcon || !visible}
            aria-hidden={!showArchiveIcon}
            className="screen-fade"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              opacity: showArchiveIcon ? 1 : 0,
              pointerEvents: showArchiveIcon ? "auto" : "none",
              transition: "opacity 600ms ease-in-out",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Open reading archive"
            title="Past readings"
          >
            <span
              style={{
                fontSize: "28px",
                color: "#C9933A",
                lineHeight: 1,
                fontFamily: "serif",
                display: "block",
              }}
            >
              ✦
            </span>
          </button>
        </div>
      </div>

      {showHistory && <HistoryOverlay entries={history} onClose={() => setShowHistory(false)} />}

      <div
        className={`relative z-10 w-full screen-fade ${
          isReflection
            ? "flex flex-col items-center"
            : "min-h-screen flex items-center justify-center"
        }`}
        style={{ opacity: visible ? 1 : 0, minHeight: "100vh", pointerEvents: visible ? "auto" : "none" }}
      >
        {renderScreen()}
        {!saved && today && (
          <p role="status" className="text-center px-6 pb-6 text-sm text-amber-200">
            Storage is unavailable. This reading may disappear when you leave.
          </p>
        )}
      </div>
    </>
  );
}
