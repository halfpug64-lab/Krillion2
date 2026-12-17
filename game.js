(() => {
  "use strict";

  // ---------- Config ----------
  const ROUNDS = 7;
  const SECONDS = 25;
  const M_PER_PT = 10;                    // every point drills 10 m
  const MAX_M = ROUNDS * 100 * M_PER_PT;  // 7,000 m for a perfect dig
  const TIERS = [
    { name: "Pebble",   pts: 10,  color: "#a39383", why: "Everyone says it",       emoji: "🟫" },
    { name: "Quartz",   pts: 30,  color: "#f3e7e1", why: "A lot of people say it", emoji: "⬜" },
    { name: "Amethyst", pts: 45,  color: "#b07cff", why: "Takes some thought",     emoji: "🟪" },
    { name: "Emerald",  pts: 60,  color: "#2fd07a", why: "Most people miss it",    emoji: "🟩" },
    { name: "Ruby",     pts: 85,  color: "#ff3d5e", why: "A deep cut",             emoji: "🟥" },
    { name: "Diamond",  pts: 100, color: "#86e8ff", why: "Almost nobody says it",  emoji: "💎" },
  ];
  const MISS_EMOJI = "⬛";
  const LAYERS = [
    { name: "Topsoil",      top: 0,    color: "#4a2f22", deco: "roots" },
    { name: "Clay",         top: 150,  color: "#8e4b2e", deco: "pebbles" },
    { name: "Sandstone",    top: 1000, color: "#c48a4c", deco: "bands" },
    { name: "Shale",        top: 2200, color: "#4d5160", deco: "fossils" },
    { name: "Granite",      top: 3600, color: "#80737a", deco: "speckle" },
    { name: "Basalt",       top: 5200, color: "#26252b", deco: "crystals" },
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
  if (store.sound === undefined) store.sound = true;

  // ---------- Helpers ----------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("en-US");
  const reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const rnd = (a, b) => a + Math.random() * (b - a);

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
      Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
    return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  // Counts a number up inside an element.
  function countUp(el, to, dur, format = fmt, delay = 0) {
    if (reduceMotion) { el.textContent = format(to); return; }
    const t0 = performance.now() + delay;
    el.textContent = format(0);
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - t0) / dur));
      el.textContent = format(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // A faceted gem, drawn in the tier's color.
  function gemSVG(tier, size = 24, cls = "gem") {
    if (tier < 0) {
      return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 15 L8 8 L15 6 L20 11 L18 18 L9 20 Z" fill="#3a302b" stroke="#1a1310" stroke-width="1.5"/>
        <path d="M8 8 L11 13 L20 11 M11 13 L9 20" stroke="#1a1310" stroke-width="1" fill="none"/></svg>`;
    }
    const c = TIERS[tier].color, d = shade(c, -0.45), l = shade(c, 0.55);
    return `<svg class="${cls} t${tier}" style="color:${c}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 9 L7.5 3.5 H16.5 L21 9 L12 21.5 Z" fill="${c}" stroke="${d}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M3 9 H21 M7.5 3.5 L9.5 9 L12 21.5 M16.5 3.5 L14.5 9 L12 21.5 M9.5 9 L12 3.5 L14.5 9" stroke="${d}" stroke-width="0.9" fill="none" stroke-linejoin="round"/>
      <path d="M7.5 3.5 L9.5 9 H3 Z" fill="${l}" opacity="0.7"/></svg>`;
  }
  const chip = (tier) => tier < 0
    ? `<span class="chip">${gemSVG(-1, 18)}Nothing</span>`
    : `<span class="chip">${gemSVG(tier, 18)}${TIERS[tier].name}</span>`;

  function layerIndex(m) {
    if (m <= 0) return -1;
    let idx = 0;
    LAYERS.forEach((L, i) => { if (m >= L.top) idx = i; });
    return idx;
  }
  const layerName = (m) => (m <= 0 ? "Surface" : LAYERS[layerIndex(m)].name);

  // ================= Sound (made in code, no files) =================
  const Sound = {
    ctx: null,
    unlock() {
      if (!store.sound) return;
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.5;
          this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
      } catch {}
    },
    ok() { return store.sound && this.ctx && this.ctx.state === "running"; },
    tone(freq, dur, { type = "sine", vol = 0.3, at = 0, to = null } = {}) {
      if (!this.ok()) return;
      const t = this.ctx.currentTime + at;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + dur + 0.05);
    },
    noise(dur, { vol = 0.3, freq = 800, q = 0.8, at = 0, sweepTo = null, type = "lowpass" } = {}) {
      if (!this.ok()) return null;
      const t = this.ctx.currentTime + at;
      const len = Math.ceil(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
      g.gain.setValueAtTime(vol, t + Math.max(0.05, dur - 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(this.master);
      src.start(t);
      return src;
    },
    drill(dur) {
      this.noise(dur, { vol: 0.35, freq: 260, q: 1.5 });
      this.noise(dur, { vol: 0.08, freq: 2400, q: 2, type: "bandpass" });
      this.tone(52, dur, { type: "sawtooth", vol: 0.06, to: 46 });
    },
    thump() { this.tone(90, 0.35, { vol: 0.5, to: 40 }); this.noise(0.25, { vol: 0.2, freq: 400 }); },
    tick(low) { this.tone(low ? 1250 : 900, 0.05, { type: "square", vol: 0.06 }); },
    wrong() { this.tone(180, 0.22, { type: "sawtooth", vol: 0.12, to: 90 }); },
    whoosh() { this.noise(0.35, { vol: 0.12, freq: 300, sweepTo: 3000, type: "bandpass", q: 1.2 }); },
    count(go) { this.tone(go ? 880 : 520, go ? 0.35 : 0.14, { type: "triangle", vol: 0.22 }); },
    gem(tier) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
      for (let i = 0; i <= tier + 1; i++) this.tone(notes[i], 0.5, { type: "triangle", vol: 0.16, at: i * 0.07 });
      if (tier >= 4) for (let i = 0; i < 6; i++) this.tone(2093 + i * 180, 0.25, { vol: 0.05, at: 0.35 + i * 0.05 });
    },
    miss() { this.tone(330, 0.25, { type: "triangle", vol: 0.15, to: 260 }); this.tone(247, 0.45, { type: "triangle", vol: 0.15, at: 0.2, to: 180 }); },
    fizzle() { this.noise(0.5, { vol: 0.18, freq: 3000, sweepTo: 200, type: "bandpass" }); },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.6, { type: "triangle", vol: 0.15, at: i * 0.12 }));
      [523.25, 659.25, 783.99].forEach((f) => this.tone(f, 1.2, { type: "sine", vol: 0.08, at: 0.5 }));
    },
  };

  const SPEAKER_ON = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
  const SPEAKER_OFF = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`;
  function renderSoundBtn() {
    const b = $("soundBtn");
    b.innerHTML = store.sound ? SPEAKER_ON : SPEAKER_OFF;
    b.setAttribute("aria-pressed", String(store.sound));
    b.setAttribute("aria-label", store.sound ? "Sound on" : "Sound off");
  }

  // ================= Particles (one canvas over the page) =================
  const fx = $("fx");
  const fxc = fx.getContext("2d");
  let dpr = 1;
  const parts = [];
  function sizeFx() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    fx.width = Math.round(innerWidth * dpr);
    fx.height = Math.round(innerHeight * dpr);
  }
  sizeFx();
  addEventListener("resize", sizeFx);

  function emit(p) {
    if (reduceMotion || parts.length > 420) return;
    parts.push(Object.assign({ vx: 0, vy: 0, g: 0, rot: 0, vr: 0, life: 1, size: 3, drag: 0.99, world: false }, p, { max: p.life || 1 }));
  }

  function drawGemShape(c, s) {
    c.beginPath();
    c.moveTo(-s, -s * 0.35); c.lineTo(-s * 0.5, -s); c.lineTo(s * 0.5, -s); c.lineTo(s, -s * 0.35); c.lineTo(0, s);
    c.closePath();
  }

  function stepParts(dt, coreRect) {
    const c = fxc;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    const offX = coreRect.left + core.clientLeft;
    const offY = coreRect.top + core.clientTop - view.off + view.shakeY;

    for (let pass = 0; pass < 2; pass++) {
      const world = pass === 0;
      c.save();
      if (world) {
        c.beginPath();
        c.rect(offX, coreRect.top + core.clientTop, core.clientWidth, core.clientHeight);
        c.clip();
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.world !== world) continue;
        p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.vy += p.g * dt;
        p.vx *= p.drag; p.vy *= p.drag;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const k = p.life / p.max;
        const x = world ? offX + p.x + view.shakeX : p.x;
        const y = world ? offY + p.y : p.y;
        c.save();
        c.translate(x, y);
        c.rotate(p.rot);
        c.fillStyle = p.color;
        c.strokeStyle = p.color;
        switch (p.kind) {
          case "dust":
            c.globalAlpha = k * 0.85;
            c.beginPath(); c.arc(0, 0, p.size * (1.4 - k * 0.4), 0, 6.283); c.fill();
            break;
          case "smoke":
            c.globalAlpha = k * 0.35;
            c.beginPath(); c.arc(0, 0, p.size * (2.2 - k * 1.2), 0, 6.283); c.fill();
            break;
          case "chunk":
            c.globalAlpha = Math.min(1, k * 2);
            c.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
            break;
          case "shard":
            c.globalAlpha = Math.min(1, k * 1.8);
            drawGemShape(c, p.size); c.fill();
            c.globalAlpha *= 0.6; c.strokeStyle = "#fff"; c.lineWidth = 1; c.stroke();
            break;
          case "spark": {
            c.globalAlpha = Math.sin(k * Math.PI);
            const s = p.size * (0.6 + Math.sin(k * Math.PI) * 0.6);
            c.beginPath();
            c.moveTo(0, -s); c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s);
            c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s);
            c.fill();
            break;
          }
          case "ring":
            c.globalAlpha = k;
            c.lineWidth = 3 * k + 0.5;
            c.beginPath(); c.arc(0, 0, p.size * (1 - k) + 4, 0, 6.283); c.stroke();
            break;
          case "bubble":
            c.globalAlpha = Math.min(1, k * 2) * 0.9;
            c.lineWidth = 1.5;
            c.beginPath(); c.arc(0, 0, p.size, 0, 6.283); c.stroke();
            c.globalAlpha *= 0.35; c.fill();
            break;
          case "ember":
            c.globalAlpha = k;
            c.shadowColor = "#ff8a2a"; c.shadowBlur = 8;
            c.beginPath(); c.arc(0, 0, p.size, 0, 6.283); c.fill();
            break;
          case "confetti":
            c.globalAlpha = Math.min(1, k * 3);
            c.scale(1, Math.cos(p.rot * 3));
            c.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
            break;
        }
        c.restore();
      }
      c.restore();
    }
  }

  // Bursts in page (viewport) coordinates, used for the UI.
  function burstAt(x, y, tier, count = 26) {
    const color = TIERS[tier].color;
    for (let i = 0; i < count; i++) {
      const a = rnd(0, 6.283), sp = rnd(120, 420);
      emit({ kind: i % 3 ? "shard" : "spark", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g: 600, drag: 0.97,
        size: rnd(3, 7), color: i % 4 ? color : "#ffffff", life: rnd(0.6, 1.1), rot: rnd(0, 6), vr: rnd(-8, 8) });
    }
    emit({ kind: "ring", x, y, size: 70, color, life: 0.55 });
  }

  function confetti(tier) {
    const colors = [TIERS[tier].color, "#ffffff", "#ffd36b", "#ff6a1f", shade(TIERS[tier].color, -0.3)];
    for (let i = 0; i < 140; i++) {
      emit({ kind: "confetti", x: rnd(0, innerWidth), y: rnd(-120, -10), vx: rnd(-60, 60), vy: rnd(80, 260), g: 120, drag: 0.995,
        size: rnd(4, 8), color: colors[i % colors.length], life: rnd(2.2, 3.6), rot: rnd(0, 6), vr: rnd(-6, 6) });
    }
  }

  // ================= The drill cross-section =================
  const core = $("core"), coreInner = $("coreInner");
  const SURF = 120;      // px of sky above ground
  const PX_PER_M = 0.12;
  const yFor = (m) => SURF + m * PX_PER_M;
  const view = {
    cur: 0, tween: null, gems: [], shown: 0, off: 0, shakeX: 0, shakeY: 0, shakeBoost: 0,
    spin: 0, drilling: false, layer: -1, w: 0, cx: 0, H: 0, clouds: [], els: null,
  };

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
        <clipPath id="bitClip"><path d="M-10 -4 H10 L0 22 Z"/></clipPath>
      </defs>
      <rect width="${w}" height="${SURF + 10}" fill="url(#sky)"/>
      <circle class="sun-glow" cx="${w * 0.8}" cy="46" r="30" fill="#fff1d2" opacity="0.5"/>
      <circle cx="${w * 0.8}" cy="46" r="20" fill="#fff1d2"/>
      <g id="cloudsG"></g>
      <path d="M0 ${SURF - 18} Q ${w * 0.2} ${SURF - 46} ${w * 0.45} ${SURF - 20} T ${w} ${SURF - 30} V ${SURF + 4} H 0 Z" fill="#b5653a" opacity="0.55"/>`;

    // Rock layers, each a wavy band running down to the bottom.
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
        s += `<rect class="magma-glow" x="0" y="${y0 - 10}" width="${w}" height="${H - y0 + 10}" fill="url(#glow)" opacity="0.95"/>`;
      }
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

    // Grass edge, shed with chimney, and the drilling rig.
    s += `<path d="M0 ${SURF} H ${w}" stroke="#6f8f3a" stroke-width="5"/>
      <g fill="none" stroke="#2a1b14" stroke-width="3" stroke-linejoin="round">
        <path d="M${cx - 24} ${SURF} L${cx - 6} ${SURF - 78} H${cx + 6} L${cx + 24} ${SURF}"/>
        <path d="M${cx - 19} ${SURF - 20} H${cx + 19} M${cx - 14} ${SURF - 42} H${cx + 14} M${cx - 10} ${SURF - 62} H${cx + 10} M${cx - 19} ${SURF - 20} L${cx + 14} ${SURF - 42} M${cx + 19} ${SURF - 20} L${cx - 14} ${SURF - 42} M${cx - 14} ${SURF - 42} L${cx + 10} ${SURF - 62} M${cx + 14} ${SURF - 42} L${cx - 10} ${SURF - 62}"/>
      </g>
      <rect x="${cx - 9}" y="${SURF - 86}" width="18" height="9" rx="2" fill="#2a1b14"/>
      <circle class="rig-light" cx="${cx}" cy="${SURF - 90}" r="3.5" fill="#ff3d2e"/>
      <rect x="${cx - 40}" y="${SURF - 38}" width="7" height="14" fill="#2a1b14"/>
      <rect x="${cx - 64}" y="${SURF - 26}" width="34" height="26" rx="2" fill="#2a1b14"/>
      <rect x="${cx - 58}" y="${SURF - 20}" width="9" height="8" fill="#ffd36b"/>
      <path d="M${cx + 30} ${SURF} v -12 h 22 v 12" fill="#3b2a22"/>
      <path id="shaftOuter" stroke="#14100e" stroke-width="7"/>
      <path id="shaftInner" stroke="url(#steel)" stroke-width="4"/>
      <g id="gemsG"></g>
      <g id="bit">
        <rect x="-8" y="-12" width="16" height="9" rx="2" fill="#4e5559"/>
        <path d="M-10 -4 H10 L0 22 Z" fill="url(#steel)" stroke="#2b3134" stroke-width="1.4" stroke-linejoin="round"/>
        <g clip-path="url(#bitClip)"><g id="bitStripes">
          ${[-12, -6, 0, 6, 12, 18, 24, 30].map((y) => `<path d="M-12 ${y} L12 ${y + 7}" stroke="#2b3134" stroke-width="1.6"/>`).join("")}
        </g></g>
      </g>
    </svg>`;

    coreInner.innerHTML = s;
    view.w = w;
    view.cx = cx;
    view.H = H;
    view.chimney = { x: cx - 36.5, y: SURF - 40 };
    const svg = coreInner.firstElementChild;
    view.els = {
      shaftO: svg.querySelector("#shaftOuter"), shaftI: svg.querySelector("#shaftInner"),
      bit: svg.querySelector("#bit"), stripes: svg.querySelector("#bitStripes"),
      gems: svg.querySelector("#gemsG"), clouds: svg.querySelector("#cloudsG"),
    };
    // A few clouds that drift across the sky.
    view.clouds = [0, 1, 2].map((i) => ({ x: (i * w) / 3 + rnd(0, 40), y: 22 + i * 18, s: 0.7 + i * 0.2, v: 6 + i * 3 }));
    view.els.clouds.innerHTML = view.clouds.map(() =>
      `<g><ellipse cx="0" cy="0" rx="22" ry="8" fill="#fff4e2" opacity="0.85"/><ellipse cx="-10" cy="-5" rx="11" ry="8" fill="#fff4e2" opacity="0.85"/><ellipse cx="9" cy="-6" rx="13" ry="9" fill="#fff4e2" opacity="0.85"/></g>`
    ).join("");
    view.cloudEls = [...view.els.clouds.children];
    renderGems(false);
    renderDrill();
  }

  function renderDrill() {
    if (!view.els) return;
    const { cx } = view;
    const y = yFor(view.cur);
    const d = `M${cx} ${SURF - 80} V ${y - 6}`;
    view.els.shaftO.setAttribute("d", d);
    view.els.shaftI.setAttribute("d", d);
    const wob = view.drilling ? Math.sin(view.spin * 7) * 2.5 : Math.sin(view.spin) * 1.2;
    view.els.bit.setAttribute("transform", `translate(${cx + (view.drilling ? rnd(-0.8, 0.8) : 0)} ${y}) rotate(${wob.toFixed(2)})`);
    view.els.stripes.setAttribute("transform", `translate(0 ${-((view.spin * 6) % 6).toFixed(2)})`);
    view.cloudEls.forEach((el, i) => {
      const c = view.clouds[i];
      el.setAttribute("transform", `translate(${c.x.toFixed(1)} ${c.y}) scale(${c.s})`);
    });
    const ph = core.clientHeight;
    view.off = Math.max(0, Math.min(view.H - ph, y - ph * 0.45));
    coreInner.style.transform = `translate(${view.shakeX.toFixed(2)}px, ${(-view.off + view.shakeY).toFixed(2)}px)`;
    const txt = fmt(view.cur) + " m";
    if ($("depthNum").textContent !== txt) $("depthNum").textContent = txt;
    const ln = layerName(view.cur);
    if ($("layerName").textContent !== ln) $("layerName").textContent = ln;
  }

  // Gems sit beside the shaft at the depth they were found.
  function gemPos(i, m) { return { x: view.cx + (i % 2 ? -34 : 34), y: yFor(m) }; }
  function renderGems(popLast) {
    if (!view.els) return;
    view.els.gems.innerHTML = view.gems.slice(0, view.shown).map((g, i) => {
      const p = gemPos(i, g.m);
      const cls = popLast && i === view.shown - 1 ? "gem-pop" : "";
      return `<g transform="translate(${p.x - 12} ${p.y - 12})"><g class="${cls}">${gemSVG(g.tier, 24, "")}</g></g>`;
    }).join("");
  }

  // Gems burst out of the rock as the drill passes them.
  function revealGem(i) {
    view.shown = i + 1;
    renderGems(true);
    const g = view.gems[i];
    const p = gemPos(i, g.m);
    const color = TIERS[g.tier].color;
    for (let k = 0; k < 14; k++) {
      const a = rnd(0, 6.283), sp = rnd(60, 200);
      emit({ world: true, kind: k % 2 ? "shard" : "spark", x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 200, drag: 0.95,
        size: rnd(2, 4.5), color: k % 3 ? color : "#fff", life: rnd(0.5, 0.9), rot: rnd(0, 6), vr: rnd(-6, 6) });
    }
    emit({ world: true, kind: "ring", x: p.x, y: p.y, size: 34, color, life: 0.5 });
  }

  function showToast(text) {
    const t = $("toast");
    t.textContent = text;
    t.classList.remove("show");
    void t.offsetWidth;
    t.classList.add("show");
  }

  function floater(text) {
    const el = document.createElement("div");
    el.className = "floater";
    el.textContent = text;
    el.style.left = view.cx + 30 + "px";
    el.style.top = Math.max(20, yFor(view.cur) - view.off - 30) + "px";
    core.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  // Drill from the current depth to a new one.
  function drillTo(m, dur, onDone) {
    if (reduceMotion || m === view.cur) {
      view.cur = m;
      view.shown = view.gems.length;
      renderGems(false);
      renderDrill();
      onDone && onDone();
      return;
    }
    view.tween = { from: view.cur, to: m, t0: performance.now(), dur, onDone };
    view.layer = layerIndex(view.cur);
    view.drilling = true;
    Sound.drill(dur / 1000);
  }

  function setGems(results) {
    let m = 0;
    view.gems = [];
    results.forEach((r) => {
      m += r.pts * M_PER_PT;
      if (r.tier >= 0) view.gems.push({ m, tier: r.tier });
    });
    return m;
  }

  // Jump straight to a set of results with no animation.
  function placeScene(results) {
    view.tween = null;
    view.drilling = false;
    view.cur = setGems(results);
    view.shown = view.gems.length;
    renderGems(false);
    renderDrill();
  }

  // ================= Main animation loop =================
  let last = performance.now(), smokeT = 0, twinkleT = 0, magmaT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (view.tween) {
      const tw = view.tween;
      const t = Math.min(1, (now - tw.t0) / tw.dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      view.cur = tw.from + (tw.to - tw.from) * e;
      // Breaking into a new rock layer.
      const li = layerIndex(view.cur);
      if (li > view.layer) {
        view.layer = li;
        if (li > 0) {
          showToast(`Into the ${LAYERS[li].name.toLowerCase()}`);
          Sound.thump();
          view.shakeBoost = 7;
          for (let k = 0; k < 16; k++) {
            emit({ world: true, kind: "chunk", x: view.cx + rnd(-10, 10), y: yFor(view.cur) + 10, vx: rnd(-160, 160), vy: rnd(-220, -60), g: 500,
              size: rnd(3, 7), color: shade(LAYERS[li].color, rnd(-0.2, 0.3)), life: rnd(0.6, 1.1), rot: rnd(0, 6), vr: rnd(-10, 10) });
          }
        }
      }
      // Gems the drill has just passed.
      while (view.shown < view.gems.length && view.gems[view.shown].m <= view.cur + 0.5) revealGem(view.shown);
      // Dust and grit flying off the bit.
      const L = LAYERS[Math.max(0, layerIndex(view.cur))];
      for (let k = 0; k < 3; k++) {
        emit({ world: true, kind: k ? "dust" : "chunk", x: view.cx + rnd(-8, 8), y: yFor(view.cur) + rnd(8, 18),
          vx: rnd(-140, 140), vy: rnd(-160, -20), g: 380, drag: 0.96, size: rnd(1.5, 3.5),
          color: shade(L.color, rnd(-0.1, 0.45)), life: rnd(0.35, 0.8), rot: rnd(0, 6), vr: rnd(-8, 8) });
      }
      if (t >= 1) {
        view.tween = null;
        view.drilling = false;
        view.cur = tw.to;
        view.shakeBoost = Math.max(view.shakeBoost, 3);
        if (tw.onDone) tw.onDone();
      }
    }

    view.spin += dt * (view.drilling ? 28 : game && !game.locked ? 5 : 1.6);
    view.shakeBoost = Math.max(0, view.shakeBoost - dt * 14);
    const shake = reduceMotion ? 0 : (view.drilling ? 1.6 : 0) + view.shakeBoost;
    view.shakeX = shake ? rnd(-shake, shake) : 0;
    view.shakeY = shake ? rnd(-shake, shake) : 0;
    view.clouds.forEach((c) => { c.x += c.v * dt; if (c.x > view.w + 40) c.x = -40; });

    renderDrill();

    // Ambient life in the scene.
    if (!reduceMotion && view.els) {
      smokeT -= dt;
      if (smokeT <= 0 && view.off < SURF) {
        smokeT = 0.28;
        emit({ world: true, kind: "smoke", x: view.chimney.x + rnd(-1, 1), y: view.chimney.y, vx: rnd(4, 14), vy: rnd(-26, -16), size: rnd(3, 5), color: "#efe3d3", life: rnd(2, 2.8), drag: 1 });
      }
      twinkleT -= dt;
      if (twinkleT <= 0 && view.shown) {
        twinkleT = 0.35;
        const i = Math.floor(Math.random() * view.shown), g = view.gems[i], p = gemPos(i, g.m);
        emit({ world: true, kind: "spark", x: p.x + rnd(-9, 9), y: p.y + rnd(-9, 9), size: rnd(3, 5) + g.tier * 0.5, color: "#ffffff", life: 0.7 });
      }
      magmaT -= dt;
      const magmaY = yFor(LAYERS[LAYERS.length - 1].top);
      if (magmaT <= 0 && view.off + core.clientHeight > magmaY) {
        magmaT = 0.12;
        const kind = Math.random() < 0.5 ? "bubble" : "ember";
        emit({ world: true, kind, x: rnd(0, view.w), y: rnd(magmaY + 40, view.H), vx: rnd(-8, 8), vy: rnd(-50, -20), size: kind === "bubble" ? rnd(2, 5) : rnd(1, 2.2),
          color: kind === "bubble" ? "#ffcf5a" : "#ffb347", life: rnd(1.2, 2.2), drag: 1 });
      }
    }

    stepParts(dt, core.getBoundingClientRect());
    requestAnimationFrame(loop);
  }

  const coreObserver = new ResizeObserver(() => drawCore());
  coreObserver.observe(core);

  // ================= Screens =================
  const screens = { home: $("screenHome"), game: $("screenGame"), end: $("screenEnd") };
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle("hidden", k !== name);
      if (k === name) {
        [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 10)));
        el.classList.remove("enter");
        void el.offsetWidth;
        el.classList.add("enter");
      }
    });
    window.scrollTo(0, 0);
  }

  // ---------- Home ----------
  $("gemLegend").innerHTML = TIERS.slice().reverse().map((t, i) =>
    `<li style="--i:${i}">${gemSVG(TIERS.indexOf(t), 24)}<b>${t.name}</b><span class="why">${t.why}</span><span class="pts">${t.pts} pts</span></li>`
  ).join("") + `<li style="--i:6">${gemSVG(-1, 24)}<b>Nothing</b><span class="why">Out of time or passed</span><span class="pts">0 pts</span></li>`;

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
    $("stats").innerHTML = [[s.played, "Digs"], [s.avg, "Avg m"], [s.best, "Best m"], [s.streak, "Streak"]]
      .map(([, l]) => `<div><b>0</b><span>${l}</span></div>`).join("");
    [...$("stats").querySelectorAll("b")].forEach((b, i) => countUp(b, [s.played, s.avg, s.best, s.streak][i], 900, fmt, 300));
    placeScene(done ? done.results : []);
    show("home");
  }

  // ================= Game =================
  let game = null;
  let timerId = null;
  let countTimer = null;
  const totalPts = () => game.results.reduce((a, r) => a + r.pts, 0);

  function startGame(mode) {
    Sound.unlock();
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
    placeScene(game.results);
    if (game.round >= ROUNDS) { finish(); return; }
    show("game");
    countdown();
  }

  // 3, 2, 1 before the first prompt. The input is focused right away (inside the
  // tap) so the iPhone keyboard opens, but answers wait until the prompt shows.
  function countdown() {
    game.locked = true;
    clearInterval(timerId);
    const cd = $("countdown");
    $("roundLabel").textContent = `Prompt ${game.round + 1} of ${ROUNDS}`;
    $("promptText").textContent = "Get ready to drill";
    $("timerNum").textContent = SECONDS;
    $("timerFill").style.transform = "scaleX(1)";
    $("spark").classList.add("out");
    $("feedback").textContent = "";
    $("reveal").classList.add("hidden");
    $("giveUp").classList.add("hidden");
    const input = $("guessInput");
    input.value = "";
    input.disabled = false;
    input.focus({ preventScroll: true });
    if (reduceMotion) { startRound(); return; }
    cd.classList.remove("hidden");
    let n = 3;
    const stepCount = () => {
      if (n > 0) {
        cd.innerHTML = `<span>${n}</span>`;
        Sound.count(false);
        n--;
        countTimer = setTimeout(stepCount, 650);
      } else {
        cd.innerHTML = `<span>Drill!</span>`;
        Sound.count(true);
        countTimer = setTimeout(() => { cd.classList.add("hidden"); startRound(); }, 450);
      }
    };
    stepCount();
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
    game.lastSec = SECONDS;

    $("roundLabel").textContent = `Prompt ${game.round + 1} of ${ROUNDS}`;
    $("promptText").innerHTML = prompt.q.split(" ").map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
    $("feedback").textContent = "";
    $("feedback").className = "feedback";
    $("reveal").classList.add("hidden");
    $("reveal").classList.remove("in");
    $("giveUp").classList.remove("hidden");
    $("spark").classList.remove("out");
    document.querySelector(".fuse").classList.remove("low");
    const input = $("guessInput");
    input.value = "";
    input.disabled = false;
    $("guessForm").querySelector("button").disabled = false;
    persistProgress(true);
    Sound.whoosh();

    game.deadline = performance.now() + SECONDS * 1000;
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 50);
    input.focus({ preventScroll: true });
  }

  function tick() {
    const left = Math.max(0, game.deadline - performance.now());
    const frac = left / (SECONDS * 1000);
    const sec = Math.ceil(left / 1000);
    const low = left <= 5000;
    const num = $("timerNum");
    if (sec !== game.lastSec) {
      game.lastSec = sec;
      num.textContent = sec;
      if (low && sec > 0) {
        num.classList.remove("bump"); void num.offsetWidth; num.classList.add("bump");
        Sound.tick(true);
      }
    }
    num.classList.toggle("low", low);
    document.querySelector(".fuse").classList.toggle("low", low);
    $("timerFill").style.transform = `scaleX(${frac})`;
    $("spark").style.left = frac * 100 + "%";
    if (left <= 0) { Sound.fizzle(); endRound(null, "time"); }
  }

  function onGuess(e) {
    e.preventDefault();
    Sound.unlock();
    if (!game || game.locked) return;
    const input = $("guessInput");
    const raw = input.value.trim();
    if (!raw) return;
    const hit = match(game.index, raw);
    if (hit) { endRound(hit); return; }
    // Not a recognized answer: it doesn't use up your one answer, so try again.
    Sound.wrong();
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
    $("spark").classList.add("out");
    $("feedback").textContent = "";

    const tier = hit ? hit.tier : -1;
    const pts = hit ? TIERS[tier].pts : 0;
    game.results.push({ q: game.prompt.q, answer: hit ? hit.display : null, tier, pts });
    game.round++;
    persistProgress(false);

    // Drill down; the gem bursts out when the drill gets there.
    const target = setGems(game.results);
    view.shown = Math.min(view.shown, view.gems.length);
    if (hit) {
      drillTo(target, 900 + tier * 160, () => {
        floater(`+${fmt(pts * M_PER_PT)} m`);
        const rd = document.querySelector(".readout");
        rd.classList.remove("bump"); void rd.offsetWidth; rd.classList.add("bump");
      });
    }

    $("resultBox").innerHTML = hit
      ? `${gemSVG(tier, 52)}<div class="what"><span class="ans">${esc(hit.display)}</span><span class="tier" style="color:${TIERS[tier].color}">${TIERS[tier].name} · ${TIERS[tier].why.toLowerCase()}</span></div><span class="gain">+<span id="gainNum">0</span> m</span>`
      : `${gemSVG(-1, 52)}<div class="what"><span class="ans miss">${why === "time" ? "Out of time" : "Passed"}</span><span class="tier">The drill didn't move</span></div><span class="gain">+0 m</span>`;

    // Some of the rarest answers you could have given.
    const rare = [];
    for (let t = TIERS.length - 1; t >= 0 && rare.length < 4; t--) {
      const pool = game.index.answers.filter((a) => a.tier === t && (!hit || a.display !== hit.display));
      shuffled(pool.length, Math.random).slice(0, 4 - rare.length).forEach((i) => rare.push(pool[i]));
    }
    const common = game.index.answers.filter((a) => a.tier === 0).slice(0, 3);
    $("othersBox").innerHTML =
      `<p>Rare answers you could have used:</p><div class="picks">${rare.map((a, i) => `<span class="chip" style="--i:${i}">${gemSVG(a.tier, 18)}${esc(a.display)}</span>`).join("")}</div>` +
      `<p>What most people say: ${common.map((a) => esc(a.display)).join(", ")}. ${game.index.answers.length} answers accepted.</p>`;

    $("nextBtn").textContent = game.round >= ROUNDS ? "See your dig log" : "Next prompt";
    const rv = $("reveal");
    rv.classList.remove("hidden", "in");
    void rv.offsetWidth;
    rv.classList.add("in");
    $("nextBtn").focus({ preventScroll: true });

    if (hit) {
      countUp($("gainNum"), pts * M_PER_PT, 900, fmt, 250);
      Sound.gem(tier);
      requestAnimationFrame(() => {
        const g = $("resultBox").querySelector(".gem").getBoundingClientRect();
        burstAt(g.left + g.width / 2, g.top + g.height / 2, tier, 16 + tier * 6);
      });
      if (tier >= 4) confetti(tier);
    } else {
      Sound.miss();
    }
  }

  function finish() {
    const record = { score: totalPts(), results: game.results };
    if (game.mode === "daily") {
      store.days[game.day] = record;
      store.progress = null;
      save();
    }
    renderEnd(record, game.mode, game.day, true);
  }

  // ================= End =================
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
    const lastP = pts[pts.length - 1];
    let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect x="${padL}" y="${padT}" width="${iw}" height="${ih}" rx="6" fill="#22170f"/>
      <path class="area" d="M${padL},${padT} L${line} L${lastP.x},${padT} Z" fill="#8e4b2e"/>
      <path class="line" pathLength="1" d="M${line}" fill="none" stroke="#ff6a1f" stroke-width="3" stroke-linejoin="round"/>
      <text x="${padL - 8}" y="${padT + 10}" text-anchor="end" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">0 m</text>
      <text x="${padL - 8}" y="${padT + ih}" text-anchor="end" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">${fmt(axis)} m</text>`;
    pts.slice(1).forEach((p, i) => {
      s += `<circle class="dot" style="animation-delay:${(0.3 + ((i + 1) / ROUNDS) * 1.6).toFixed(2)}s" cx="${p.x}" cy="${p.y}" r="5" fill="${p.tier >= 0 ? TIERS[p.tier].color : "#3a302b"}" stroke="#1c130f" stroke-width="2"/>
        <text x="${p.x}" y="${h - 5}" text-anchor="middle" font-size="12" fill="#c4ab92" font-family="Archivo, system-ui">${i + 1}</text>`;
    });
    el.innerHTML = s + "</svg>";
  }
  let curveW = 0;
  const curveObserver = new ResizeObserver(() => {
    // Redraw only when the width really changes, so the draw-in animation isn't restarted.
    const w = $("curve").clientWidth;
    if (w && w !== curveW) { curveW = w; drawCurve(); }
  });
  curveObserver.observe($("curve"));

  let shareText = "";
  function renderEnd(record, mode, day, fresh) {
    endRecord = record;
    const m = record.score * M_PER_PT;
    $("endLabel").textContent = mode === "daily" ? `Dig #${day} log` : "Practice dig log";
    $("endRank").textContent = rankFor(m);
    const rank = document.querySelector(".rank");
    rank.classList.remove("stamp"); void rank.offsetWidth; rank.classList.add("stamp");
    $("endLog").innerHTML = record.results.map((r, i) =>
      `<li style="--i:${i}"><span class="q">${esc(r.q)}</span><span class="a">${r.answer ? esc(r.answer) : "No answer"}</span> ${chip(r.tier)} <span class="p">+${fmt(r.pts * M_PER_PT)} m</span></li>`
    ).join("");
    const row = record.results.map((r) => (r.tier < 0 ? MISS_EMOJI : TIERS[r.tier].emoji)).join("");
    shareText = `Core Sample ${mode === "daily" ? "#" + day : "practice"}: ${fmt(m)} m ⛏️\n${row}\n${rankFor(m)}`;
    $("shareNote").textContent = "";
    $("dayTag").textContent = mode === "daily" ? `Dig #${day}` : "Practice";
    show("end");
    curveW = $("curve").clientWidth;
    drawCurve();
    countUp($("endDepth"), m, 1800, fmt, 200);
    countUp($("endPts"), record.score, 1800, fmt, 200);

    // Replay the whole dig from the surface, gems bursting out on the way down.
    placeScene([]);
    setGems(record.results);
    view.shown = 0;
    if (m > 0) drillTo(m, 2400, () => { if (fresh) Sound.fanfare(); });
    else placeScene(record.results);
    if (fresh && record.score >= 500) setTimeout(() => confetti(5), 2500);
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(shareText);
      $("shareNote").textContent = "Copied. Paste it anywhere.";
    } catch {
      $("shareNote").textContent = shareText;
    }
  }

  // ================= Wire up =================
  let leaveArmed = 0;
  $("homeBtn").addEventListener("click", () => {
    const inPlay = game && !screens.game.classList.contains("hidden") && (!game.locked || countTimer);
    if (inPlay && game.prompt && !game.locked) {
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
    clearTimeout(countTimer); countTimer = null;
    $("countdown").classList.add("hidden");
    clearInterval(timerId);
    if (game) game.locked = true;
    renderHome();
  });
  $("soundBtn").addEventListener("click", () => {
    store.sound = !store.sound;
    save();
    renderSoundBtn();
    if (store.sound) { Sound.unlock(); Sound.count(true); }
  });
  $("playDaily").addEventListener("click", () => startGame("daily"));
  $("playPractice").addEventListener("click", () => startGame("practice"));
  $("againBtn").addEventListener("click", () => startGame("practice"));
  $("guessForm").addEventListener("submit", onGuess);
  $("giveUp").addEventListener("click", () => { Sound.unlock(); endRound(null, "pass"); });
  $("nextBtn").addEventListener("click", () => {
    Sound.unlock();
    if (game.round >= ROUNDS) { finish(); return; }
    // Snap any drilling still in progress, then go on.
    if (view.tween) { const tw = view.tween; view.tween = null; view.drilling = false; view.cur = tw.to; view.shown = view.gems.length; renderGems(false); tw.onDone = null; }
    startRound();
  });
  $("shareBtn").addEventListener("click", share);

  // Exposed for tests.
  window.CORE_TEST = { norm, match, buildIndex, dailyPrompts, dayNumber };

  renderSoundBtn();
  drawCore();
  renderHome();
  requestAnimationFrame(loop);
})();
