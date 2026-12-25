import { findCard } from "./cards";

export type StoryTheme = "Midnight" | "Dawn";

export interface StoryOptions {
  cardId: number;
  date: string;
  theme: StoryTheme;
  showDate: boolean;
  showVerse: boolean;
}

// Authored for the illustrations. The line break is part of the composition.
const verses: Record<number, [string, string]> = {
  0: ["I’m curious where", "this first step will take me."],
  1: ["What I need to begin", "is already on the table."],
  2: ["In the pause before I ask,", "I hear my own answer."],
  3: ["I’m making time to tend", "the things I want to grow."],
  4: ["Tonight I’ll leave the work", "on the other side of the door."],
  5: ["I carry a little of everyone", "who taught me how."],
  6: ["I want my yes to sound", "like my own voice."],
  7: ["Of all the roads ahead,", "I only need to choose one."],
  8: ["I can hold my ground", "and keep my voice soft."],
  9: ["My lantern lights just enough", "of the path for one more step."],
  10: ["As the wheel turns,", "I keep one small ritual."],
  11: ["I’ll listen for the part", "of the story I haven’t heard."],
  12: ["I’ll leave the question open", "a little longer."],
  13: ["I can say goodbye", "and still be grateful."],
  14: ["A little less hurry,", "a little more room to breathe."],
  15: ["Between the urge and the habit,", "there’s a moment to choose."],
  16: ["I’m finding the ground", "beneath my feet again."],
  17: ["I’m finding my way back", "to something I love."],
  18: ["I’ll give my eyes time", "to get used to the dark."],
  19: ["I’m letting a good moment", "last a little longer."],
  20: ["I’m learning to be kind", "to the person I was then."],
  21: ["I remember when this", "was only a first step."],
};

export function storyContent({ cardId, date, theme, showDate, showVerse }: StoryOptions) {
  const card = findCard(cardId);
  if (!card) throw new Error("Unknown card");
  const day = new Date(date);
  const stamp = showDate ? day.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
  const slug = card.name.toLowerCase().replaceAll(" ", "-");
  const suffix = showDate ? "-" + stamp.toLowerCase().replace(" ", "-") + "-" + day.getFullYear() : "";
  return {
    title: card.name,
    stamp,
    verse: showVerse ? verses[cardId] : null,
    filename: "lumen-arcana-" + slug + suffix + "-" + theme.toLowerCase() + ".jpg",
  };
}
