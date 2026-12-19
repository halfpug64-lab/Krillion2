// Simulates a crowd answering every prompt in the answer-pool files, sorts each
// prompt's answers into rarity tiers by how often they came up, and writes
// questions.js for the game.
//
//   node tools/simulate.js           write questions.js
//   node tools/simulate.js --report  also print every prompt's tiers
//
// The crowd is seeded, so running it again gives the same tiers until the pool
// changes.

const fs = require("fs");
const path = require("path");

const PLAYERS = 100000;
const SEED = 20261218;
// Share of the crowd an answer needs for each tier. Anything under the last
// cutoff is Ruby, and the single least-picked answer is the one Diamond.
const CUTOFFS = [
  ["Pebble", 0.08],
  ["Quartz", 0.03],
  ["Amethyst", 0.01],
  ["Emerald", 0.0035],
];
const TIER_NAMES = ["Pebble", "Quartz", "Amethyst", "Emerald", "Ruby", "Diamond"];

// Same text cleanup the game uses (game.js norm()).
function norm(s) {
  return s
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2019.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a|an|my|your|their|his|her|our) /, "");
}

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parse(prompt) {
  return prompt.a
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const i = s.lastIndexOf(":");
      if (i < 0) throw new Error(`"${prompt.q}": missing weight in "${s}"`);
      const entry = s.slice(0, i).trim().replace(/\s+/g, " ");
      const weight = Number(s.slice(i + 1));
      if (!(weight > 0)) throw new Error(`"${prompt.q}": bad weight in "${s}"`);
      return { entry, display: entry.split("|")[0], weight };
    });
}

// The game also tries these spellings of a guess (plural and singular forms).
function variants(k) {
  const v = new Set([k]);
  if (k.endsWith("ies")) v.add(k.slice(0, -3) + "y");
  if (k.endsWith("es")) v.add(k.slice(0, -2));
  if (k.endsWith("s")) v.add(k.slice(0, -1));
  v.add(k + "s");
  return v;
}

function check(q, answers) {
  const owner = new Map();
  const problems = [];
  answers.forEach((a) => {
    a.entry.split("|").forEach((p) => {
      const k = norm(p);
      if (!k) problems.push(`empty spelling in "${a.entry}"`);
      else if (owner.has(k) && owner.get(k) !== a) problems.push(`"${k}" is in both "${owner.get(k).display}" and "${a.display}"`);
      else owner.set(k, a);
    });
  });
  // A plural or singular of one answer's spelling landing on another answer.
  for (const [k, a] of owner) {
    for (const v of variants(k)) {
      if (v !== k && owner.has(v) && owner.get(v) !== a) {
        problems.push(`"${k}" (${a.display}) and "${v}" (${owner.get(v).display}) are plural forms of each other`);
      }
    }
  }
  if (problems.length) throw new Error(`"${q}":\n  ` + [...new Set(problems)].join("\n  "));
}

function simulate(prompt, rand) {
  const answers = parse(prompt);
  check(prompt.q, answers);
  const total = answers.reduce((s, a) => s + a.weight, 0);
  answers.forEach((a) => (a.count = 0));
  for (let p = 0; p < PLAYERS; p++) {
    let r = rand() * total;
    for (const a of answers) {
      r -= a.weight;
      if (r <= 0) { a.count++; break; }
    }
  }
  // Rarest first: fewest picks, then lowest weight.
  const byRarity = [...answers].sort((x, y) => x.count - y.count || x.weight - y.weight);
  const [d, next] = byRarity;
  if (d.count === next.count && d.weight === next.weight) {
    throw new Error(`"${prompt.q}": "${d.display}" and "${next.display}" tie for Diamond. Lower one weight.`);
  }
  const tiers = [[], [], [], [], [], []];
  answers
    .slice()
    .sort((x, y) => y.count - x.count || y.weight - x.weight)
    .forEach((a) => {
      let t;
      if (a === d) t = 5;
      else {
        const share = a.count / PLAYERS;
        t = CUTOFFS.findIndex(([, c]) => share >= c);
        if (t < 0) t = 4;
      }
      a.tier = t;
      tiers[t].push(a);
    });
  return { q: prompt.q, answers, tiers };
}

function main() {
  const pool = [
    ...require("./answer-pool.js"),
    ...require("./answer-pool-2.js"),
    ...require("./answer-pool-3.js"),
  ];
  const rand = mulberry32(SEED);
  const seen = new Set();
  const errors = [];
  const results = pool.map((p) => {
    if (seen.has(p.q)) errors.push(`Prompt listed twice: "${p.q}"`);
    seen.add(p.q);
    try { return simulate(p, rand); } catch (e) { errors.push(e.message); return null; }
  });
  if (errors.length) {
    console.error(errors.join("\n\n"));
    console.error(`\n${errors.length} problem(s). questions.js was not written.`);
    process.exit(1);
  }

  const report = process.argv.includes("--report");
  let lines = [];
  results.forEach((r) => {
    const sizes = r.tiers.map((t) => t.length);
    lines.push(`${r.q}  [${sizes.join(" / ")}]  diamond: ${r.tiers[5][0].display}`);
    if (report) {
      r.tiers.forEach((t, i) => {
        if (!t.length) return;
        lines.push(`  ${TIER_NAMES[i].padEnd(8)} ` + t.map((a) => `${a.display} ${((a.count / PLAYERS) * 100).toFixed(1)}%`).join(", "));
      });
    }
  });
  console.log(lines.join("\n"));

  const out = [
    "// Generated by tools/simulate.js from the tools/answer-pool*.js files. Edit a pool, then run",
    "// `node tools/simulate.js` to rebuild this file.",
    "//",
    `// Each prompt's answers were tiered by a simulated crowd of ${PLAYERS} players:`,
    `// Pebble 8%+ of the crowd, Quartz 3%+, Amethyst 1%+, Emerald 0.35%+, Ruby under that,`,
    "// and the single least-picked answer is the one Diamond.",
    "// Entries use \"Display|other spelling|other spelling\".",
    "window.OUTLIER_PROMPTS = [",
    ...results.map((r) =>
      "  { q: " + JSON.stringify(r.q) + ", tiers: [\n" +
      r.tiers.map((t, i) => `    // ${TIER_NAMES[i]}\n    ` + JSON.stringify(t.map((a) => a.entry))).join(",\n") +
      "\n  ] },"
    ),
    "];",
    "",
  ].join("\n");
  fs.writeFileSync(path.join(__dirname, "..", "questions.js"), out);
  console.log(`\nWrote questions.js: ${results.length} prompts, ${results.reduce((s, r) => s + r.answers.length, 0)} answers.`);
}

main();
