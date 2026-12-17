(() => {
  "use strict";

  // ---------- Config ----------
  const ROUNDS = 7;
  const SECONDS = 25;
  const TIERS = [
    { name: "Obvious", pts: 10, emoji: "⬜" },
    { name: "Common",  pts: 30, emoji: "🟦" },
    { name: "Solid",   pts: 50, emoji: "🟩" },
    { name: "Rare",    pts: 70, emoji: "🟨" },
    { name: "Obscure", pts: 85, emoji: "🟧" },
    { name: "Outlier", pts: 100, emoji: "🟪" },
  ];
  const MISS_EMOJI = "⬛";
  const MAX_KM = ROUNDS * 100;
  const RANKS = [
    [0, "Grounded"],
    [100, "Past the Kármán line"],
    [250, "Sounding rocket"],
    [400, "Low Earth orbit"],
    [550, "Space station crew"],
    [650, "True outlier"],
  ];
  // Launch #1 is Dec 17, 2026 (local time).
  const EPOCH = new Date(2026, 11, 17);
  const STORE_KEY = "outlier.v1";

  // ---------- Text matching ----------
  function norm(s) {
    return s
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/['\u2019.]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/^(the|a|an) /, "");
  }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  function allowedTypos(len) {
    if (len <= 4) return 0;
    if (len <= 7) return 1;
    return 2;
  }

  // Build a lookup for one prompt: every spelling -> its answer.
  function buildIndex(prompt) {
    const answers = [];
    const keys = [];
    prompt.tiers.forEach((list, tier) => {
      list.forEach((entry) => {
        const parts = entry.split("|");
        const ans = { display: parts[0], tier };
        answers.push(ans);
        parts.forEach((p) => {
          const k = norm(p);
          if (k) keys.push({ k, ans });
        });
      });
    });
    return { answers, keys };
  }

  function match(index, raw) {
    const g = norm(raw);
    if (!g) return null;
    const variants = new Set([g]);
    // Forgive plural / singular slips.
    if (g.endsWith("ies")) variants.add(g.slice(0, -3) + "y");
    if (g.endsWith("es")) variants.add(g.slice(0, -2));
    if (g.endsWith("s")) variants.add(g.slice(0, -1));
    variants.add(g + "s");

    for (const v of variants) {
      const hit = index.keys.find((x) => x.k === v);
      if (hit) return hit.ans;
    }
    // Typo tolerance: closest spelling within the allowed distance.
    let best = null, bestD = Infinity;
    for (const v of variants) {
      for (const { k, ans } of index.keys) {
        const max = allowedTypos(Math.min(k.length, v.length));
        if (max === 0) continue;
        const d = lev(v, k, max);
        if (d <= max && (d < bestD || (d === bestD && ans.tier < best.tier))) {
          best = ans; bestD = d;
        }
      }
    }
    return best;
  }

  // ---------- Seeded picks ----------
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(n, rand) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function dayNumber(d = new Date()) {
    const mid = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((mid - EPOCH) / 86400000) + 1;
  }

  // Walk through the bank in seeded passes so prompts don't repeat
  // until every prompt has been used once.
  function dailyPrompts(day) {
    const N = window.OUTLIER_PROMPTS.length;
    const out = [];
    let pos = Math.max(0, day - 1) * ROUNDS;
    while (out.length < ROUNDS) {
      const cycle = Math.floor(pos / N);
      const perm = shuffled(N, mulberry32(9137 + cycle * 7919));
      const idx = perm[pos % N];
      if (!out.includes(idx)) out.push(idx);
      pos++;
    }
    return out;
  }

  function practicePrompts() {
    return shuffled(window.OUTLIER_PROMPTS.length, Math.random).slice(0, ROUNDS);
  }

  // ---------- Storage ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch {}
  }
  let store = load();
  store.days = store.days || {};
  store.progress = store.progress || null;

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const screens = { home: $("screenHome"), game: $("screenGame"), end: $("screenEnd") };
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle("hidden", k !== name));
    window.scrollTo(0, 0);
  }

  function esc(s) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function chip(tier) {
    if (tier < 0) return `<span class="chip miss">Miss</span>`;
    return `<span class="chip t${tier}">${TIERS[tier].name}</span>`;
  }

  // ---------- Sky ----------
  function mix(a, b, t) {
    const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16));
    const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  function setAltitude(km) {
    const f = Math.max(0, Math.min(1, km / MAX_KM));
    // Daytime blue fading to deep space.
    const top = f < 0.5 ? mix("3b82c4", "1a2a6b", f * 2) : mix("1a2a6b", "04050d", (f - 0.5) * 2);
    const bot = f < 0.5 ? mix("9fd3f5", "4a5fa8", f * 2) : mix("4a5fa8", "141836", (f - 0.5) * 2);
    const root = document.documentElement.style;
    root.setProperty("--sky-top", top);
    root.setProperty("--sky-bot", bot);
    document.querySelector('meta[name="theme-color"]').setAttribute("content", top);
    $("stars").style.opacity = Math.max(0, (f - 0.25) / 0.75).toFixed(2);
    $("gaugeFill").style.width = f * 100 + "%";
    $("rocket").style.left = f * 100 + "%";
    $("gaugeLabel").textContent = km + " km";
  }

  // ---------- Home ----------
  function renderLegend() {
    $("tierLegend").innerHTML = TIERS.slice().reverse().map((t, i) =>
      `<li>${chip(TIERS.length - 1 - i)}<span>${["Almost nobody says it", "Deep pull", "Most people miss it", "Takes some thought", "A fair few say it", "Everyone says it"][i]}</span><span class="pts">+${t.pts} km</span></li>`
    ).join("");
  }

  function computeStats() {
    const days = Object.keys(store.days).map(Number).sort((a, b) => a - b);
    const scores = days.map((d) => store.days[d].score);
    const played = days.length;
    const best = played ? Math.max(...scores) : 0;
    const avg = played ? Math.round(scores.reduce((a, b) => a + b, 0) / played) : 0;
    let streak = 0;
    const today = dayNumber();
    let d = store.days[today] ? today : today - 1;
    while (store.days[d]) { streak++; d--; }
    return { played, best, avg, streak };
  }

  function renderHome() {
    const today = dayNumber();
    $("dayLabel").textContent = `Launch #${today}`;
    const done = store.days[today];
    const inProgress = store.progress && store.progress.day === today;
    $("playDaily").textContent = done ? "See today's result" : inProgress ? "Resume today's flight" : "Launch today's flight";
    $("dailyNote").textContent = done
      ? `You reached ${done.score} km today. A new launch unlocks at midnight.`
      : "Everyone gets the same seven prompts today.";
    const s = computeStats();
    $("stats").innerHTML = [
      [s.played, "Flights"], [s.avg, "Avg km"], [s.best, "Best km"], [s.streak, "Streak"],
    ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
    setAltitude(done ? done.score : 0);
    show("home");
  }

  // ---------- Game ----------
  let game = null;
  let timerId = null;

  function startGame(mode) {
    const today = dayNumber();
    if (mode === "daily") {
      if (store.days[today]) { renderEnd(store.days[today], "daily", today); return; }
      const prog = store.progress && store.progress.day === today ? store.progress : null;
      game = prog
        ? { mode, day: today, picks: prog.picks, round: prog.round, results: prog.results }
        : { mode, day: today, picks: dailyPrompts(today), round: 0, results: [] };
      // Leaving mid-prompt counts that prompt as a miss, so reloading can't buy extra time.
      if (prog && prog.inRound) {
        game.results.push({ q: window.OUTLIER_PROMPTS[game.picks[game.round]].q, answer: null, tier: -1, pts: 0 });
        game.round++;
      }
    } else {
      game = { mode, day: today, picks: practicePrompts(), round: 0, results: [] };
    }
    if (game.round >= ROUNDS) { finish(); return; }
    show("game");
    startRound();
  }

  function totalKm() {
    return game.results.reduce((a, r) => a + r.pts, 0);
  }

  function persistProgress(inRound) {
    if (game.mode !== "daily") return;
    store.progress = { day: game.day, picks: game.picks, round: game.round, results: game.results, inRound };
    save(store);
  }

  function startRound() {
    const prompt = window.OUTLIER_PROMPTS[game.picks[game.round]];
    game.prompt = prompt;
    game.index = buildIndex(prompt);
    game.locked = false;
    game.wrong = [];

    $("roundLabel").textContent = `Prompt ${game.round + 1} of ${ROUNDS}`;
    $("promptText").textContent = prompt.q;
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("reveal").classList.add("hidden");
    $("giveUp").classList.remove("hidden");
    const input = $("guessInput");
    input.value = "";
    input.disabled = false;
    $("guessForm").querySelector("button").disabled = false;
    setAltitude(totalKm());
    persistProgress(true);

    game.deadline = performance.now() + SECONDS * 1000;
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 100);
    input.focus({ preventScroll: true });
  }

  function tick() {
    const left = Math.max(0, game.deadline - performance.now());
    const secs = Math.ceil(left / 1000);
    const low = left <= 5000;
    $("timerNum").textContent = secs;
    $("timerNum").classList.toggle("low", low);
    $("timerFill").style.transform = `scaleX(${left / (SECONDS * 1000)})`;
    $("timerFill").classList.toggle("low", low);
    if (left <= 0) endRound(null);
  }

  function onGuess(e) {
    e.preventDefault();
    if (game.locked) return;
    const input = $("guessInput");
    const raw = input.value.trim();
    if (!raw) return;
    const hit = match(game.index, raw);
    if (hit) { endRound(hit); return; }
    game.wrong.push(raw);
    const fb = $("feedback");
    fb.className = "feedback bad";
    fb.textContent = `"${raw}" isn't on the list. Keep going.`;
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    input.select();
  }

  function endRound(hit) {
    if (game.locked) return;
    game.locked = true;
    clearInterval(timerId);
    $("guessInput").disabled = true;
    $("guessForm").querySelector("button").disabled = true;
    $("giveUp").classList.add("hidden");
    $("feedback").textContent = "";

    const tier = hit ? hit.tier : -1;
    const pts = hit ? TIERS[tier].pts : 0;
    game.results.push({ q: game.prompt.q, answer: hit ? hit.display : null, tier, pts });
    game.round++;
    persistProgress(false);
    setAltitude(totalKm());

    $("resultBox").innerHTML = hit
      ? `<span class="answer">${esc(hit.display)}</span>${chip(tier)}<span class="gain">+${pts} km</span>`
      : `<span class="missmsg">${$("timerNum").textContent === "0" ? "Out of time" : "Skipped"}</span>${chip(-1)}<span class="gain">+0 km</span>`;

    // Show some of the rare answers you could have given.
    const rarest = [];
    for (let t = TIERS.length - 1; t >= 0 && rarest.length < 4; t--) {
      const pool = game.index.answers.filter((a) => a.tier === t && (!hit || a.display !== hit.display));
      const picks = shuffled(pool.length, Math.random).slice(0, 4 - rarest.length).map((i) => pool[i]);
      rarest.push(...picks);
    }
    const common = game.index.answers.filter((a) => a.tier === 0).slice(0, 3);
    const total = game.index.answers.length;
    $("othersBox").innerHTML =
      `<div class="row">Rare picks you could've used:<div class="picks">${rarest.map((a) => `<span class="pick"><b>${esc(a.display)}</b>${chip(a.tier)}</span>`).join("")}</div></div>` +
      `<div class="row">Everyone said: ${common.map((a) => esc(a.display)).join(", ")}</div>` +
      `<div class="row">${total} answers accepted.</div>`;

    $("nextBtn").textContent = game.round >= ROUNDS ? "See results" : "Next prompt";
    $("reveal").classList.remove("hidden");
    $("nextBtn").focus({ preventScroll: true });
  }

  function next() {
    if (game.round >= ROUNDS) finish();
    else startRound();
  }

  function finish() {
    const score = totalKm();
    const record = { score, results: game.results };
    if (game.mode === "daily") {
      store.days[game.day] = record;
      store.progress = null;
      save(store);
    }
    renderEnd(record, game.mode, game.day);
  }

  // ---------- End ----------
  function rankFor(km) {
    let r = RANKS[0][1];
    for (const [min, name] of RANKS) if (km >= min) r = name;
    return r;
  }

  let lastShare = "";
  function renderEnd(record, mode, day) {
    $("endLabel").textContent = mode === "daily" ? `Launch #${day} complete` : "Practice flight complete";
    $("endKm").textContent = record.score;
    $("endRank").textContent = rankFor(record.score);
    $("endGrid").innerHTML = record.results.map((r) =>
      `<div class="sq ${r.tier < 0 ? "bg-miss" : "bg-t" + r.tier}" title="${r.tier < 0 ? "Miss" : TIERS[r.tier].name}"></div>`
    ).join("");
    $("endLog").innerHTML = record.results.map((r) =>
      `<li><span class="q">${esc(r.q)}</span><span class="a">${r.answer ? esc(r.answer) : "No answer"}</span> ${chip(r.tier)} <span class="small">+${r.pts} km</span></li>`
    ).join("");
    const squares = record.results.map((r) => (r.tier < 0 ? MISS_EMOJI : TIERS[r.tier].emoji)).join("");
    lastShare = `Outlier ${mode === "daily" ? "#" + day : "(practice)"}: ${record.score} km 🚀\n${squares}\n${rankFor(record.score)}`;
    $("shareNote").textContent = "";
    setAltitude(record.score);
    show("end");
  }

  async function share() {
    if (navigator.share) {
      try { await navigator.share({ text: lastShare }); return; }
      catch (err) { if (err && err.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(lastShare);
      $("shareNote").textContent = "Copied to clipboard.";
    } catch {
      $("shareNote").textContent = lastShare;
    }
  }

  // ---------- Wire up ----------
  $("playDaily").addEventListener("click", () => startGame("daily"));
  $("playPractice").addEventListener("click", () => startGame("practice"));
  $("againBtn").addEventListener("click", () => startGame("practice"));
  let leaveArmed = 0;
  $("homeBtn").addEventListener("click", () => {
    if (game && !game.locked && !screens.game.classList.contains("hidden")) {
      // Two taps to leave mid-prompt, since leaving counts it as a miss.
      if (Date.now() - leaveArmed > 3000) {
        leaveArmed = Date.now();
        const fb = $("feedback");
        fb.className = "feedback bad";
        fb.textContent = "Tap Outlier again to leave. This prompt will count as a miss.";
        return;
      }
      leaveArmed = 0;
      clearInterval(timerId);
      if (game.mode === "daily") {
        game.results.push({ q: game.prompt.q, answer: null, tier: -1, pts: 0 });
        game.round++;
        persistProgress(false);
        if (game.round >= ROUNDS) { finish(); return; }
      }
    }
    clearInterval(timerId);
    renderHome();
  });
  $("guessForm").addEventListener("submit", onGuess);
  $("giveUp").addEventListener("click", () => endRound(null));
  $("nextBtn").addEventListener("click", next);
  $("shareBtn").addEventListener("click", share);

  // Expose matching for tests.
  window.OUTLIER_TEST = { norm, match, buildIndex, dailyPrompts, dayNumber };

  renderLegend();
  renderHome();
})();
