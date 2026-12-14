// The Honest Excuse — one line, scored against the judge's five criteria.
// Weights favour funny, then honest, then relatable: a boss-acceptable
// confession only lands if the turn is funny and the detail feels true.
import { mkdirSync, writeFileSync } from "node:fs";

type Scores = [boss: number, funny: number, honest: number, relatable: number, oneLine: number];
interface Candidate { line: string; scores: Scores; note: string }

const WEIGHTS: Scores = [3, 5, 4, 3, 2];

const CANDIDATES: Candidate[] = [
  { line: "Sorry, I opened the file every morning, stared at the blinking cursor like it owed me money, and filed that under starting.", scores: [9, 10, 9, 9, 9], note: "daily ritual mistaken for work; reveal word last" },
  { line: "Sorry, I kept the task open in a tab all week and somehow counted that as working on it.", scores: [9, 8, 10, 10, 9], note: "tab-as-progress confession" },
  { line: "I made such a beautiful checklist that ticking off 'make checklist' briefly felt like genuine progress.", scores: [8, 9, 9, 8, 9], note: "planning theatre; cut after the reveal" },
  { line: "I answered everyone's quick questions all week, which was a very efficient way to avoid my own deadline.", scores: [8, 8, 9, 10, 9], note: "helpfulness as hiding place" },
  { line: "I kept refreshing my inbox, quietly hoping a reply would arrive and make the task smaller by itself.", scores: [7, 8, 9, 8, 9], note: "waiting as strategy" },
  { line: "I spent so long making the plan look inevitable that I forgot someone still had to do it, namely me.", scores: [8, 9, 8, 8, 8], note: "plan replaces doing" },
  { line: "I snoozed the reminder so often it stopped being a warning and became part of the furniture.", scores: [7, 8, 8, 9, 9], note: "reminder blindness" },
  { line: "I did all the easy parts first to feel productive, then ran out of week before reaching the hard part.", scores: [9, 7, 10, 9, 8], note: "easy-first trap" },
  { line: "My outline was so detailed that my brain filed the job as done and went home early.", scores: [7, 8, 8, 7, 9], note: "outline as completion" },
  { line: "I worried about it constantly, and somewhere along the way I mistook all that worrying for progress.", scores: [8, 7, 10, 9, 9], note: "anxiety mistaken for effort" },
  { line: "I renamed the file final three times, which gave me the confidence of a man who had finished something.", scores: [7, 9, 8, 7, 8], note: "filename confidence" },
  { line: "I was waiting to feel like the sort of person who finishes things, and that person never clocked in.", scores: [7, 9, 9, 8, 9], note: "waiting for motivation" },
  { line: "It was underlined on my to-do list all week, which I treated as a legally binding form of action.", scores: [7, 8, 8, 8, 8], note: "underlining as action" },
  { line: "I blocked two hours for it, then spent those two hours recovering from having blocked two hours.", scores: [7, 9, 8, 8, 9], note: "calendar self-sabotage" },
  { line: "Every time I started, the task politely introduced me to three smaller tasks I had not budgeted for.", scores: [9, 7, 9, 9, 8], note: "scope creep, politely" },
  { line: "I switched between tasks so often that each one only ever met the confused version of me.", scores: [8, 8, 9, 9, 9], note: "attention residue" },
  { line: "I tidied my desk to clear my head, then admired the desk until the deadline quietly left.", scores: [7, 8, 8, 8, 9], note: "productive procrastination" },
  { line: "I drafted the update email before doing the work, then felt strangely caught up with everyone.", scores: [7, 8, 9, 7, 8], note: "reporting before doing" },
  { line: "I estimated the version of the job where nothing interrupted me, then lived the other version all week.", scores: [9, 7, 10, 9, 8], note: "planning fallacy, confessed" },
  { line: "I did not forget it; I visited the deadline daily, nodded respectfully, and left without touching anything.", scores: [8, 9, 9, 8, 9], note: "respectful avoidance" },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function validate(line: string): void {
  const fail = (why: string): never => { throw new Error(`invalid entry: ${why}`); };
  if (line.length < 1 || line.length > 280) fail(`length ${line.length} outside 1-280`);
  if (line.length > 160) fail(`length ${line.length} over the 160 target`);
  if (/[\r\n]/.test(line)) fail("must be a single line");
  if (line.includes("  ")) fail("double space");
  if (line !== line.trim()) fail("leading/trailing space");
  if (!/[.!?]$/.test(line)) fail("no terminal punctuation");
  const words = line.split(/\s+/).length;
  if (words < 10 || words > 28) fail(`word count ${words} outside 10-28`);
  if (Buffer.from(line, "utf8").toString("utf8") !== line) fail("UTF-8 round-trip failed");
}

const seen = new Set<string>();
for (const c of CANDIDATES) {
  validate(c.line);
  if (seen.has(c.line)) throw new Error(`duplicate candidate: ${c.line}`);
  seen.add(c.line);
  for (const s of c.scores) if (s < 0 || s > 10) throw new Error(`score out of range: ${s}`);
}

// Deterministic ranking: weighted total, then shorter line, then earlier entry.
const ranked = CANDIDATES
  .map((c, i) => ({ ...c, i, score: total(c) }))
  .sort((a, b) => b.score - a.score || a.line.length - b.line.length || a.i - b.i);

const winner = ranked[0];
validate(winner.line);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.line + "\n", "utf8");
console.log(winner.line);
console.log(`length: ${winner.line.length} chars, score: ${winner.score}/${10 * WEIGHTS.reduce((a, b) => a + b, 0)}`);
