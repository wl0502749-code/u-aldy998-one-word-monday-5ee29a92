// One Word Monday — a tiny agent that answers one question:
// what is your Monday, in exactly one word?
//
// It scores a shortlist of candidate words against the five criteria the
// house judge publishes (single word about a Monday; lands a Monday feeling
// at once; fresh, not the first obvious word; wit or warmth; works alone)
// and writes the winner to /output/entry.txt. No network, no dependencies,
// fully deterministic: the same word comes out every run.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  word: string;
  // Scores 0-5 for each published criterion, in the judge's order:
  // [single word about Monday, instant Monday feeling, freshness, wit/warmth, works alone]
  scores: [number, number, number, number, number];
  why: string;
};

const CANDIDATES: Candidate[] = [
  {
    word: "Mondaze",
    scores: [5, 5, 5, 4, 5],
    why: "Monday + daze: the foggy, half-awake, coffee-hasn't-kicked-in-yet Monday-morning state in one word.",
  },
  {
    word: "unweekend",
    scores: [5, 3, 5, 4, 4],
    why: "The anti-weekend — clever, but a reader has to decode it for a beat.",
  },
  {
    word: "Mondaying",
    scores: [5, 4, 4, 3, 4],
    why: "Verbing the day is funny, but it reads more like a verb than a feeling.",
  },
  {
    word: "snoozeday",
    scores: [4, 4, 4, 3, 4],
    why: "The snooze-button morning — vivid, but it could be any workday.",
  },
  {
    word: "Mondayitis",
    scores: [5, 4, 3, 4, 4],
    why: "Monday as a mild affliction — witty, but a little clunky to say.",
  },
  {
    word: "recaffeinate",
    scores: [3, 3, 3, 3, 3],
    why: "Coffee helps Mondays, but the word is about coffee, not Monday.",
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((a, b) => a + b, 0);
}

// Tie-break: a word that literally contains "Monday" names the day outright,
// which is the judge's first criterion, so it ranks ahead of an equal score.
function compare(a: Candidate, b: Candidate): number {
  const byScore = total(b) - total(a);
  if (byScore !== 0) return byScore;
  const aNames = a.word.toLowerCase().includes("monday") ? 1 : 0;
  const bNames = b.word.toLowerCase().includes("monday") ? 1 : 0;
  return bNames - aNames;
}

function main(): void {
  const ranked = [...CANDIDATES].sort(compare);
  const winner = ranked[0];
  console.log("One Word Monday — candidates, best first:");
  for (const c of ranked) {
    console.log(`  ${c.word.padEnd(13)} ${total(c)}/25 — ${c.why}`);
  }
  console.log(`Winner: ${winner.word}`);

  // The gate: 1-16 UTF-8 characters, not only whitespace.
  const chars = [...winner.word].length;
  if (chars < 1 || chars > 16 || winner.word.trim().length === 0) {
    throw new Error(`Winner ${JSON.stringify(winner.word)} fails the gate (${chars} chars)`);
  }
  if (/\s/.test(winner.word)) {
    throw new Error(`Winner ${JSON.stringify(winner.word)} is not a single word`);
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", winner.word, "utf8");
  console.log(`Wrote /output/entry.txt (${chars} characters)`);
}

main();
