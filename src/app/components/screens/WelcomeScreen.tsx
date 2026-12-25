import { useState } from "react";
import { CARD_IMAGES } from "../../data/cardImages";
import { CelestialFrame, DateLabel } from "../Celestial";
import { Modal } from "../Modal";
import { PrimaryAction } from "../PrimaryAction";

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
        <PrimaryAction showArrow onClick={onBegin}>Begin your reading</PrimaryAction>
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
            <p>Shuffle the 22 Major Arcana to deal five cards face down. Tap once for a quick shuffle, or press and hold until you’re ready to let go.</p>
            <p>Choose a card or shuffle again. You can change your choice until you reveal it.</p>
            <p>AI pairs the card’s meaning with your daily horoscope to offer a reflection and a question.</p>
            <p>Use the speaker to turn sound on. Adjust the night ambience and the sounds of the cards separately.</p>
            <p>Each morning brings a new draw. Your past readings and collection stay in this browser.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
