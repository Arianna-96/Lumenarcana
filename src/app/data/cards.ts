export interface TarotCard {
  id: number;
  number: string;
  name: string;
  reflection: string;
  question: string;
}

// Stable IDs also identify the illustrations and readings saved by earlier versions.
// Each text doubles as the card's meaning for Groq and a self-contained offline reading.
export const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 0, number: "0", name: "The Fool",
    reflection: "A beginning can be small enough to try before you feel ready. Give yourself permission to be a beginner for ten minutes today.",
    question: "Where could you take a first step without promising yourself a second one?",
  },
  {
    id: 1, number: "I", name: "The Magician",
    reflection: "The Magician lays out the tools already within reach. Pick one skill you trust and put it to work on a small piece of an unfinished idea.",
    question: "Which part of your idea could you make with what you have on hand?",
  },
  {
    id: 2, number: "II", name: "The High Priestess",
    reflection: "Some answers are easier to hear in the pause before you ask for advice. Write down your first impression and give it a little room.",
    question: "When did you last sense something before you could put it into words?",
  },
  {
    id: 3, number: "III", name: "The Empress",
    reflection: "Growth takes ordinary care. A meal, a patch of sunlight or an hour with your hands in a project can nourish something you want to keep growing.",
    question: "Which part of your life could use a little more tending today?",
  },
  {
    id: 4, number: "IV", name: "The Emperor",
    reflection: "A clear boundary can make a day feel steadier. Decide in advance where your work ends and leave the rest of the evening open.",
    question: "Where would a simple rule save you from making the same decision again?",
  },
  {
    id: 5, number: "V", name: "The Hierophant",
    reflection: "A familiar ritual carries the memory of the people who taught it to you. Notice which part of that tradition still feels like your own.",
    question: "Whose advice have you kept, and how have you made it yours?",
  },
  {
    id: 6, number: "VI", name: "The Lovers",
    reflection: "A choice can bring your values into view. Before agreeing to something today, pause long enough to hear whether you mean your yes.",
    question: "Which conversation would feel different if you said exactly what matters to you?",
  },
  {
    id: 7, number: "VII", name: "The Chariot",
    reflection: "Two strong wishes can pull you in different directions. Choose one place to aim your effort this morning and decide when to check your course.",
    question: "Which distraction could you set aside until you finish one important thing?",
  },
  {
    id: 8, number: "VIII", name: "Strength",
    reflection: "Courage can sound like a quiet voice in a difficult conversation. Take a breath before answering and see how gently you can hold your ground.",
    question: "Where could you be both kind and firm today?",
  },
  {
    id: 9, number: "IX", name: "The Hermit",
    reflection: "The Hermit carries a lantern just bright enough to see the next step. Spend five quiet minutes with a decision before asking anyone else for an opinion.",
    question: "Which choice do you keep hoping someone will suggest?",
  },
  {
    id: 10, number: "X", name: "Wheel of Fortune",
    reflection: "A change of plans can reveal which parts of your routine help you feel steady. Keep one of those small habits close while the rest of the day unfolds.",
    question: "When plans change, which small decision is still yours to make?",
  },
  {
    id: 11, number: "XI", name: "Justice",
    reflection: "Fairness begins with a clear account of what happened. When you replay a disagreement, try describing the moment from each side.",
    question: "Which assumption would you like to check before you decide how to respond?",
  },
  {
    id: 12, number: "XII", name: "The Hanged Man",
    reflection: "A deliberate pause gives you a different angle on a familiar problem. Leave one question open while you take a walk or make a cup of tea.",
    question: "How does the problem look if you give yourself another day to decide?",
  },
  {
    id: 13, number: "XIII", name: "Death",
    reflection: "This card marks the end of a chapter. A small goodbye can help you honour what mattered and make space for the next part of your life.",
    question: "Which old commitment are you ready to lay down?",
  },
  {
    id: 14, number: "XIV", name: "Temperance",
    reflection: "Balance often comes from a small adjustment. Try shifting a little time from the busiest part of your day to something that restores you.",
    question: "Where would a gentler pace help you keep going?",
  },
  {
    id: 15, number: "XV", name: "The Devil",
    reflection: "A familiar habit can quietly start making choices for you. Notice the moment you reach for it and give yourself a breath to choose again.",
    question: "Which small comfort has been asking for more time than you want to give it?",
  },
  {
    id: 16, number: "XVI", name: "The Tower",
    reflection: "When an expectation falls apart, it can take a moment to find your footing. Name one thing you can still count on and start there.",
    question: "Who could help you take the next practical step after a change?",
  },
  {
    id: 17, number: "XVII", name: "The Star",
    reflection: "The Star pours water and flowers from two jars. Hope can return through a small pleasure you once loved. Make ten minutes for one today.",
    question: "Which forgotten pleasure would you bring back for those ten minutes?",
  },
  {
    id: 18, number: "XVIII", name: "The Moon",
    reflection: "In moonlight, even a familiar path can look strange. If a message leaves you uncertain, write down the words you read and the story you added.",
    question: "Which part of that story could you gently ask about?",
  },
  {
    id: 19, number: "XIX", name: "The Sun",
    reflection: "Joy is easy to hurry past on the way to the next task. Let a good moment last a little longer by sharing it with someone.",
    question: "Who would be glad to hear about a small win you had this week?",
  },
  {
    id: 20, number: "XX", name: "Judgement",
    reflection: "Looking back can show you how much your understanding has changed. Revisit an old decision with the kindness you would offer a friend.",
    question: "Knowing what you know now, which choice would you make differently?",
  },
  {
    id: 21, number: "XXI", name: "The World",
    reflection: "A finished chapter deserves a moment of recognition. Look back at the first uncertain step and notice what you can do with ease now.",
    question: "How would you like to mark the completion of something you worked hard for?",
  },
];

export function findCard(id: unknown) {
  return MAJOR_ARCANA.find((card) => card.id === id);
}
