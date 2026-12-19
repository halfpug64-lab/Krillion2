# Core Sample

A daily guessing game with loose, everyday prompts ("Name a suit", "Name something you'd see
at the beach"). The rarer your answer, the deeper you drill.

- 7 prompts a day, 25 seconds each, one answer per prompt
- If an answer isn't recognized it doesn't count against you; retype while the clock runs
- Full-screen drill scene with a HUD (depth, 7 progress squares, score), a prompt card,
  a countdown ring, and dashed rarity lines below the drill showing where each kind of
  answer lands; your answer drops as a rock chunk to its line and the drill follows
- Suspenseful reveal: your answer isn't scored on screen until it lands. The chunk stops
  on every rarity line, trembling and cracking with a heartbeat and a rising hum, and
  either breaks through or settles; the camera zooms in and the edges darken while it sinks
- Last five seconds of the clock: heartbeat and a red pulse around the screen
- Answers are scored by rarity and turn up a gem: Pebble (10 pts), Quartz (30),
  Amethyst (45), Emerald (60), Ruby (85), Diamond (100). Each prompt has exactly one Diamond
- Every point drills 10 m deeper through the rock layers; a perfect dig is 7,000 m
- The dig log at the end shows your depth, a depth-by-prompt curve, every answer,
  and a copyable emoji result
- Everyone gets the same daily set; practice mode gives random prompts anytime
- Stats and streaks are saved in your browser
- Fully animated: "lowering the drill" lead-in before each clock, spinning drill with dust,
  debris and camera shake, layer banners, gems bursting from the rock, confetti for
  rare answers, a replay of your whole dig on the results screen, and an animated score curve
- Sound effects made with the Web Audio API (no audio files), with a mute button
- Respects the "reduce motion" accessibility setting

## Play

Open `index.html` in a browser. No build step or server needed.

Testing shortcut: type `TEST` (any case) in the answer box and it changes into a random
accepted answer for that prompt. Press Enter to submit it. It picks a random rarity first, so every gem gets tried.
It works in daily mode too, so a TEST run saves to your stats.

## Files

- `index.html`: page layout
- `style.css`: styles (handles iPhone safe areas, phones, tablets, sideways screens)
- `game.js`: game logic, drill cross-section drawing, answer matching, daily seeding, storage
- `questions.js`: the prompt bank the game reads. It's generated, so don't edit it by hand.
- `tools/answer-pool.js`, `answer-pool-2.js`, `answer-pool-3.js`: 122 prompts and about 5,900
  accepted answers, each with a guess at how often people would say it. Use `|` for extra spellings, e.g. `"Swimsuit|bathing suit:20"`.
- `tools/simulate.js`: simulates 100,000 players answering each prompt, sorts the answers into
  tiers by how often they came up, makes the single least-picked answer the Diamond, checks that
  no spelling belongs to two answers, and writes `questions.js`.

## Changing the questions

Edit any of the `tools/answer-pool*.js` files (or add a prompt to one), then run `node tools/simulate.js` (add `--report` to see every
prompt's tiers with percentages). Tier cutoffs: Pebble 8%+ of the crowd, Quartz 3%+,
Amethyst 1%+, Emerald 0.35%+, Ruby below that.

The weights are estimates, not real player data. A few lean on real surveys (pizza toppings,
ice cream flavors, breakfast foods); the rest are educated guesses. Answers that aren't in the
pool don't count, so a fair answer can still miss: add it to the pool and rerun.

Matching forgives small typos, plurals, a leading "the/a/my/their", and the prompt's own last
word on the end, so "tomato soup" counts for "Tomato" on "Name a soup".
