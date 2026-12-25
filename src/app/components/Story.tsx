import { useEffect, useState } from "react";
import { Download, LockKeyhole, Maximize2, MoonStar, Share, Sun } from "lucide-react";
import { canShareStory, shareStory } from "../services/storyShare";
import { storyContent, type StoryOptions, type StoryTheme } from "../data/story";
import { renderStory } from "../services/storyImage";
import { Modal } from "./Modal";

type CardDay = Pick<StoryOptions, "cardId" | "date">;
type Preview = { file: File; url: string; shareable: boolean; options: StoryOptions };

export function ShareCard({ cardId, date }: CardDay) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="text-action story-trigger" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Share size={17} strokeWidth={1.7} aria-hidden="true" /> Share card
      </button>
      {open && <StoryDialog cardId={cardId} date={date} onClose={() => setOpen(false)} />}
    </>
  );
}

export function StoryDialog({ cardId, date, onClose }: CardDay & { onClose: () => void }) {
  const [options, setOptions] = useState<StoryOptions>({ cardId, date, theme: "Midnight", showDate: true, showVerse: true });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [hint, setHint] = useState("");
  const copy = storyContent(options);
  const description = [copy.title, copy.stamp, copy.verse?.join(" ")].filter(Boolean).join(" · ");
  const ready = preview?.options === options;

  function update(patch: Partial<Omit<StoryOptions, keyof CardDay>>) {
    setOptions({ ...options, ...patch });
    setError(false);
    setHint("");
  }

  useEffect(() => {
    let active = true;
    renderStory(options).then(file => {
      if (!active) return;
      setPreview({ file, url: URL.createObjectURL(file), shareable: canShareStory(file, navigator), options });
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [options]);

  // Keep the previous image visible during a change, but never offer it for sharing.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview.url);
  }, [preview]);

  async function share() {
    if (!ready || sharing) return;
    setSharing(true);
    setHint("");
    const result = await shareStory(preview.file, navigator);
    if (result === "unavailable") setHint("Sharing is unavailable. Download the image and add it to your Story.");
    setSharing(false);
  }

  function themeChoice(theme: StoryTheme) {
    const Icon = theme === "Midnight" ? MoonStar : Sun;
    return (
      <label data-theme={theme}>
        <input type="radio" name="theme" checked={options.theme === theme} onChange={() => update({ theme })} />
        <Icon size={20} strokeWidth={1.5} aria-hidden="true" />{theme}
      </label>
    );
  }

  const downloadHint = "Download the image, then add it to your Instagram Story.";
  return (
    <Modal title={expanded ? "Story preview" : "Share your card"} onClose={expanded ? () => setExpanded(false) : onClose}>
      <div className="story" data-expanded={expanded}>
        <div className="story-heading">
          <p className="eyebrow">Instagram Stories</p>
          <h2>Share your card</h2>
        </div>
        <div className="story-preview" aria-busy={!error && !ready}>
          {preview && !error ? (
            <>
              <img src={preview.url} alt={ready ? description : ""} />
              <button className="story-zoom" type="button" disabled={!ready} onClick={() => setExpanded(!expanded)}
                aria-label={expanded ? "Return to editor" : "View full-size story"} aria-expanded={expanded}>
                <Maximize2 size={16} aria-hidden="true" />
              </button>
            </>
          ) : error ? (
            <div role="alert">Couldn’t prepare your image.
              <button type="button" className="text-action" onClick={() => update({})}>Try again</button>
            </div>
          ) : <span aria-label="Preparing image" role="status">✦</span>}
        </div>
        <fieldset className="story-settings" disabled={sharing}>
          <legend className="sr-only">Story style</legend>
          <div className="story-themes">{themeChoice("Midnight")}{themeChoice("Dawn")}</div>
          <label className="story-option">Show date
            <input type="checkbox" role="switch" checked={options.showDate}
              onChange={event => update({ showDate: event.target.checked })} />
          </label>
          <label className="story-option">Include a verse
            <input type="checkbox" role="switch" checked={options.showVerse}
              onChange={event => update({ showVerse: event.target.checked })} />
          </label>
        </fieldset>
        <p className="story-private"><LockKeyhole size={15} aria-hidden="true" />Your reading and notes stay private.</p>
        <div className="story-actions">
          {ready && preview.shareable && (
            <button type="button" className="primary" onClick={share} disabled={sharing}>
              Share image <Share size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
          {ready ? (
            <a className={preview.shareable ? "text-action" : "primary"} href={preview.url} download={preview.file.name}
              onClick={() => setHint("After saving, choose the image from your photos or files in Instagram.")}>
              Download image <Download size={18} strokeWidth={1.8} aria-hidden="true" />
            </a>
          ) : <button className="primary" type="button" disabled>{error ? "Image unavailable" : "Preparing image…"}</button>}
          <p role="status">{hint || (ready && !preview.shareable ? downloadHint : "")}</p>
        </div>
      </div>
    </Modal>
  );
}
