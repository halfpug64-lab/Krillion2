# Outlier

A daily trivia game where the rarer your correct answer, the higher you score.

- 7 prompts a day, 25 seconds each
- Any correct answer counts, scored by rarity: Obvious (10 km) up to Outlier (100 km)
- Keep guessing until time runs out; typos, plurals and accents are forgiven
- Everyone gets the same daily set; a practice mode gives random prompts anytime
- Stats, streaks and a shareable emoji result are saved in your browser

## Play

Open `index.html` in a browser. No build step or server needed.

## Files

- `index.html`: page layout
- `style.css`: styles (handles iPhone safe areas and small screens)
- `game.js`: game logic, answer matching, daily seeding, storage
- `questions.js`: the prompt bank. Each prompt lists accepted answers grouped
  into six rarity tiers. Use `|` to add extra spellings, e.g. `"Ivory Coast|cote d'ivoire"`.

Rarity tiers are hand-estimated, not based on real player data.
