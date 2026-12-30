/**
 * Archetype quiz — ported verbatim from app/src/lib/quiz.ts (single source of
 * truth in the Expo app). Scoring runs server-side only; the client receives
 * question/option text without score weights (see GET /api/onboarding/quiz).
 */
/**
 * Behavioural risk quiz — ported from the web funnel (landing/quiz.html).
 * Five investor archetypes, scored by summing the weights on each chosen option;
 * the highest total is the user's primary archetype. The result + answers are
 * sent to the console so the adviser can build the financial snapshot.
 */


export type ArchetypeId = "P" | "A" | "G" | "Ac" | "F";

export interface Archetype {
  id: ArchetypeId;
  name: string;
  tagline: string;
  traits: string[];
  strength: string;
}

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  P: {
    id: "P",
    name: "The Preserver",
    tagline: "Security before everything else",
    traits: ["Thoughtful", "Cautious", "Prepared"],
    strength:
      "You avoid impulsive decisions and instinctively protect what you have. That is a genuine edge — most wealth is lost through bad decisions under pressure, not a lack of opportunities.",
  },
  A: {
    id: "A",
    name: "The Accumulator",
    tagline: "Steady, patient, unstoppable",
    traits: ["Disciplined", "Long-term thinker", "Consistent"],
    strength:
      "You do not panic when markets fall. You stay the course when everyone else loses their head. That emotional stability is the most powerful wealth-building tool there is.",
  },
  G: {
    id: "G",
    name: "The Guardian",
    tagline: "Wealth as protection for those I love",
    traits: ["Family-first", "Protective", "Responsible"],
    strength:
      "You are motivated by something deeper than returns — the security of the people who depend on you. That is the most sustainable driver of disciplined wealth building.",
  },
  Ac: {
    id: "Ac",
    name: "The Achiever",
    tagline: "Goal-driven and momentum-focused",
    traits: ["Ambitious", "Purposeful", "Results-oriented"],
    strength:
      "You set goals and pursue them. You understand that doing nothing is sometimes its own kind of failure. That drive, channelled well, is exactly what long-term wealth building requires.",
  },
  F: {
    id: "F",
    name: "The Follower",
    tagline: "Community-driven and open to guidance",
    traits: ["Social", "Adaptable", "Coachable"],
    strength:
      "You are highly receptive to trusted advice — genuinely underrated. The investors who build the most wealth are often the ones who found the right guide and listened.",
  },
};

export interface QuizOption {
  text: string;
  scores: Partial<Record<ArchetypeId, number>>;
}
export interface QuizQuestion {
  text: string;
  options: QuizOption[];
}

