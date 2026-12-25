import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { CARD_IMAGES } from "../data/cardImages";
import type { TarotCard } from "../data/cards";

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, children, onClose }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // Close while the trigger is still attached so the browser can restore focus.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog-content">
        <button className="close" aria-label="Close" onClick={onClose}><X size={20} /></button>
        {children}
      </div>
    </dialog>
  );
}

export function CardModal({ card, onClose }: { card: TarotCard; onClose: () => void }) {
  return (
    <Modal title={card.name} onClose={onClose}>
      <img className="enlarged" src={CARD_IMAGES[card.id]} alt={card.name} />
    </Modal>
  );
}
