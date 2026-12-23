import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CARD_IMAGES } from "../../data/cardImages";
import { CelestialFrame, DateLabel } from "../Celestial";
import { Modal } from "../Modal";

export function WelcomeScreen({ date, onBegin }: { date: string; onBegin: () => void }) {
  return (
    <div className="spread welcome">
      <CelestialFrame>
        <div className="fan" aria-hidden="true">
          <img className="arcana left-card" src={CARD_IMAGES[18]} alt="" />
          <img className="arcana right-card" src={CARD_IMAGES[19]} alt="" />
          <img className="arcana" src={CARD_IMAGES[17]} alt="" />
        </div>
      </CelestialFrame>
      <div className="copy">
        <DateLabel date={date} />
        <h1>Your daily<br />tarot reading</h1>
        <p className="intro">A quiet ritual for those who want to look inward.</p>
        <button className="primary" onClick={onBegin}>
          Begin your reading <ArrowRight size={19} />
        </button>
      </div>
    </div>
  );
}

export function RitualGuide() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="text-action" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        How it works
      </button>
      {open && (
        <Modal title="How it works" onClose={() => setOpen(false)}>
          <div className="guide">
            <h2>How it works</h2>
            <p>Enter your birth day and month to find your zodiac sign. Only the sign is saved.</p>
            <p>Draw one of the 22 Major Arcana. AI pairs the card’s meaning with your daily horoscope to offer a reflection and a question.</p>
            <p>Each morning brings a new draw. Your past readings and collection stay in this browser.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