export const QUESTIONS: QuizQuestion[] = [
  {
    text: "When you plan a holiday, you usually…",
    options: [
      { text: "Research thoroughly and book everything months in advance", scores: { A: 2, P: 1 } },
      { text: "Have a rough plan but keep a few days flexible", scores: { Ac: 2, A: 1 } },
      { text: "Go where friends or family suggest", scores: { F: 2, G: 1 } },
      { text: "Stick to places you already know are reliable", scores: { P: 2, G: 1 } },
    ],
  },
  {
    text: "An unexpected ₹10,000 lands in your account. Your first instinct?",
    options: [
      { text: "Set it aside immediately — it will matter more later", scores: { A: 2 } },
      { text: "Treat the family to something they have been wanting", scores: { G: 2, P: 1 } },
      { text: "Keep it accessible — you never quite know when you will need it", scores: { P: 2 } },
      { text: "Check what others typically do with windfalls like this", scores: { F: 2 } },
      { text: "Assign it to a specific goal right away", scores: { Ac: 2, A: 1 } },
    ],
  },
  {
    text: "Plans change at the last minute. How do you typically feel?",
    options: [
      { text: "Genuinely unsettled — I need to know what is happening", scores: { P: 2 } },
      { text: "Annoyed, but I adapt and push forward quickly", scores: { Ac: 2 } },
      { text: "Fine, if the new plan turns out better", scores: { A: 2 } },
      { text: "I look to whoever I am with to figure out the next step", scores: { F: 2, G: 1 } },
      { text: "My first thought is how it affects the people around me", scores: { G: 2 } },
    ],
  },
  {
    text: "A project at work goes badly wrong. Your first instinct?",
    options: [
      { text: "Identify what I can still control and act on it immediately", scores: { Ac: 2, A: 1 } },
      { text: "Map out every possible consequence before doing anything", scores: { P: 2 } },
      { text: "Talk to a trusted person about how they would handle it", scores: { F: 2 } },
      { text: "Think about how this affects the people depending on me", scores: { G: 2 } },
      { text: "Stay calm — things usually work out if you are patient", scores: { A: 2 } },
    ],
  },
  {
    text: "Everyone in your circle is talking about the same new show, restaurant, or app. You…",
    options: [
      { text: "Usually end up checking it out because the buzz is hard to ignore", scores: { F: 2 } },
      { text: "Wait a few months to see if the hype is still holding", scores: { A: 2, P: 1 } },
      { text: "Look into it yourself before forming a view", scores: { P: 2 } },
      { text: "Go if it fits naturally into your existing plans", scores: { Ac: 2 } },
      { text: "Go if the people close to you want to", scores: { G: 2 } },
    ],
  },
  {
    text: "You are in a slow-moving queue with no sign of it speeding up. What do you do?",
    options: [
      { text: "Look for a faster queue, a workaround, or an alternative", scores: { Ac: 2 } },
      { text: "Wait it out — impatience rarely helps", scores: { A: 2 } },
      { text: "Get anxious about what else I might be missing right now", scores: { P: 2 } },
      { text: "Look around at what others are doing", scores: { F: 2 } },
      { text: "Focus on making sure whoever is with me is comfortable", scores: { G: 2 } },
    ],
  },
  {
    text: "Before buying something expensive — a phone, appliance, a flight — you…",
    options: [
      { text: "Spend days comparing options and reading every review", scores: { P: 2, A: 1 } },
      { text: "Decide quickly once you know what you need", scores: { Ac: 2 } },
      { text: "Go with whatever most people around you are recommending", scores: { F: 2 } },
      { text: "Go for the most reliable option, not necessarily the most popular", scores: { A: 2 } },
      { text: "Ask whether the family genuinely needs it more than you", scores: { G: 2 } },
    ],
  },
  {
    text: "A colleague mentions they made a smart call that really paid off. You feel…",
    options: [
      { text: "Quietly competitive — I want to make a comparably smart move", scores: { Ac: 2 } },
      { text: "Happy for them; I file it away for later", scores: { A: 2 } },
      { text: "Curious what they did so I can understand and perhaps follow", scores: { F: 2 } },
      { text: "Focused on my own path — what works for them may not work for me", scores: { P: 2, A: 1 } },
      { text: "Interested mainly in how it could benefit the people around them", scores: { G: 2 } },
    ],
  },
  {
    text: "Your closest friends would describe your decision-making as…",
    options: [
      { text: "Careful and very thorough", scores: { P: 2 } },
      { text: "Steady and patient", scores: { A: 2 } },
      { text: "Driven and purposeful", scores: { Ac: 2 } },
      { text: "Usually goes with what the group decides", scores: { F: 2 } },
      { text: "Always thinking about the people around them first", scores: { G: 2 } },
    ],
  },
  {
    text: "You are working toward something important and progress is slower than expected. You…",
    options: [
      { text: "Reassess whether the goal was realistic to begin with", scores: { P: 2 } },
      { text: "Stay the course — slow and steady is still progress", scores: { A: 2 } },
      { text: "Push harder or look for a shortcut to close the gap", scores: { Ac: 2 } },
      { text: "Ask how others in a similar situation are managing", scores: { F: 2 } },
      { text: "Reconsider based on what this means for the people depending on you", scores: { G: 2 } },
    ],
  },
  {
    text: "In general, how do you relate to uncertainty?",
    options: [
      { text: "It unsettles me — I much prefer having a clear plan", scores: { P: 2 } },
      { text: "Comfortable with it if I have done my homework first", scores: { A: 2 } },
      { text: "Energising — uncertainty means there is opportunity", scores: { Ac: 2 } },
      { text: "I look for someone I trust to help me think through it", scores: { F: 2 } },
      { text: "My first concern is how it might affect the people close to me", scores: { G: 2 } },
    ],
  },
  {
    text: "When things are going really well, your natural tendency is to…",
    options: [
      { text: "Keep doing exactly what is working", scores: { A: 2 } },
      { text: "Raise the bar — what is the next milestone?", scores: { Ac: 2 } },
      { text: "Enjoy it quietly and prepare for when it does not", scores: { P: 2, A: 1 } },
      { text: "Make sure everyone around you is also doing okay", scores: { G: 2 } },
      { text: "Share the good news and see how others are responding", scores: { F: 2 } },
    ],
  },
];

export type QuizScores = Record<ArchetypeId, number>;

/** Sum the weights on each answered option; the highest total is the archetype. */
export function computeArchetype(answers: Record<number, number>): {
  archetype: Archetype;
  scores: QuizScores;
} {
  const scores: QuizScores = { P: 0, A: 0, G: 0, Ac: 0, F: 0 };
  for (const qi in answers) {
    const q = QUESTIONS[Number(qi)];
    const opt = q?.options[answers[qi]];
    if (!opt) continue;
    for (const k in opt.scores) {
      const key = k as ArchetypeId;
      scores[key] += opt.scores[key] ?? 0;
    }
  }
  const best = (Object.keys(scores) as ArchetypeId[]).sort((a, b) => scores[b] - scores[a])[0];
  return { archetype: ARCHETYPES[best], scores };
}

/** Map the quiz archetype → the snapshot's Archetype enum (app/src/lib/types).
 *  Every quiz type now has a first-class snapshot archetype, so a completed
 *  quiz always satisfies section_1 (onboarding's quizDone check). */
export const ARCHETYPE_TO_SNAPSHOT: Record<ArchetypeId, string> = {
  P: "Preserver",
  A: "Accumulator",
  G: "Guardian",
  F: "Follower",
  Ac: "Achiever",
};
