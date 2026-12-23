import { ArrowRight } from "lucide-react";
import back from "../../../assets/card-back.jpg";
import { MAJOR_ARCANA, type TarotCard } from "../../data/cards";
import { CelestialFrame, DateLabel } from "../Celestial";

interface DeckScreenProps {
  date: string;
  sign: string;
  onCardPicked: (card: TarotCard) => void;
}

export function DeckScreen({ date, sign, onCardPicked }: DeckScreenProps) {
  function pick() {
    onCardPicked(MAJOR_ARCANA[Math.floor(Math.random() * MAJOR_ARCANA.length)]);
  }

  return (
    <div className="spread deck">
      <CelestialFrame>
        <button className="fan shuffle" aria-label="Draw from the deck" onClick={pick}>
          <img className="arcana left-card" src={back} alt="" draggable="false" />
          <img className="arcana right-card" src={back} alt="" draggable="false" />
          <img className="arcana" src={back} alt="" draggable="false" />
        </button>
      </CelestialFrame>
      <div className="copy">
        <DateLabel date={date} sign={sign} />
        <h1>Your card<br />awaits</h1>
        <p className="intro">Take a breath. Bring a question to mind, or simply see what comes up.</p>
        <button className="primary" onClick={pick}>Draw your card <ArrowRight size={19} /></button>
      </div>
    </div>
  );
}
