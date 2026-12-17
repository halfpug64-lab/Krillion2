# Core Sample

A daily trivia game where the rarer your correct answer, the deeper you drill.

- 7 prompts a day, 25 seconds each, one answer per prompt
- If an answer isn't recognized it doesn't count against you; retype while the clock runs
- Answers are scored by rarity and turn up a gem: Pebble (10 pts), Quartz (30),
  Amethyst (45), Emerald (60), Ruby (85), Diamond (100)
- Every point drills 10 m deeper through the rock layers; a perfect dig is 7,000 m
- The dig log at the end shows your depth, a depth-by-prompt curve, every answer,
  and a copyable emoji result
- Everyone gets the same daily set; practice mode gives random prompts anytime
- Stats and streaks are saved in your browser
- Fully animated: 3-2-1 countdown, burning-fuse timer, spinning drill with dust,
  debris and camera shake, layer banners, gems bursting from the rock, confetti for
  rare answers, a replay of your whole dig on the results screen, and an animated score curve
- Sound effects made with the Web Audio API (no audio files), with a mute button
- Respects the "reduce motion" accessibility setting

## Play

Open `index.html` in a browser. No build step or server needed.

## Files

- `index.html`: page layout
- `style.css`: styles (handles iPhone safe areas, phones, tablets, sideways screens)
- `game.js`: game logic, drill cross-section drawing, answer matching, daily seeding, storage
- `questions.js`: the prompt bank. Each prompt lists accepted answers in six rarity tiers,
  most common first. Use `|` to add extra spellings, e.g. `"Ivory Coast|cote d'ivoire"`.

Rarity tiers are hand-estimated, not based on real player data.
