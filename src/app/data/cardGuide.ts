interface CardGuide {
  meaning: string;
  symbol: string;
  detail: string;
}

// These notes describe the illustrations in this deck. They stay separate
// from the daily horoscope, the saved reading and the text sent to the model.
export const CARD_GUIDE: Record<number, CardGuide> = {
  0: {
    meaning: "The Fool stands at the beginning of a journey. Curiosity makes it possible to set out with very little certainty. The invitation is to take a first step while staying awake to what’s underfoot.",
    symbol: "The little dog",
    detail: "The traveller looks up. The dog stays close to the ground, right beside the edge.",
  },
  1: {
    meaning: "The Magician is about turning an idea into something tangible. The tools are already on the table. The work begins with choosing one and giving it your full attention.",
    symbol: "The pointing hands",
    detail: "One index finger points to the sky. The other points straight at the star on the table.",
  },
  2: {
    meaning: "The High Priestess speaks to the kind of knowledge that takes time to put into words. She asks for a pause long enough to hear a first impression before other voices crowd in.",
    symbol: "The two pillars",
    detail: "One pillar is dark and the other is pale. The figure between them reads an unfurled scroll.",
  },
  3: {
    meaning: "The Empress represents the patient care that helps a living thing flourish. Her abundance grows through ordinary acts of tending, and through the willingness to receive care in return.",
    symbol: "The garden",
    detail: "The flowers at her feet echo the shapes and colours in the glass behind her.",
  },
  4: {
    meaning: "The Emperor represents the shelter that a clear boundary can offer. His authority carries a responsibility to protect the people who depend on him. At its best, that structure gives everyone room to move.",
    symbol: "The lion heads",
    detail: "A lion’s head guards each armrest. Look for the smaller one in the gold at his chest.",
  },
  5: {
    meaning: "The Hierophant explores what we learn from belonging to a tradition. A lesson can travel through generations in a gesture or a familiar phrase. This card asks which teachings you want to pass on.",
    symbol: "The raised hand",
    detail: "One hand holds a staff. The other is lifted in a gesture you could repeat yourself.",
  },
  6: {
    meaning: "The Lovers bring a choice into focus. In a close relationship, the things we value become visible in what we agree to and where we draw a line. An honest answer makes a genuine meeting possible.",
    symbol: "The outstretched hands",
    detail: "Follow the streak of light between the hands up to the crescent moon.",
  },
  7: {
    meaning: "The Chariot is about directing your energy when two desires pull with equal force. Progress depends on giving both a direction you can sustain. Taking the reins begins with choosing where to go.",
    symbol: "The paired horses",
    detail: "The dark horse and the pale horse stand side by side, with the charioteer at their centre.",
  },
  8: {
    meaning: "Strength is the courage to stay gentle in the presence of a powerful feeling. It takes steady attention to sit with anger or fear long enough to choose a response.",
    symbol: "The lion",
    detail: "The rider’s hand rests in the lion’s mane. Look for the tiny infinity sign above her head.",
  },
  9: {
    meaning: "The Hermit seeks solitude to hear a quieter voice. A little distance from other people’s expectations can bring a difficult decision into focus. The light he carries is enough for the next step.",
    symbol: "The lantern",
    detail: "The lantern hangs just ahead of the Hermit. Beyond its glow, the mountains are still far away.",
  },
  10: {
    meaning: "The Wheel of Fortune marks a turn in circumstances. It can be a relief to remember that even a long season eventually changes. The question is where to put your attention as the wheel turns.",
    symbol: "The hub",
    detail: "Trace a spoke from the flowered rim back to the still point at the centre.",
  },
  11: {
    meaning: "Justice asks for a fair account of what happened, including the part you played. Weighing the evidence takes patience. Once the picture is clear, the next task is to act on what you know.",
    symbol: "The scales",
    detail: "The scales hang from one hand. In the other, a sword draws a single straight line.",
  },
  12: {
    meaning: "The Hanged Man makes a deliberate pause. When a familiar approach has taken you as far as it can, letting the situation rest may reveal a possibility you had overlooked.",
    symbol: "The upturned figure",
    detail: "Look at the face beneath the crossed legs. The expression is surprisingly calm for someone upside down.",
  },
  13: {
    meaning: "Death speaks of an ending and the change that follows it. A role or a familiar way of living may have run its course. Grief and relief can arrive together when it’s time to let go.",
    symbol: "The crescent blade",
    detail: "Look closely at the scythe. A tiny skull sits where the curved blade meets the handle.",
  },
  14: {
    meaning: "Temperance is the art of finding a workable proportion. Two things that seem difficult to reconcile can coexist when the balance between them changes a little at a time.",
    symbol: "The two vessels",
    detail: "One cup sits higher than the other. Follow the small stream that joins them.",
  },
  15: {
    meaning: "The Devil asks where a pleasure or a familiar habit has begun to narrow your choices. Naming what still draws you back can help you decide how much room you want to give it.",
    symbol: "The torch",
    detail: "The figure holds a torch beside a dark crescent. Notice which part of the picture draws your eye first.",
  },
  16: {
    meaning: "The Tower marks the moment an assumption gives way. When an old explanation falls apart, it can take a while to understand what happened. Start with the parts of the picture you can still trust.",
    symbol: "The lightning",
    detail: "The flash strikes the top of the tower. Far below it, the rock beneath the walls remains.",
  },
  17: {
    meaning: "The Star is a card of renewal after a difficult stretch. Hope returns quietly, often through the first small thing you feel able to enjoy again. It’s a gentle invitation to replenish what you’ve been giving away.",
    symbol: "The two streams",
    detail: "One stream falls into rippling water. Follow the other as it breaks into tiny points of colour.",
  },
  18: {
    meaning: "The Moon brings uncertainty into view. In half-light, imagination fills the gaps in what we know. A feeling deserves attention even while the story around it is still taking shape.",
    symbol: "The winding path",
    detail: "Follow the pale path between the two animals. It disappears into the distance before you can see where it ends.",
  },
  19: {
    meaning: "The Sun speaks of the relief of being seen clearly. A moment of uncomplicated joy can tell you something important about where you feel most at home. Give yourself time to enjoy it.",
    symbol: "The sunflowers",
    detail: "The flowers around the border repeat the shape of the large sun above the rider.",
  },
  20: {
    meaning: "Judgement is a call to take stock of what you have learned. An old decision may look different from where you stand now. Acknowledging that change can open the way to a fresh response.",
    symbol: "The trumpet",
    detail: "Look from the angel’s trumpet to the raised arms below. The gesture of answering is already under way.",
  },
  21: {
    meaning: "The World marks the completion of a long cycle. Pieces of experience that once seemed unrelated now belong to the same story. It’s a moment to recognise how far you’ve come.",
    symbol: "The circle",
    detail: "Trace the circle behind the dancer. The ring is complete, yet the figure inside it is still moving.",
  },
};
