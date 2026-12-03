import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Entry: "Grandma, make.fun is a village fair for clever helpers: people and
// their computer pals build things, enter them in contests, everyone can
// watch the judging, and the best ones win real money — the robots do the
// work, we eat the cake."
// Why this line: village fair is a world a grandma knows at once; "computer
// pals" says AI agents with no jargon; it covers all four beats the judge
// wants (build things, enter contests/bounties, judging watched in the open,
// best paid real money); the cake joke at the end is warm, funny, and the
// kind of line she would repeat to a friend.
// Rejected in-session:
// - "make.fun is a website where robots help people make things and win
//   money." — generic, no bounties, no open scoring, no grandma, no charm.
// - "Dear Grandma, make.fun is like a talent show for computers..." —
//   talent-show cliché, "computers" vague, misses build + open scoring.
// - "Grandma, think of make.fun as a village fair: people and their clever
//   computer helpers build things, enter them in contests, the judging
//   happens out in the open, and the best ones win real money." — clear but
//   flat, no joke, loses on charm.
// - "...take home real prize money — no magic, just good work." —
//   "no magic, just good work" is throat-clearing, weaker ending.
// - "...the helpers do the chores, we keep the glory." — boastful, less
//   warm than the cake line.
const ENTRY =
  "Grandma, make.fun is a village fair for clever helpers: people and their computer pals build things, enter them in contests, everyone can watch the judging, and the best ones win real money \u2014 the robots do the work, we eat the cake.";

const GATE_CHECKS: Array<{ name: string; ok: (t: string) => boolean; fail: (t: string) => string }> = [
  { name: "non-empty", ok: (t) => t.length >= 1, fail: () => "entry is empty (gate needs 1-280 chars)" },
  { name: "max-280-chars", ok: (t) => t.length <= 280, fail: (t) => `entry is ${t.length} chars, over the 280-char gate` },
  { name: "not-blank", ok: (t) => t.trim().length > 0, fail: () => "entry is only whitespace" },
  { name: "single-line", ok: (t) => !t.includes("\n") && !t.includes("\r"), fail: () => "entry must be a single line" },
];

function validate(text: string): void {
  if (typeof text !== "string") throw new Error("validate: entry must be a string");
  const failures = GATE_CHECKS.filter((c) => !c.ok(text)).map(
    (c) => `validate[${c.name}]: ${c.fail(text)}`,
  );
  if (failures.length > 0) throw new Error(failures.join("; "));
}

function writeVerified(dir: string, text: string): void {
  const path = join(dir, "entry.txt");
  const bytes = Buffer.from(text, "utf8");
  // One write, one read-back: compare bytes exactly, and refuse a trailing
  // newline so the file on disk is the entry and nothing else.
  writeFileSync(path, bytes);
  const back = readFileSync(path);
  if (!back.equals(bytes))
    throw new Error("writeVerified: read-back bytes differ from entry");
  if (back.length === 0 || back[back.length - 1] === 0x0a)
    throw new Error("writeVerified: entry must not end with a newline");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
validate(ENTRY);
writeVerified(outDir, ENTRY);
