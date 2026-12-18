# Core Sample

A daily trivia game where the rarer your correct answer, the deeper you drill.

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
  Amethyst (45), Emerald (60), Ruby (85), Diamond (100)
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

Testing shortcut: type `TEST` (any case) as an answer and the game picks a random
accepted answer for that prompt. It picks a random rarity first, so every gem gets tried.
It works in daily mode too, so a TEST run saves to your stats.

## Files

- `index.html`: page layout
- `style.css`: styles (handles iPhone safe areas, phones, tablets, sideways screens)
- `game.js`: game logic, drill cross-section drawing, answer matching, daily seeding, storage
- `questions.js`: the prompt bank. Each prompt lists accepted answers in six rarity tiers,
  most common first. Use `|` to add extra spellings, e.g. `"Ivory Coast|cote d'ivoire"`.

Rarity tiers are hand-estimated, not based on real player data.
