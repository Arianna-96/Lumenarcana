# ✦ Lumen Arcana

> A quiet ritual for those who want to look inward.

Draw a Major Arcana card each day. Read a personal reflection, revisit past readings and discover all 22 illustrations.

**Live** · [lumenarcana.vercel.app](https://lumenarcana.vercel.app)

## Development

Use Node.js 24 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Vite serves the React client. The card-only experience works without a key. For personalized readings, run `vercel dev` with `GROQ_API_KEY` available to the server. Keep local secrets in an untracked `.env.local` file. Never expose the key through a `VITE_` variable.

Run `pnpm check` for the TypeScript checks, regression tests and production build. Tests use mock responses and require no credentials.

## Daily readings

- A new draw starts with a stacked deck. The first shuffle deals five face-down cards. Tap the deck or button once, or hold the button with a pointer, Space or Enter to keep shuffling until release. Shuffle again as often as you like before revealing a card. Each pass uses Fisher–Yates on a copy of the 22 Major Arcana.
- Tap a card or slide across the fan to select one. Use the arrow keys to move, Enter or Space to select, and Escape to clear. Only “Reveal your card” commits the chosen position and requests a reflection. The animation can be interrupted without losing the draw.
- The browser calculates the zodiac sign from day and month. It saves the sign, the daily draw and history in local storage. Birth dates are neither stored nor sent to the server.
- Card IDs 0–21 identify the illustrations, locally written readings and prompts. Keep these IDs stable so older archives remain readable.
- After a draw, the client sends only `sign` and `cardId` to `POST /api/reflection`. The Vercel function fetches the daily horoscope and requests a reflection and question from Groq. It checks the response before returning it.
- “Today’s reading” presents the daily reflection and question. “Card meaning” reads from the local illustration notes in `src/app/data/cardGuide.ts`, keyed by card ID. Switching views does not draw again, make another request, or change the saved text.
- A saved reading opens without waiting for the network. A new draw falls back to the card's local text if the services are unavailable. Retrying personalization keeps the same card.
- A new local day allows another draw. Changing to a different sign allows a replacement draw, which replaces only that day's archive entry.

## Stories

- Choose “Share card” on today's reading. Midnight and Dawn use the original illustration with an optional date and an optional two-line verse written for that card. Tap the preview to see it full size. Escape returns to the editor, then to the reading.
- The browser renders a 1080 × 1920 JPEG locally. The preview, download and system share sheet use the same file. Only devices supporting file sharing show “Share image”. Download is always available once the image is ready. The user chooses where to send it and whether to post it.
- The renderer receives only the card ID, draw date and display choices. It never uses the sign, personal reflection, question or notes. Turning off the date also removes it from the filename. No new API request or storage key is needed.
- Check both themes with The High Priestess, switch the options rapidly, then confirm the downloaded image matches the preview. On a phone, cancel the system share sheet and confirm the same image is still available to download.

## Sound and motion

- Sound starts off. Only an explicit tap on the speaker or “Enable sound” starts Web Audio and loads the original 466 KiB sound file. The two levels persist in `lumen_sound_levels` on this browser. The on/off state resets on reload. Muting either channel leaves the other available.
- The 28-second night ambience plays at 75% speed for a softer 37⅓-second loop. Its upper frequencies are rolled off above 205 Hz. The separate card effects keep their original timing, pitch and level. The opening and closing handles soften the join after MP3 decoding. The remaining audio contains the shuffle, deal, lift and glass chime. All three original sources were created with Sound for Lumen Arcana, then trimmed, mixed and encoded together. See `src/app/services/sound.ts` for cue offsets.
- Each shuffle pass plays one rustle. Sliding across cards limits repeat sounds. Only revealing a new card plays the chime. Opening the notebook halves the ambience, and leaving the tab pauses playback. The ritual and notes remain usable if audio is unavailable.
- Check keyboard navigation, a sustained shuffle, a second shuffle and a reduced-motion draw. With reduced motion the cards appear immediately and the chime follows the reveal directly.

## Readings and collection

- Search by card, date, reflection or question. Month and bookmark filters work together. Bookmarks use a separate `tarot_bookmarks` key in this browser, identified by date and card ID. If storage is blocked, bookmarks last for the current visit.
- “Calendar” in Readings opens the selected month or the latest month with readings. Weeks start on Monday. Only days with readings are selectable. The date links and gold stars show other appearances of the selected card in that month. Use Left and Right to move through readings, or Home and End for the first and last. Opening and closing a reading keeps the selected day. Returning to the list restores its search and filters.
- The calendar uses the local archive, including the original question for each date. It does not read note text, request AI summaries or store additional personal data. A pending reading shows a progress message until its existing request finishes.
- The collection groups saved readings by card, with the most recent draw first. Choose deck order or draw frequency, open a discovered card and switch dates to revisit the original text. Opening the archive never requests another reflection.

## Personal notes

- Open “Write a note” from a daily or archived reading. “My notes” searches the saved answers and original questions, including earlier prompts replaced by a retry or a change of sign.
- Saving is explicit. Only the date, card ID, question and note text are written to `tarot_notes` in this browser. Anyone with access to the browser profile can read them. Clearing site data removes them. Notes are never included in the reflection request.
- To check the flow manually, save a note, reload, edit it via “My notes” and reopen it from the same date in Collection. Confirm that deleting a note keeps its reading and bookmark.

*Built with love as my first vibe-coded project. ✦*
