(() => {
  "use strict";

  // ---------- Config ----------
  const ROUNDS = 7;
  const SECONDS = 25;
  const M_PER_PT = 10;               // every point drills 10 m
  const MAX_M = ROUNDS * 100 * M_PER_PT; // 7,000 m for a perfect dig
  const TIERS = [
    { name: "Pebble",   pts: 10,  color: "#a39383", why: "Everyone says it",     emoji: "🟫" },
    { name: "Quartz",   pts: 30,  color: "#f3e7e1", why: "A lot of people say it", emoji: "⬜" },
    { name: "Amethyst", pts: 45,  color: "#b07cff", why: "Takes some thought",   emoji: "🟪" },
    { name: "Emerald",  pts: 60,  color: "#2fd07a", why: "Most people miss it",  emoji: "🟩" },
    { name: "Ruby",     pts: 85,  color: "#ff3d5e", why: "A deep cut",           emoji: "🟥" },
    { name: "Diamond",  pts: 100, color: "#86e8ff", why: "Almost nobody says it", emoji: "💎" },
  ];
  const MISS_EMOJI = "⬛";
  const LAYERS = [
    { name: "Topsoil",   top: 0,    color: "#4a2f22", deco: "roots" },
    { name: "Clay",      top: 150,  color: "#8e4b2e", deco: "pebbles" },
    { name: "Sandstone", top: 1000, color: "#c48a4c", deco: "bands" },
    { name: "Shale",     top: 2200, color: "#4d5160", deco: "fossils" },
    { name: "Granite",   top: 3600, color: "#80737a", deco: "speckle" },
    { name: "Basalt",    top: 5200, color: "#26252b", deco: "crystals" },
    { name: "Magma pocket", top: 6800, color: "#4a1409", deco: "magma" },
  ];
  const BOTTOM_M = 7400;
  const RANKS = [
    [0, "Barely broke ground"],
    [1000, "Through the clay"],
    [2200, "Sandstone driller"],
    [3600, "Shale cracker"],
    [5200, "Granite grinder"],
    [6800, "Struck magma"],
  ];
  // Dig #1 is Dec 17, 2026 (local time).
  const EPOCH = new Date(2026, 11, 17);
  const STORE_KEY = "coresample.v1";
  const OLD_KEY = "outlier.v1";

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
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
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

  const allowedTypos = (len) => (len <= 4 ? 0 : len <= 7 ? 1 : 2);

  function buildIndex(prompt) {
    const answers = [];
    const keys = [];
    prompt.tiers.forEach((list, tier) => {
      list.forEach((entry) => {
        const parts = entry.split("|");
        const ans = { display: parts[0], tier };
        answers.push(ans);
        parts.forEach((p) => { const k = norm(p); if (k) keys.push({ k, ans }); });
      });
    });
    return { answers, keys };
  }

  function match(index, raw) {
    const g = norm(raw);
    if (!g) return null;
    const variants = new Set([g]);
    if (g.endsWith("ies")) variants.add(g.slice(0, -3) + "y");
    if (g.endsWith("es")) variants.add(g.slice(0, -2));
    if (g.endsWith("s")) variants.add(g.slice(0, -1));
    variants.add(g + "s");
    for (const v of variants) {
      const hit = index.keys.find((x) => x.k === v);
      if (hit) return hit.ans;
    }
    let best = null, bestD = Infinity;
    for (const v of variants) {
      for (const { k, ans } of index.keys) {
        const max = allowedTypos(Math.min(k.length, v.length));
        if (!max) continue;
        const d = lev(v, k, max);
        if (d <= max && (d < bestD || (d === bestD && ans.tier < best.tier))) { best = ans; bestD = d; }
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
  // Seeded passes through the bank, so prompts don't repeat until all are used.
  function dailyPrompts(day) {
    const N = window.OUTLIER_PROMPTS.length;
    const out = [];
    let pos = Math.max(0, day - 1) * ROUNDS;
    while (out.length < ROUNDS) {
      const cycle = Math.floor(pos / N);
      const idx = shuffled(N, mulberry32(9137 + cycle * 7919))[pos % N];
      if (!out.includes(idx)) out.push(idx);
      pos++;
    }
    return out;
  }
  const practicePrompts = () => shuffled(window.OUTLIER_PROMPTS.length, Math.random).slice(0, ROUNDS);

  // ---------- Storage ----------
  function readKey(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch {}
  }
  let store = readKey(STORE_KEY);
  if (!store) {
    // Carry over results saved by the earlier version of this game.
    const old = readKey(OLD_KEY);
    store = { days: (old && old.days) || {}, progress: null };
  }
  store.days = store.days || {};

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
      Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
    return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  // A faceted gem, drawn in the tier's color.
  function gemSVG(tier, size = 24) {
    if (tier < 0) {
      return `<svg class="gem" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 15 L8 8 L15 6 L20 11 L18 18 L9 20 Z" fill="#3a302b" stroke="#1a1310" stroke-width="1.5"/>
        <path d="M8 8 L11 13 L20 11 M11 13 L9 20" stroke="#1a1310" stroke-width="1" fill="none"/></svg>`;
    }
    const c = TIERS[tier].color, d = shade(c, -0.45), l = shade(c, 0.55);
    return `<svg class="gem" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9 L7.5 3.5 H16.5 L21 9 L12 21.5 Z" fill="${c}" stroke="${d}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M3 9 H21 M7.5 3.5 L9.5 9 L12 21.5 M16.5 3.5 L14.5 9 L12 21.5 M9.5 9 L12 3.5 L14.5 9" stroke="${d}" stroke-width="0.9" fill="none" stroke-linejoin="round"/>
      <path d="M7.5 3.5 L9.5 9 H3 Z" fill="${l}" opacity="0.7"/></svg>`;
  }
  const chip = (tier) => tier < 0
    ? `<span class="chip">${gemSVG(-1, 18)}Nothing</span>`
    : `<span class="chip">${gemSVG(tier, 18)}${TIERS[tier].name}</span>`;

  function layerAt(m) {
    let name = "Surface";
    if (m <= 0) return name;
    for (const L of LAYERS) if (m >= L.top) name = L.name;
    return name;
  }

  // ---------- The drill cross-section ----------
  const core = $("core"), coreInner = $("coreInner");
  const SURF = 120;     // px of sky above ground
  const PX_PER_M = 0.12;
  const view = { depth: 0, gems: [], w: 0, h: 0, anim: 0 };
  const yFor = (m) => SURF + m * PX_PER_M;

  function drawCore() {
    const w = core.clientWidth;
    if (!w) return;
    const H = Math.round(yFor(BOTTOM_M));
    const rand = mulberry32(42);
    const cx = Math.round(w * 0.42);
    const wave = (y0, amp, ph) => {
      const pts = [];
      for (let x = 0; x <= w + 20; x += 20) {
        pts.push(`${x},${(y0 + Math.sin(x / 55 + ph) * amp + (rand() - 0.5) * 3).toFixed(1)}`);
      }
      return pts;
    };

    let s = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cross-section of rock layers with a drill">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a4b"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>
        <radialGradient id="glow" cx="0.5" cy="1" r="0.9"><stop offset="0" stop-color="#ffb02e"/><stop offset="0.35" stop-color="#ff4d12"/><stop offset="1" stop-color="#4a1409" stop-opacity="0"/></radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e989f"/><stop offset="0.5" stop-color="#e7edf0"/><stop offset="1" stop-color="#7c858b"/></linearGradient>
      </defs>
      <rect width="${w}" height="${SURF + 10}" fill="url(#sky)"/>
      <circle cx="${w * 0.8}" cy="46" r="20" fill="#fff1d2"/>
      <path d="M0 ${SURF - 18} Q ${w * 0.2} ${SURF - 46} ${w * 0.45} ${SURF - 20} T ${w} ${SURF - 30} V ${SURF + 4} H 0 Z" fill="#b5653a" opacity="0.55"/>`;

    // Rock layers, each a wavy band that runs down to the bottom.
    LAYERS.forEach((L, i) => {
      const y0 = yFor(L.top);
      const top = i === 0 ? wave(SURF, 2, 0) : wave(y0, 7, i * 1.7);
      s += `<path d="M0,${H} L${top.join(" L")} L${w + 20},${H} Z" fill="${L.color}"/>`;
      const y1 = i + 1 < LAYERS.length ? yFor(LAYERS[i + 1].top) : H;
      const n = Math.round(((y1 - y0) * w) / 1400);
      for (let k = 0; k < n; k++) {
        const x = rand() * w, y = y0 + 10 + rand() * (y1 - y0 - 16);
        const r = rand();
        if (L.deco === "roots" && y < y0 + 14) {
          s += `<path d="M${x} ${SURF} q ${(r - 0.5) * 12} 8 ${(r - 0.5) * 6} 14" stroke="#2c1a12" stroke-width="1.5" fill="none"/>`;
        } else if (L.deco === "pebbles" || L.deco === "roots") {
          s += `<ellipse cx="${x}" cy="${y}" rx="${2 + r * 4}" ry="${1.5 + r * 2.5}" fill="${shade(L.color, r > 0.5 ? 0.25 : -0.3)}"/>`;
        } else if (L.deco === "bands") {
          s += `<path d="M${x - 20} ${y} q 20 ${(r - 0.5) * 6} 40 0" stroke="${shade(L.color, r > 0.5 ? 0.22 : -0.18)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        } else if (L.deco === "fossils" && r < 0.18) {
          s += `<g transform="translate(${x} ${y})" stroke="#9aa0b0" stroke-width="1.2" fill="none" opacity="0.8"><circle r="7"/><path d="M0 0 m3 0 a3 3 0 1 1 -3 -3 a5 5 0 0 1 5 5"/></g>`;
        } else if (L.deco === "fossils") {
          s += `<path d="M${x - 14} ${y} h 28" stroke="${shade(L.color, -0.25)}" stroke-width="1.5"/>`;
        } else if (L.deco === "speckle") {
          s += `<circle cx="${x}" cy="${y}" r="${1 + r * 2}" fill="${r > 0.6 ? "#e8b9b0" : r > 0.3 ? "#2e2a2e" : "#d9d4d0"}"/>`;
        } else if (L.deco === "crystals" && r < 0.25) {
          s += `<path d="M${x} ${y} l3 -9 l3 9 z M${x + 5} ${y} l2 -6 l2 6 z" fill="#5d6e89" opacity="0.85"/>`;
        } else if (L.deco === "crystals") {
          s += `<path d="M${x} ${y} v 12" stroke="#1a191e" stroke-width="2"/>`;
        }
      }
      if (L.deco === "magma") {
        s += `<rect x="0" y="${y0 - 10}" width="${w}" height="${H - y0 + 10}" fill="url(#glow)" opacity="0.95"/>`;
        for (let k = 0; k < 8; k++) {
          s += `<circle cx="${rand() * w}" cy="${y0 + 40 + rand() * (H - y0 - 50)}" r="${2 + rand() * 4}" fill="#ffd36b" opacity="0.8"/>`;
        }
      }
      // Layer name, labeled in place on the right.
      if (i > 0) {
        s += `<text x="${w - 12}" y="${y0 + 26}" text-anchor="end" font-family="Archivo, system-ui, sans-serif" font-weight="700" font-size="13" fill="rgba(255,248,235,0.85)">${esc(L.name)}</text>`;
      }
    });

    // Depth scale on the left.
    for (let m = 1000; m <= 7000; m += 1000) {
      const y = yFor(m);
      s += `<path d="M0 ${y} h 12" stroke="rgba(255,248,235,0.6)" stroke-width="2"/>
        <text x="16" y="${y + 4}" font-family="Archivo, system-ui, sans-serif" font-weight="700" font-size="12" fill="rgba(255,248,235,0.7)">${fmt(m)} m</text>`;
    }

    // Grass edge and the drilling rig at the surface.
    s += `<path d="M0 ${SURF} H ${w}" stroke="#6f8f3a" stroke-width="5"/>
      <g fill="none" stroke="#2a1b14" stroke-width="3" stroke-linejoin="round">
        <path d="M${cx - 24} ${SURF} L${cx - 6} ${SURF - 78} H${cx + 6} L${cx + 24} ${SURF}"/>
        <path d="M${cx - 19} ${SURF - 20} H${cx + 19} M${cx - 14} ${SURF - 42} H${cx + 14} M${cx - 10} ${SURF - 62} H${cx + 10} M${cx - 19} ${SURF - 20} L${cx + 14} ${SURF - 42} M${cx + 19} ${SURF - 20} L${cx - 14} ${SURF - 42} M${cx - 14} ${SURF - 42} L${cx + 10} ${SURF - 62} M${cx + 14} ${SURF - 42} L${cx - 10} ${SURF - 62}"/>
      </g>
      <rect x="${cx - 9}" y="${SURF - 86}" width="18" height="9" rx="2" fill="#2a1b14"/>
      <rect x="${cx - 64}" y="${SURF - 26}" width="34" height="26" rx="2" fill="#2a1b14"/>
      <rect x="${cx - 58}" y="${SURF - 20}" width="9" height="8" fill="#ffd36b"/>
      <path d="M${cx + 30} ${SURF} v -12 h 22 v 12" fill="#3b2a22"/>
      <g id="shaftG"></g>
      <g id="gemsG"></g>
      <g id="bitG"></g>
    </svg>`;

    coreInner.innerHTML = s;
    view.w = w;
    view.cx = cx;
    view.H = H;
    renderGems();
    renderDrill(view.depth, 0);
  }

  function renderDrill(m, spin) {
    const svg = coreInner.firstElementChild;
    if (!svg) return;
    const cx = view.cx;
    const y = yFor(m);
    svg.querySelector("#shaftG").innerHTML =
      `<path d="M${cx} ${SURF - 80} V ${y - 6}" stroke="#14100e" stroke-width="7"/>
       <path d="M${cx} ${SURF - 80} V ${y - 6}" stroke="url(#steel)" stroke-width="4"/>`;
    const tilt = Math.sin(spin) * 3;
    svg.querySelector("#bitG").innerHTML =
      `<g transform="translate(${cx} ${y}) rotate(${tilt.toFixed(1)})">
        <rect x="-8" y="-12" width="16" height="9" rx="2" fill="#4e5559"/>
        <path d="M-10 -4 H10 L0 22 Z" fill="url(#steel)" stroke="#2b3134" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M-7 2 L5 6 M-5 8 L4 11 M-3 14 L2 16" stroke="#2b3134" stroke-width="1.4"/>
      </g>`;
    // Keep the drill bit in view.
    const ph = core.clientHeight;
    const off = Math.max(0, Math.min(view.H - ph, y - ph * 0.45));
    coreInner.style.transform = `translateY(${-off}px)`;
    $("depthNum").textContent = fmt(m) + " m";
    $("layerName").textContent = layerAt(m);
  }

  function renderGems() {
    const svg = coreInner.firstElementChild;
    if (!svg) return;
    svg.querySelector("#gemsG").innerHTML = view.gems.map((g, i) => {
      const x = view.cx + (i % 2 ? -34 : 34);
      return `<g transform="translate(${x - 12} ${yFor(g.m) - 12})">${gemSVG(g.tier, 24).replace('class="gem" ', "")}</g>`;
    }).join("");
  }

  function setDepth(m, animate) {
    cancelAnimationFrame(view.anim);
    const from = view.depth;
    view.depth = m;
    if (!animate || reduceMotion || from === m) { renderDrill(m, 0); return; }
    const t0 = performance.now(), dur = 1300;
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      renderDrill(from + (m - from) * e, t < 1 ? now / 40 : 0);
      if (t < 1) view.anim = requestAnimationFrame(step);
    };
    view.anim = requestAnimationFrame(step);
  }

  function setScene(results, animate) {
    let m = 0;
    view.gems = [];
    results.forEach((r) => {
      m += r.pts * M_PER_PT;
      if (r.tier >= 0) view.gems.push({ m, tier: r.tier });
    });
    renderGems();
    setDepth(m, animate);
  }

  const coreObserver = new ResizeObserver(() => drawCore());
  coreObserver.observe(core);

  // ---------- Screens ----------
  const screens = { home: $("screenHome"), game: $("screenGame"), end: $("screenEnd") };
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => el.classList.toggle("hidden", k !== name));
    window.scrollTo(0, 0);
  }

  // ---------- Home ----------
  $("gemLegend").innerHTML = TIERS.slice().reverse().map((t) =>
    `<li>${gemSVG(TIERS.indexOf(t), 24)}<b>${t.name}</b><span class="why">${t.why}</span><span class="pts">${t.pts} pts</span></li>`
  ).join("") + `<li>${gemSVG(-1, 24)}<b>Nothing</b><span class="why">Out of time or passed</span><span class="pts">0 pts</span></li>`;

  function computeStats() {
    const days = Object.keys(store.days).map(Number);
    const depths = days.map((d) => store.days[d].score * M_PER_PT);
    const played = days.length;
    const best = played ? Math.max(...depths) : 0;
    const avg = played ? depths.reduce((a, b) => a + b, 0) / played : 0;
    let streak = 0;
    const today = dayNumber();
    let d = store.days[today] ? today : today - 1;
    while (store.days[d]) { streak++; d--; }
    return { played, best, avg, streak };
  }

  function renderHome() {
    const today = dayNumber();
    $("dayTag").textContent = `Dig #${today}`;
    const done = store.days[today];
    const inProgress = store.progress && store.progress.day === today;
    $("playDaily").textContent = done ? "See today's dig log" : inProgress ? "Resume today's dig" : "Start today's dig";
    $("dailyNote").textContent = done
      ? `You reached ${fmt(done.score * M_PER_PT)} m today. A new dig opens at midnight.`
      : "Everyone gets the same seven prompts today.";
    const s = computeStats();
    $("stats").innerHTML = [
      [s.played, "Digs"], [fmt(s.avg), "Avg m"], [fmt(s.best), "Best m"], [s.streak, "Streak"],
    ].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
    setScene(done ? done.results : [], false);
    show("home");
  }

  // ---------- Game ----------
  let game = null;
  let timerId = null;
  const totalPts = () => game.results.reduce((a, r) => a + r.pts, 0);

  function startGame(mode) {
    const today = dayNumber();
    if (mode === "daily") {
      if (store.days[today]) { renderEnd(store.days[today], "daily", today); return; }
      const prog = store.progress && store.progress.day === today ? store.progress : null;
      game = prog
        ? { mode, day: today, picks: prog.picks, round: prog.round, results: prog.results }
        : { mode, day: today, picks: dailyPrompts(today), round: 0, results: [] };
      // Leaving mid-prompt counts that prompt as nothing, so a reload can't buy more time.
      if (prog && prog.inRound) {
        game.results.push({ q: window.OUTLIER_PROMPTS[game.picks[game.round]].q, answer: null, tier: -1, pts: 0 });
        game.round++;
      }
    } else {
      game = { mode, day: today, picks: practicePrompts(), round: 0, results: [] };
    }
    setScene(game.results, false);
    if (game.round >= ROUNDS) { finish(); return; }
    show("game");
    startRound();
  }

  function persistProgress(inRound) {
    if (game.mode !== "daily") return;
    store.progress = { day: game.day, picks: game.picks, round: game.round, results: game.results, inRound };
    save();
  }

  function startRound() {
    const prompt = window.OUTLIER_PROMPTS[game.picks[game.round]];
    game.prompt = prompt;
    game.index = buildIndex(prompt);
    game.locked = false;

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
    persistProgress(true);

    game.deadline = performance.now() + SECONDS * 1000;
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 100);
    input.focus({ preventScroll: true });
  }

  function tick() {
    const left = Math.max(0, game.deadline - performance.now());
    $("timerNum").textContent = Math.ceil(left / 1000);
    $("timerNum").classList.toggle("low", left <= 5000);
    $("timerFill").style.transform = `scaleX(${left / (SECONDS * 1000)})`;
    if (left <= 0) endRound(null, "time");
  }

  function onGuess(e) {
    e.preventDefault();
    if (game.locked) return;
    const input = $("guessInput");
    const raw = input.value.trim();
    if (!raw) return;
    const hit = match(game.index, raw);
    if (hit) { endRound(hit); return; }
    // Not a recognized answer: it doesn't use up your one answer, so try again.
    const fb = $("feedback");
    fb.className = "feedback bad";
    fb.textContent = `No match for "${raw}". Try another answer.`;
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    input.select();
  }

  function endRound(hit, why) {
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
    setScene(game.results, true);

    $("resultBox").innerHTML = hit
      ? `${gemSVG(tier, 48)}<div class="what"><span class="ans">${esc(hit.display)}</span><span class="tier" style="color:${TIERS[tier].color}">${TIERS[tier].name} · ${TIERS[tier].why.toLowerCase()}</span></div><span class="gain">+${fmt(pts * M_PER_PT)} m</span>`
      : `${gemSVG(-1, 48)}<div class="what"><span class="ans miss">${why === "time" ? "Out of time" : "Passed"}</span><span class="tier">The drill didn't move</span></div><span class="gain">+0 m</span>`;

    // Some of the rarest answers you could have given.
    const rare = [];
    for (let t = TIERS.length - 1; t >= 0 && rare.length < 4; t--) {
      const pool = game.index.answers.filter((a) => a.tier === t && (!hit || a.display !== hit.display));
      shuffled(pool.length, Math.random).slice(0, 4 - rare.length).forEach((i) => rare.push(pool[i]));
    }
    const common = game.index.answers.filter((a) => a.tier === 0).slice(0, 3);
    $("othersBox").innerHTML =
      `<p>Rare answers you could have used:</p><div class="picks">${rare.map((a) => `<span class="chip">${gemSVG(a.tier, 18)}${esc(a.display)}</span>`).join("")}</div>` +
      `<p>What most people say: ${common.map((a) => esc(a.display)).join(", ")}. ${game.index.answers.length} answers accepted.</p>`;

    $("nextBtn").textContent = game.round >= ROUNDS ? "See your dig log" : "Next prompt";
    $("reveal").classList.remove("hidden");
    $("nextBtn").focus({ preventScroll: true });
  }

  function finish() {
    const record = { score: totalPts(), results: game.results };
    if (game.mode === "daily") {
      store.days[game.day] = record;
      store.progress = null;
      save();
    }
    renderEnd(record, game.mode, game.day);
  }

  // ---------- End ----------
  function rankFor(m) {
    let r = RANKS[0][1];
    for (const [min, name] of RANKS) if (m >= min) r = name;
    return r;
  }

  let endRecord = null;
  function drawCurve() {
    const el = $("curve");
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !endRecord) return;
    const padL = 54, padR = 14, padT = 10, padB = 22;
    const iw = w - padL - padR, ih = h - padT - padB;
    // Scale to the dig's own depth (at least 3,500 m) so the curve isn't squashed flat.
    const axis = Math.min(MAX_M, Math.max(3500, Math.ceil((endRecord.score * M_PER_PT) / 1000) * 1000));
    let m = 0;
    const pts = [{ x: padL, y: padT, tier: null }];
    endRecord.results.forEach((r, i) => {
      m += r.pts * M_PER_PT;
      pts.push({ x: padL + ((i + 1) / ROUNDS) * iw, y: padT + (m / axis) * ih, tier: r.tier });
    });
    const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L");
    const last = pts[pts.length - 1];
    let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect x="${padL}" y="${padT}" width="${iw}" height="${ih}" rx="6" fill="#22170f"/>
      <path d="M${padL},${padT} L${line} L${last.x},${padT} Z" fill="#8e4b2e" opacity="0.55"/>
      <path d="M${line}" fill="none" stroke="#ff6a1f" stroke-width="3" stroke-linejoin="round"/>
      <text x="${padL - 8}" y="${padT + 10}" text-anchor="end" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">0 m</text>
      <text x="${padL - 8}" y="${padT + ih}" text-anchor="end" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">${fmt(axis)} m</text>`;
    pts.slice(1).forEach((p, i) => {
      s += `<circle cx="${p.x}" cy="${p.y}" r="5" fill="${p.tier >= 0 ? TIERS[p.tier].color : "#3a302b"}" stroke="#1c130f" stroke-width="2"/>
        <text x="${p.x}" y="${h - 5}" text-anchor="middle" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">${i + 1}</text>`;
    });
    el.innerHTML = s + "</svg>";
  }
  const curveObserver = new ResizeObserver(() => drawCurve());
  curveObserver.observe($("curve"));

  let shareText = "";
  function renderEnd(record, mode, day) {
    endRecord = record;
    const m = record.score * M_PER_PT;
    $("endLabel").textContent = mode === "daily" ? `Dig #${day} log` : "Practice dig log";
    $("endDepth").textContent = fmt(m);
    $("endPts").textContent = record.score;
    $("endRank").textContent = rankFor(m);
    $("endLog").innerHTML = record.results.map((r) =>
      `<li><span class="q">${esc(r.q)}</span><span class="a">${r.answer ? esc(r.answer) : "No answer"}</span> ${chip(r.tier)} <span class="p">+${fmt(r.pts * M_PER_PT)} m</span></li>`
    ).join("");
    const row = record.results.map((r) => (r.tier < 0 ? MISS_EMOJI : TIERS[r.tier].emoji)).join("");
    shareText = `Core Sample ${mode === "daily" ? "#" + day : "practice"}: ${fmt(m)} m ⛏️\n${row}\n${rankFor(m)}`;
    $("shareNote").textContent = "";
    $("dayTag").textContent = `Dig #${day}`;
    setScene(record.results, false);
    show("end");
    drawCurve();
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(shareText);
      $("shareNote").textContent = "Copied. Paste it anywhere.";
    } catch {
      $("shareNote").textContent = shareText;
    }
  }

  // ---------- Wire up ----------
  let leaveArmed = 0;
  $("homeBtn").addEventListener("click", () => {
    if (game && !game.locked && !screens.game.classList.contains("hidden")) {
      // Two taps to leave mid-prompt, since leaving counts it as nothing.
      if (Date.now() - leaveArmed > 3000) {
        leaveArmed = Date.now();
        const fb = $("feedback");
        fb.className = "feedback bad";
        fb.textContent = "Tap Core Sample again to leave. This prompt will score 0.";
        return;
      }
      leaveArmed = 0;
      if (game.mode === "daily") {
        clearInterval(timerId);
        game.results.push({ q: game.prompt.q, answer: null, tier: -1, pts: 0 });
        game.round++;
        persistProgress(false);
        if (game.round >= ROUNDS) { finish(); return; }
      }
    }
    clearInterval(timerId);
    renderHome();
  });
  $("playDaily").addEventListener("click", () => startGame("daily"));
  $("playPractice").addEventListener("click", () => startGame("practice"));
  $("againBtn").addEventListener("click", () => startGame("practice"));
  $("guessForm").addEventListener("submit", onGuess);
  $("giveUp").addEventListener("click", () => endRound(null, "pass"));
  $("nextBtn").addEventListener("click", () => (game.round >= ROUNDS ? finish() : startRound()));
  $("shareBtn").addEventListener("click", share);

  // Exposed for tests.
  window.CORE_TEST = { norm, match, buildIndex, dailyPrompts, dayNumber };

  drawCore();
  renderHome();
})();
