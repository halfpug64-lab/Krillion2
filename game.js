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
    { name: "Diamond",  pts: 100, color: "#86e8ff", why: "The rarest answer",        emoji: "💎" },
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
      .replace(/^(the|a|an|my|your|their|his|her|our) /, "");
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
    // The prompt's last word ("soup" in "Name a soup"), so "tomato soup" counts as "tomato".
    const tail = norm(prompt.q).split(" ").pop();
    return { answers, keys, tail };
  }

  function randomAnswer(index) {
    const tiers = [...new Set(index.answers.map((a) => a.tier))];
    const tier = tiers[Math.floor(Math.random() * tiers.length)];
    const pool = index.answers.filter((a) => a.tier === tier);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // For phrases with the same number of words, every word has to be close on its own,
  // so "their keys" can't pass for "their way" just because "their" matches.
  function wordsClose(a, b) {
    const wa = a.split(" "), wb = b.split(" ");
    if (wa.length !== wb.length || wa.length < 2) return true;
    return wa.every((w, i) => w === wb[i] || lev(w, wb[i], allowedTypos(Math.min(w.length, wb[i].length))) <= allowedTypos(Math.min(w.length, wb[i].length)));
  }

  function match(index, raw) {
    const g = norm(raw);
    if (!g) return null;
    const variants = new Set([g]);
    for (const end of [" " + index.tail, " " + index.tail + "s"]) {
      if (index.tail && g.endsWith(end) && g.length > end.length) variants.add(g.slice(0, -end.length));
    }
    for (const v of [...variants]) {
      if (v.endsWith("ies")) variants.add(v.slice(0, -3) + "y");
      if (v.endsWith("es")) variants.add(v.slice(0, -2));
      if (v.endsWith("s")) variants.add(v.slice(0, -1));
      variants.add(v + "s");
    }
    for (const v of variants) {
      const hit = index.keys.find((x) => x.k === v);
      if (hit) return hit.ans;
    }
    let best = null, bestD = Infinity;
    for (const v of variants) {
      for (const { k, ans } of index.keys) {
        const max = allowedTypos(Math.min(k.length, v.length));
        if (!max) continue;
        if (!wordsClose(v, k)) continue;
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
    heartbeat() { this.tone(62, 0.14, { vol: 0.7, to: 42 }); this.tone(56, 0.16, { vol: 0.5, at: 0.2, to: 38 }); },
    drum() { this.noise(0.16, { vol: 0.35, freq: 160, q: 2 }); this.tone(105, 0.18, { vol: 0.35, to: 55 }); },
    go() { this.tone(660, 0.1, { type: "triangle", vol: 0.2 }); this.tone(990, 0.3, { type: "triangle", vol: 0.22, at: 0.09 }); },
    crack() { this.noise(0.14, { vol: 0.4, freq: 2600, type: "highpass" }); this.tone(240, 0.09, { type: "square", vol: 0.07, to: 120 }); },
    impact(tier) {
      this.tone(78 - tier * 5, 0.55 + tier * 0.12, { vol: 0.7, to: 28 });
      this.noise(0.45 + tier * 0.1, { vol: 0.32, freq: 420 });
    },
    // A rising hum while the answer sinks; each line passed pushes it higher.
    riser() {
      if (!this.ok()) return { set() {}, stop() {} };
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator(), o2 = this.ctx.createOscillator();
      const f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
      o.type = "sawtooth"; o2.type = "sawtooth";
      o.frequency.value = 70; o2.frequency.value = 70.8;
      f.type = "lowpass"; f.frequency.value = 500; f.Q.value = 6;
      lfo.frequency.value = 7; lg.gain.value = 0.04;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.3);
      lfo.connect(lg).connect(g.gain);
      o.connect(f); o2.connect(f); f.connect(g).connect(this.master);
      [o, o2, lfo].forEach((x) => x.start(t));
      const ctx = this.ctx;
      return {
        set(level) {
          const n = ctx.currentTime;
          const fr = 70 * Math.pow(1.22, level);
          o.frequency.exponentialRampToValueAtTime(fr, n + 0.25);
          o2.frequency.exponentialRampToValueAtTime(fr * 1.012, n + 0.25);
          f.frequency.exponentialRampToValueAtTime(500 + level * 380, n + 0.25);
          lfo.frequency.setValueAtTime(7 + level * 2.5, n);
        },
        stop() {
          const n = ctx.currentTime;
          g.gain.cancelScheduledValues(n);
          g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), n);
          g.gain.exponentialRampToValueAtTime(0.0001, n + 0.15);
          [o, o2, lfo].forEach((x) => x.stop(n + 0.2));
        },
      };
    },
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
    const z = view.z;
    const offX = coreRect.left + view.tx + view.shakeX;
    const offY = coreRect.top + view.ty + view.shakeY;

    for (let pass = 0; pass < 2; pass++) {
      const world = pass === 0;
      c.save();
      if (world) {
        c.beginPath();
        c.rect(coreRect.left, coreRect.top, core.clientWidth, core.clientHeight);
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
        const x = world ? offX + p.x * z : p.x;
        const y = world ? offY + p.y * z : p.y;
        c.save();
        c.translate(x, y);
        if (world) c.scale(z, z);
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
            c.shadowColor = p.color; c.shadowBlur = 10;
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

  // ================= The drill scene (fills the screen) =================
  const core = $("core"), coreInner = $("coreInner");
  const SKY = 1400;      // px of sky above the ground, so the camera can sit low at the surface
  const PX_PER_M = 0.6;   // screen px per meter: sets how far apart the layers and gem lines sit
  const yFor = (m) => SKY + m * PX_PER_M;
  const SKY_STOPS = [[0, "#1b2340"], [0.62, "#b8604a"], [1, "#ffcf8f"]];
  const wideMQ = window.matchMedia("(min-width: 720px) and (orientation: landscape)");
  const view = {
    cur: 0, tween: null, gems: [], shown: 0, off: 0, anchor: null, shakeX: 0, shakeY: 0, shakeBoost: 0,
    spin: 0, drilling: false, layer: -1, w: 0, sceneW: 0, cx: 0, H: 0, clouds: [], els: null,
    chunk: null, screen: "home", edgeKey: "", z: 1, tx: 0, ty: 0, camY: null, top: 0, bottom: 0, suspense: false, riser: null, endLive: false, pivot: 0,
  };

  function mixHex(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  function skyAt(y) {
    const f = Math.max(0, Math.min(1, y / SKY));
    for (let i = 1; i < SKY_STOPS.length; i++) {
      const [f0, c0] = SKY_STOPS[i - 1], [f1, c1] = SKY_STOPS[i];
      if (f <= f1) return mixHex(c0, c1, (f - f0) / (f1 - f0));
    }
    return SKY_STOPS[SKY_STOPS.length - 1][1];
  }

  function drawCore() {
    const w = core.clientWidth;
    if (!w) return;
    const wide = wideMQ.matches;
    const mainLeft = document.querySelector("main").getBoundingClientRect().left;
    const sceneW = wide ? Math.max(260, Math.round(mainLeft - 10)) : w;
    const H = Math.round(yFor(BOTTOM_M));
    const rand = mulberry32(42);
    const cx = Math.round(sceneW * (sceneW < 520 ? 0.4 : 0.46));
    const wave = (y0, amp, ph) => {
      const pts = [];
      for (let x = 0; x <= w + 20; x += 20) pts.push(`${x},${(y0 + Math.sin(x / 55 + ph) * amp + (rand() - 0.5) * 3).toFixed(1)}`);
      return pts;
    };

    let s = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${SKY_STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>
        <radialGradient id="glow" cx="0.5" cy="1" r="0.9"><stop offset="0" stop-color="#ffb02e"/><stop offset="0.35" stop-color="#ff4d12"/><stop offset="1" stop-color="#4a1409" stop-opacity="0"/></radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e989f"/><stop offset="0.5" stop-color="#e7edf0"/><stop offset="1" stop-color="#7c858b"/></linearGradient>
        <clipPath id="bitClip"><path d="M-10 -26 H10 L0 0 Z"/></clipPath>
      </defs>
      <rect width="${w}" height="${SKY + 10}" fill="url(#sky)"/>`;
    // Stars high up in the evening sky.
    for (let k = 0; k < Math.round(w / 12); k++) {
      s += `<circle cx="${(rand() * w).toFixed(1)}" cy="${(rand() * SKY * 0.5).toFixed(1)}" r="${(0.5 + rand()).toFixed(2)}" fill="#fff" opacity="${(0.3 + rand() * 0.6).toFixed(2)}"/>`;
    }
    s += `<circle class="sun-glow" cx="${sceneW * 0.8}" cy="${SKY - 70}" r="34" fill="#fff1d2" opacity="0.5"/>
      <circle cx="${sceneW * 0.8}" cy="${SKY - 70}" r="23" fill="#fff1d2"/>
      <g id="cloudsG"></g>
      <path d="M0 ${SKY - 18} Q ${w * 0.2} ${SKY - 52} ${w * 0.45} ${SKY - 22} T ${w} ${SKY - 34} V ${SKY + 4} H 0 Z" fill="#a85a38" opacity="0.6"/>`;

    LAYERS.forEach((L, i) => {
      const y0 = yFor(L.top);
      const top = i === 0 ? wave(SKY, 2, 0) : wave(y0, 8, i * 1.7);
      s += `<path d="M0,${H} L${top.join(" L")} L${w + 20},${H} Z" fill="${L.color}"/>`;
      const y1 = i + 1 < LAYERS.length ? yFor(LAYERS[i + 1].top) : H;
      const n = Math.round(((y1 - y0) * w) / 1500);
      for (let k = 0; k < n; k++) {
        const x = rand() * w, y = y0 + 10 + rand() * (y1 - y0 - 16);
        const r = rand();
        if (L.deco === "roots" && y < y0 + 16) {
          s += `<path d="M${x} ${SKY} q ${(r - 0.5) * 12} 8 ${(r - 0.5) * 6} 14" stroke="#2c1a12" stroke-width="1.5" fill="none"/>`;
        } else if (L.deco === "pebbles" || L.deco === "roots") {
          s += `<ellipse cx="${x}" cy="${y}" rx="${2 + r * 5}" ry="${1.5 + r * 3}" fill="${shade(L.color, r > 0.5 ? 0.25 : -0.3)}"/>`;
        } else if (L.deco === "bands") {
          s += `<path d="M${x - 24} ${y} q 24 ${(r - 0.5) * 7} 48 0" stroke="${shade(L.color, r > 0.5 ? 0.22 : -0.18)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        } else if (L.deco === "fossils" && r < 0.15) {
          s += `<g transform="translate(${x} ${y})" stroke="#9aa0b0" stroke-width="1.3" fill="none" opacity="0.8"><circle r="8"/><path d="M0 0 m3 0 a3 3 0 1 1 -3 -3 a5 5 0 0 1 5 5"/></g>`;
        } else if (L.deco === "fossils") {
          s += `<path d="M${x - 16} ${y} h 32" stroke="${shade(L.color, -0.25)}" stroke-width="1.5"/>`;
        } else if (L.deco === "speckle") {
          s += `<circle cx="${x}" cy="${y}" r="${1 + r * 2.2}" fill="${r > 0.6 ? "#e8b9b0" : r > 0.3 ? "#2e2a2e" : "#d9d4d0"}"/>`;
        } else if (L.deco === "crystals" && r < 0.25) {
          s += `<path d="M${x} ${y} l3.5 -10 l3.5 10 z M${x + 6} ${y} l2.5 -7 l2.5 7 z" fill="#5d6e89" opacity="0.85"/>`;
        } else if (L.deco === "crystals") {
          s += `<path d="M${x} ${y} v 14" stroke="#1a191e" stroke-width="2"/>`;
        }
      }
      if (L.deco === "magma") s += `<rect class="magma-glow" x="0" y="${y0 - 10}" width="${w}" height="${H - y0 + 10}" fill="url(#glow)" opacity="0.95"/>`;
      if (i > 0) s += `<text x="${sceneW - 12}" y="${y0 + 24}" text-anchor="end" font-family="Archivo, system-ui, sans-serif" font-weight="700" font-size="13" fill="rgba(255,248,235,0.8)">${esc(L.name)}</text>`;
    });

    for (let m = 500; m <= 7000; m += 500) {
      const y = yFor(m), major = m % 1000 === 0;
      s += `<path d="M0 ${y} h ${major ? 14 : 7}" stroke="rgba(255,248,235,0.55)" stroke-width="2"/>`;
      if (major) s += `<text x="18" y="${y + 4}" font-family="Archivo, system-ui, sans-serif" font-weight="700" font-size="12" fill="rgba(255,248,235,0.65)">${fmt(m)} m</text>`;
    }

    s += `<path d="M0 ${SKY} H ${w}" stroke="#6f8f3a" stroke-width="5"/>
      <g id="tiersG"></g>
      <g fill="none" stroke="#2a1b14" stroke-width="3" stroke-linejoin="round">
        <path d="M${cx - 24} ${SKY} L${cx - 6} ${SKY - 78} H${cx + 6} L${cx + 24} ${SKY}"/>
        <path d="M${cx - 19} ${SKY - 20} H${cx + 19} M${cx - 14} ${SKY - 42} H${cx + 14} M${cx - 10} ${SKY - 62} H${cx + 10} M${cx - 19} ${SKY - 20} L${cx + 14} ${SKY - 42} M${cx + 19} ${SKY - 20} L${cx - 14} ${SKY - 42} M${cx - 14} ${SKY - 42} L${cx + 10} ${SKY - 62} M${cx + 14} ${SKY - 42} L${cx - 10} ${SKY - 62}"/>
      </g>
      <rect x="${cx - 9}" y="${SKY - 86}" width="18" height="9" rx="2" fill="#2a1b14"/>
      <circle class="rig-light" cx="${cx}" cy="${SKY - 90}" r="3.5" fill="#ff3d2e"/>
      <rect x="${cx - 40}" y="${SKY - 38}" width="7" height="14" fill="#2a1b14"/>
      <rect x="${cx - 64}" y="${SKY - 26}" width="34" height="26" rx="2" fill="#2a1b14"/>
      <rect x="${cx - 58}" y="${SKY - 20}" width="9" height="8" fill="#ffd36b"/>
      <path d="M${cx + 30} ${SKY} v -12 h 22 v 12" fill="#3b2a22"/>
      <path id="shaftOuter" stroke="#14100e" stroke-width="7"/>
      <path id="shaftInner" stroke="url(#steel)" stroke-width="4"/>
      <g id="gemsG"></g>
      <g id="bit">
        <rect x="-8" y="-35" width="16" height="10" rx="2" fill="#4e5559"/>
        <path d="M-10 -26 H10 L0 0 Z" fill="url(#steel)" stroke="#2b3134" stroke-width="1.4" stroke-linejoin="round"/>
        <g clip-path="url(#bitClip)"><g id="bitStripes">${[-36, -30, -24, -18, -12, -6, 0, 6].map((y) => `<path d="M-12 ${y} L12 ${y + 7}" stroke="#2b3134" stroke-width="1.6"/>`).join("")}</g></g>
      </g>
    </svg>`;

    // Keep any sinking chunk / floaters across a redraw.
    const keep = [...coreInner.querySelectorAll(".chunk, .floater")];
    coreInner.innerHTML = s;
    keep.forEach((el) => coreInner.appendChild(el));
    Object.assign(view, { w, sceneW, cx, H, pivot: sceneW - 8, chimney: { x: cx - 36.5, y: SKY - 40 } });
    const svg = coreInner.firstElementChild;
    view.els = {
      shaftO: svg.querySelector("#shaftOuter"), shaftI: svg.querySelector("#shaftInner"),
      bit: svg.querySelector("#bit"), stripes: svg.querySelector("#bitStripes"),
      gems: svg.querySelector("#gemsG"), clouds: svg.querySelector("#cloudsG"), tiers: svg.querySelector("#tiersG"),
    };
    view.clouds = [0, 1, 2, 3].map((i) => ({ x: (i * w) / 4 + rnd(0, 40), y: SKY - 120 - i * 46, s: 0.8 + (i % 2) * 0.35, v: 5 + i * 2.5 }));
    view.els.clouds.innerHTML = view.clouds.map(() =>
      `<g><ellipse cx="0" cy="0" rx="24" ry="8" fill="#ffe8d0" opacity="0.8"/><ellipse cx="-11" cy="-5" rx="12" ry="8" fill="#ffe8d0" opacity="0.8"/><ellipse cx="10" cy="-6" rx="14" ry="9" fill="#ffe8d0" opacity="0.8"/></g>`).join("");
    view.cloudEls = [...view.els.clouds.children];
    if (view.tierBase !== undefined) drawTierLines(view.tierBase, view.tierHit, false);
    renderGems(false);
    renderDrill();
  }

  // Dashed rarity lines below the drill: where each kind of answer would land.
  function drawTierLines(base, hitTier, animate) {
    view.tierBase = base;
    view.tierHit = hitTier;
    if (!view.els) return;
    view.els.tiers.innerHTML = TIERS.map((t, i) => {
      const y = yFor(base + t.pts * M_PER_PT);
      const label = view.sceneW < 520 ? `${fmt(t.pts * M_PER_PT)} m` : `${t.name} · ${fmt(t.pts * M_PER_PT)} m`;
      const lw = Math.round(label.length * 6.6 + 34);
      const x1 = view.sceneW - 8;
      return `<g class="tierline${hitTier === i ? " hit" : ""}" id="tl${i}" style="--i:${animate ? i : 0}">
        <path d="M0 ${y} H ${x1 - lw - 4}" stroke="${t.color}" stroke-opacity="0.75" stroke-width="2" stroke-dasharray="6 6"/>
        <rect x="${x1 - lw}" y="${y - 11}" width="${lw}" height="22" rx="11" fill="rgba(15,10,8,0.85)" stroke="${t.color}" stroke-opacity="0.6"/>
        <g transform="translate(${x1 - lw + 5} ${y - 8})">${gemSVG(i, 16, "")}</g>
        <text x="${x1 - lw + 25}" y="${y + 4}" font-family="Archivo, system-ui, sans-serif" font-weight="700" font-size="12" fill="#f7ead6">${esc(label)}</text>
      </g>`;
    }).join("");
  }
  function clearTierLines() {
    view.tierBase = undefined;
    if (!view.els) return;
    view.els.tiers.querySelectorAll(".tierline").forEach((g) => g.classList.add("gone"));
    setTimeout(() => { if (view.tierBase === undefined && view.els) view.els.tiers.innerHTML = ""; }, 520);
  }

  function anchorTarget(ph) {
    const wide = wideMQ.matches;
    if (view.screen === "game") {
      const hud = document.querySelector(".hud").getBoundingClientRect().bottom;
      const rv = $("reveal"), ar = $("answerRow");
      // Answer sinking (or just landed): the question card is gone, so the chunk
      // sits a little above the middle with the lines it's heading for below it.
      if (view.suspense || (rv.classList.contains("hidden") && (ar.classList.contains("hidden") || ar.classList.contains("leave")))) {
        return wide ? ph * 0.4 : hud + (ph - hud) * 0.36;
      }
      if (wide) return ph * 0.3;
      if (!rv.classList.contains("hidden")) {
        // Result showing: pan up so the drill works in the gap above the card.
        return Math.max(hud + 40, Math.min(hud + 90, rv.getBoundingClientRect().top - 310));
      }
      // Answering: the drill waits just under the (centered) question card.
      const b = ar.getBoundingClientRect().bottom;
      return Math.max(130, Math.min(ph - 90, b + (view.cur < 1 ? 96 : 40)));
    }
    if (view.screen === "home") return wide ? ph * 0.62 : ph * 0.24;
    return wide ? ph * 0.42 : ph * 0.24;
  }

  function renderDrill() {
    if (!view.els) return;
    const { cx } = view;
    const y = yFor(view.cur);
    const d = `M${cx} ${SKY - 80} V ${y - 30}`;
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
    if (view.anchor === null) view.anchor = anchorTarget(ph);
    // Camera: keep the focus point (the drill, or the sinking chunk) at the anchor,
    // zooming around the right end of the rarity labels so they stay on screen.
    const z = view.z;
    const focus = view.camY === null ? y : view.camY;
    view.ty = Math.min(0, Math.max(ph - z * view.H, view.anchor - z * focus));
    view.tx = view.pivot * (1 - z);
    view.top = -view.ty / z;
    view.bottom = (ph - view.ty) / z;
    view.off = view.top;
    coreInner.style.transformOrigin = "0 0";
    coreInner.style.transform = `translate(${(view.tx + view.shakeX).toFixed(2)}px, ${(view.ty + view.shakeY).toFixed(2)}px) scale(${z.toFixed(4)})`;
    const txt = fmt(view.cur) + " m";
    if ($("depthNum").textContent !== txt) $("depthNum").textContent = txt;
    syncEdge(ph);
  }

  // Paint the page background with the colors the scene shows, top to bottom,
  // so the strip iOS reserves on the right edge matches what's next to it.
  function syncEdge(ph) {
    const key = Math.round(view.top) + ":" + Math.round(view.z * 100) + ":" + ph;
    if (key === view.edgeKey) return;
    view.edgeKey = key;
    const top = view.top, bot = view.bottom, z = view.z;
    const px = (wy) => Math.round((wy - top) * z) + "px";
    const stops = [];
    if (top < SKY) stops.push(`${skyAt(top)} 0px`, `${skyAt(Math.min(SKY, bot))} ${px(Math.min(SKY, bot))}`);
    LAYERS.forEach((L, i) => {
      const a = i === 0 ? SKY : yFor(L.top);
      const b = i + 1 < LAYERS.length ? yFor(LAYERS[i + 1].top) : view.H;
      if (b < top || a > bot) return;
      const c = L.deco === "magma" ? "#9a3412" : L.color;
      stops.push(`${c} ${px(Math.max(a, top))}`, `${c} ${px(Math.min(b, bot))}`);
    });
    if (!stops.length) return;
    const html = document.documentElement.style;
    html.background = `linear-gradient(to bottom, ${stops.join(", ")})`;
    html.backgroundColor = stops[stops.length - 1].split(" ")[0];
    document.querySelector('meta[name="theme-color"]').setAttribute("content", stops[0].split(" ")[0]);
  }

  // Gems sit beside the shaft at the depth they were found.
  function gemPos(i, m) { return { x: view.cx + (i % 2 ? -34 : 34), y: yFor(m) - 10 }; }
  function renderGems(popLast) {
    if (!view.els) return;
    view.els.gems.innerHTML = view.gems.slice(0, view.shown).map((g, i) => {
      const p = gemPos(i, g.m);
      const cls = popLast && i === view.shown - 1 ? "gem-pop" : "";
      return `<g transform="translate(${p.x - 12} ${p.y - 12})"><g class="${cls}">${gemSVG(g.tier, 24, "")}</g></g>`;
    }).join("");
  }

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
    el.style.left = view.cx + "px";
    el.style.top = yFor(view.cur) - 70 + "px";
    coreInner.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }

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

  // The typed answer drops as a rock chunk. It stops at every rarity line on the
  // way down, shaking and cracking, and either breaks through or settles there.
  const HOLD = [480, 600, 720, 860, 1000, 1150]; // ms spent on each line, longer the deeper
  function sinkChunk(text, tier, base, onLand) {
    const el = document.createElement("div");
    el.className = "chunk";
    el.innerHTML = `<span>${esc(text)}</span><svg class="cracks" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M18 0 L24 14 L19 22 L27 40"/><path d="M70 0 L64 12 L72 20 L66 40"/><path d="M0 22 L14 20 L22 26 L40 24"/>
      <path d="M100 16 L86 20 L80 15 L58 19"/><path d="M44 0 L48 10 L42 18 L50 30 L46 40"/></svg>`;
    coreInner.appendChild(el);
    const y0 = yFor(base) + 4;
    view.chunk = {
      el, lines: TIERS.slice(0, tier + 1).map((t) => yFor(base + t.pts * M_PER_PT)), final: tier,
      seg: 0, phase: "fall", t0: performance.now(), yFrom: y0, y: y0, squash: 0, rot: rnd(-10, 10), rotNow: 0, cracks: 0, onLand, done: false,
    };
    view.suspense = true;
    view.riser = Sound.riser();
    document.body.classList.add("tense");
    placeChunk(0);
  }
  function placeChunk(jx) {
    const c = view.chunk;
    c.el.style.transform = `translate(${(view.cx + jx).toFixed(1)}px, ${c.y.toFixed(1)}px) translate(-50%, -100%) rotate(${c.rotNow.toFixed(2)}deg) scale(${(1 + c.squash).toFixed(3)}, ${(1 - c.squash).toFixed(3)})`;
  }
  function setCracks(c, n) {
    c.cracks = n;
    c.el.querySelectorAll(".cracks path").forEach((p, i) => p.classList.toggle("on", i < n));
  }
  function lineClass(i, cls) {
    const g = view.els && view.els.tiers.querySelector("#tl" + i);
    if (!g) return;
    g.classList.remove(cls);
    void g.getBBox;
    requestAnimationFrame(() => g.classList.add(cls));
  }
  function chunkDebris(c, n, power) {
    for (let k = 0; k < n; k++) {
      emit({ world: true, kind: k % 3 ? "chunk" : "dust", x: view.cx + rnd(-40, 40), y: c.y - rnd(0, 12), vx: rnd(-140, 140) * power, vy: rnd(-200, -40) * power, g: 520,
        size: rnd(2.5, 6), color: k % 2 ? "#8a6d5a" : "#5c4536", life: rnd(0.4, 0.85), rot: rnd(0, 6), vr: rnd(-10, 10) });
    }
  }
  function stepChunk(now, dt) {
    const c = view.chunk;
    if (!c) return;
    if (c.done) {
      // Just hit its line: the squash eases off while it sits there cracking, before it breaks.
      c.squash *= Math.pow(0.004, dt);
      placeChunk(0);
      return;
    }
    const el = now - c.t0;
    let jx = 0;
    if (c.phase === "fall") {
      const target = c.lines[c.seg];
      const dur = reduceMotion ? 1 : 240 + Math.min(260, (target - c.yFrom) * 0.7);
      const t = Math.min(1, el / dur);
      c.y = c.yFrom + (target - c.yFrom) * t * t;
      c.rotNow = c.rot * Math.sin(t * Math.PI);
      c.squash *= Math.pow(0.02, dt);
      if (Math.random() < 0.8) emit({ world: true, kind: "dust", x: view.cx + rnd(-30, 30), y: c.y - rnd(10, 30), vx: rnd(-20, 20), vy: rnd(-50, -15), size: rnd(1.5, 3), color: "#d9b89a", life: 0.6 });
      if (t >= 1) {
        c.y = target;
        // Its own line: it smashes on impact. Only lines it will break through make it tremble.
        if (c.seg >= c.final) { landChunk(c); return; }
        // Thud onto a line it's going to break through.
        c.phase = "hold"; c.t0 = now; c.hold = reduceMotion ? 250 : HOLD[c.seg];
        c.squash = 0.2;
        view.shakeBoost = Math.max(view.shakeBoost, 2.5 + c.seg * 0.8);
        Sound.crack(); Sound.heartbeat();
        if (view.riser) view.riser.set(c.seg + 1);
        setCracks(c, Math.min(5, c.seg + 1));
        lineClass(c.seg, "lit");
        chunkDebris(c, 8, 0.6);
      }
    } else {
      const k = el / c.hold;
      c.squash *= Math.pow(0.02, dt);
      // Trembles harder the longer it holds.
      c.rotNow = Math.sin(el / 30) * (0.6 + k * 2.6);
      jx = reduceMotion ? 0 : rnd(-1, 1) * (0.5 + k * 2.5);
      if (el >= c.hold) {
        // Breaks through and keeps falling.
        Sound.crack();
        lineClass(c.seg, "passed");
        chunkDebris(c, 14, 1);
        view.shakeBoost = Math.max(view.shakeBoost, 4);
        c.seg++; c.phase = "fall"; c.t0 = now; c.yFrom = c.y; c.squash = -0.14;
      }
    }
    placeChunk(jx);
  }
  // Hits its own line: a hard thud, cracks race across it, a short beat, then it breaks apart.
  const BREAK_DELAY = 540;
  function landChunk(c) {
    c.done = true;
    view.landY = c.y;
    c.rotNow = 0; c.squash = 0.3;
    placeChunk(0);
    view.suspense = false;
    document.body.classList.remove("tense");
    if (view.riser) { view.riser.stop(); view.riser = null; }
    const tier = c.final;
    Sound.impact(tier);
    view.shakeBoost = 5 + tier * 1.2;
    lineClass(tier, "hit");
    chunkDebris(c, 10, 0.7);
    emit({ world: true, kind: "ring", x: view.cx, y: c.y, size: 60 + tier * 10, color: TIERS[tier].color, life: 0.5 });
    // Cracks spread across the whole chunk, one after another.
    for (let k = c.cracks; k < 5; k++) setTimeout(() => { if (!c.broken) setCracks(c, k + 1); }, reduceMotion ? 0 : 40 + (k - c.cracks) * 85);
    setTimeout(() => breakChunk(c), reduceMotion ? 0 : BREAK_DELAY);
  }

  // Pieces of the chunk, cut roughly along its crack lines (percent of its box).
  const PIECES = [
    "0 0, 23% 0, 25% 36%, 19% 56%, 0 54%",
    "0 54%, 19% 56%, 28% 100%, 0 100%",
    "23% 0, 45% 0, 49% 26%, 42% 46%, 51% 76%, 46% 100%, 28% 100%, 19% 56%, 25% 36%",
    "45% 0, 71% 0, 64% 31%, 73% 51%, 67% 100%, 46% 100%, 51% 76%, 42% 46%, 49% 26%",
    "71% 0, 100% 0, 100% 41%, 81% 38%, 73% 51%, 64% 31%",
    "73% 51%, 81% 38%, 100% 41%, 100% 100%, 67% 100%",
  ];
  function breakChunk(c) {
    // Left the game (or skipped ahead) before it broke: nothing to do.
    if (c.broken || view.chunk !== c) return;
    c.broken = true;
    const tier = c.final, color = TIERS[tier].color;
    // The gem comes out of the break.
    c.onLand && c.onLand();
    Sound.crack(); Sound.thump();
    view.shakeBoost = Math.max(view.shakeBoost, 4 + tier * 1.4);
    if (tier >= 4 && !reduceMotion) { const f = $("flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
    for (let k = 0; k < 22 + tier * 8; k++) {
      const a = rnd(3.2, 6.2), sp = rnd(90, 240 + tier * 30);
      emit({ world: true, kind: k % 2 ? "shard" : "spark", x: view.cx, y: c.y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 320, drag: 0.96,
        size: rnd(2, 5), color: k % 3 ? color : "#fff", life: rnd(0.5, 1.1), rot: rnd(0, 6), vr: rnd(-6, 6) });
    }
    chunkDebris(c, 26, 1.3);
    if (!reduceMotion) {
      // Real pieces of the chunk (text and all) pop apart and tumble down.
      const base = c.el.style.transform;
      PIECES.forEach((poly, i) => {
        const p = c.el.cloneNode(true);
        p.removeAttribute("id");
        p.classList.add("piece");
        p.style.clipPath = `polygon(${poly})`;
        coreInner.appendChild(p);
        const side = [-1, -1, -0.35, 0.35, 1, 1][i];
        const top = i % 2 === 0 && i !== 2 ? 1 : i === 2 || i === 3 ? 0.6 : 0.2;
        const dx = side * rnd(50, 110), up = -rnd(40, 90) * top - 15, down = rnd(150, 240), r = side * rnd(25, 80) + rnd(-15, 15);
        const anim = p.animate([
          { transform: `${base}`, opacity: 1 },
          { transform: `${base} translate(${(dx * 0.45).toFixed(1)}px, ${up.toFixed(1)}px) rotate(${(r * 0.4).toFixed(1)}deg)`, opacity: 1, offset: 0.3, easing: "ease-in" },
          { transform: `${base} translate(${dx.toFixed(1)}px, ${down.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`, opacity: 0 },
        ], { duration: rnd(900, 1150), easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" });
        anim.onfinish = () => p.remove();
      });
    }
    c.el.remove();
    if (view.chunk === c) view.chunk = null;
  }
  function crumbleChunk() {
    const c = view.chunk;
    if (!c) return;
    chunkDebris(c, 16, 0.9);
    c.el.remove();
    view.chunk = null;
  }
  // Stop any sinking in progress (leaving, or skipping ahead).
  function endSuspense() {
    view.landY = null;
    if (view.riser) { view.riser.stop(); view.riser = null; }
    view.suspense = false;
    document.body.classList.remove("tense");
    if (view.chunk) { view.chunk.el.remove(); view.chunk = null; }
  }

  // A gem flies from where the answer landed up into its progress square.
  function flyGem(tier, done) {
    const c = view.chunk;
    const pip = $("pips").children[game.round - 1];
    if (reduceMotion || !c || !pip) { done(); return; }
    const a = c.el.getBoundingClientRect(), b = pip.getBoundingClientRect();
    const x0 = a.left + a.width / 2 - 16, y0 = a.top - 10, x1 = b.left + b.width / 2 - 16, y1 = b.top + b.height / 2 - 16;
    const g = document.createElement("div");
    g.className = "flygem";
    g.innerHTML = gemSVG(tier, 32, "");
    document.body.appendChild(g);
    const mx = (x0 + x1) / 2 + rnd(-60, 60), my = Math.min(y0, y1) - 60;
    const anim = g.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(0.4) rotate(0deg)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0 - 40}px) scale(1.6) rotate(-30deg)`, opacity: 1, offset: 0.25 },
      { transform: `translate(${mx}px, ${my}px) scale(1.2) rotate(180deg)`, offset: 0.6 },
      { transform: `translate(${x1}px, ${y1}px) scale(0.45) rotate(360deg)`, opacity: 1 },
    ], { duration: 950, easing: "cubic-bezier(.45,0,.35,1)" });
    anim.onfinish = () => {
      g.remove();
      burstAt(x1 + 16, y1 + 16, tier, 10);
      Sound.tone(1320, 0.18, { type: "triangle", vol: 0.12 });
      done();
    };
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

  function placeScene(results) {
    view.tween = null;
    view.drilling = false;
    if (view.chunk) { view.chunk.el.remove(); view.chunk = null; }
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
    const ph = core.clientHeight;
    const target = anchorTarget(ph);
    view.anchor = view.anchor === null || reduceMotion ? target : view.anchor + (target - view.anchor) * Math.min(1, dt * 5);
    // Where it landed stays in view through the hit and the break, until the drill gets there.
    if (view.landY != null && !view.tween && yFor(view.cur) >= view.landY - 1) view.landY = null;
    const focusT = view.chunk && !view.chunk.done ? view.chunk.y : view.landY != null ? view.landY : yFor(view.cur);
    const followNow = view.camY === null || reduceMotion || (view.tween && !view.suspense && view.landY == null);
    view.camY = followNow ? focusT : view.camY + (focusT - view.camY) * Math.min(1, dt * 7);
    const zT = view.suspense && !reduceMotion ? 1.14 : 1;
    view.z += (zT - view.z) * Math.min(1, dt * 3);
    if (view.screen === "end" && view.endLive) {
      $("endDepth").textContent = fmt(view.cur);
      $("endPts").textContent = fmt(view.cur / M_PER_PT);
    }

    stepChunk(now, dt);

    if (view.tween) {
      const tw = view.tween;
      const t = Math.min(1, (now - tw.t0) / tw.dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      view.cur = tw.from + (tw.to - tw.from) * e;
      const li = layerIndex(view.cur);
      if (li > view.layer) {
        view.layer = li;
        if (li > 0) {
          showToast(`Into the ${LAYERS[li].name.toLowerCase()}`);
          Sound.thump();
          view.shakeBoost = 7;
          for (let k = 0; k < 16; k++) {
            emit({ world: true, kind: "chunk", x: view.cx + rnd(-10, 10), y: yFor(view.cur), vx: rnd(-160, 160), vy: rnd(-220, -60), g: 500,
              size: rnd(3, 7), color: shade(LAYERS[li].color, rnd(-0.2, 0.3)), life: rnd(0.6, 1.1), rot: rnd(0, 6), vr: rnd(-10, 10) });
          }
        }
      }
      while (view.shown < view.gems.length && view.gems[view.shown].m <= view.cur + 0.5) revealGem(view.shown);
      const L = LAYERS[Math.max(0, layerIndex(view.cur))];
      for (let k = 0; k < 3; k++) {
        emit({ world: true, kind: k ? "dust" : "chunk", x: view.cx + rnd(-8, 8), y: yFor(view.cur) - rnd(0, 10),
          vx: rnd(-150, 150), vy: rnd(-170, -20), g: 380, drag: 0.96, size: rnd(1.5, 3.5),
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

    if (!reduceMotion && view.els) {
      smokeT -= dt;
      if (smokeT <= 0 && view.top < SKY) {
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
      if (magmaT <= 0 && view.bottom > magmaY) {
        magmaT = 0.1;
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
  wideMQ.addEventListener ? wideMQ.addEventListener("change", () => drawCore()) : wideMQ.addListener(() => drawCore());

  // ================= Screens =================
  const screens = { home: $("screenHome"), game: $("screenGame"), end: $("screenEnd") };
  function show(name) {
    view.landY = null;
    view.screen = name;
    document.body.className = name;
    Object.entries(screens).forEach(([k, el]) => {
      el.classList.toggle("hidden", k !== name);
      if (k === name) {
        [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 10)));
        el.classList.remove("enter");
        void el.offsetWidth;
        el.classList.add("enter");
      }
    });
    $("ui").scrollTop = 0;
    requestAnimationFrame(drawCore); // the card column decides how wide the scene's open area is
  }

  function renderPips(results, round) {
    $("pips").innerHTML = Array.from({ length: ROUNDS }, (_, i) => {
      const r = results[i];
      if (r) return `<span class="pip done" style="background:${r.tier >= 0 ? TIERS[r.tier].color : "#2a221e"}"></span>`;
      return `<span class="pip${i === round ? " now" : ""}"></span>`;
    }).join("");
    $("pipLabel").textContent = `Prompt ${Math.min(round + 1, ROUNDS)} of ${ROUNDS}`;
  }
  function setScore(pts, animate) {
    const el = $("scoreNum");
    if (animate) {
      countUp(el, pts, 700, (v) => fmt(v));
      const b = $("scoreBox"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    } else el.textContent = fmt(pts);
  }

  // ---------- Home ----------
  $("gemLegend").innerHTML = TIERS.slice().reverse().map((t, i) =>
    `<li style="--i:${i}">${gemSVG(TIERS.indexOf(t), 24)}<b>${t.name}</b><span class="why">${t.why}</span><span class="pts">+${fmt(t.pts * M_PER_PT)} m</span></li>`
  ).join("") + `<li style="--i:6">${gemSVG(-1, 24)}<b>Nothing</b><span class="why">Out of time or passed</span><span class="pts">+0 m</span></li>`;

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
    $("dayLabel").textContent = `Dig #${today}`;
    const done = store.days[today];
    const inProgress = store.progress && store.progress.day === today;
    $("playDaily").textContent = done ? "See today's dig log" : inProgress ? "Resume today's dig" : "Start today's dig";
    $("dailyNote").textContent = done
      ? `You reached ${fmt(done.score * M_PER_PT)} m today. A new dig opens at midnight.`
      : "Everyone gets the same seven prompts today.";
    const s = computeStats();
    const vals = [s.played, s.avg, s.best, s.streak];
    $("stats").innerHTML = ["Digs", "Avg m", "Best m", "Streak"].map((l) => `<div><b>0</b><span>${l}</span></div>`).join("");
    [...$("stats").querySelectorAll("b")].forEach((b, i) => countUp(b, vals[i], 900, fmt, 300));
    clearTierLines();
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
    setScore(totalPts(), false);
    if (game.round >= ROUNDS) { finish(); return; }
    show("game");
    startRound();
  }

  function persistProgress(inRound) {
    if (game.mode !== "daily") return;
    store.progress = { day: game.day, picks: game.picks, round: game.round, results: game.results, inRound };
    save();
  }

  // Each prompt: the card shows it, the drill lowers into place, then the clock starts.
  // The input is focused right away (inside the tap) so the iPhone keyboard opens.
  function startRound() {
    view.landY = null;
    const prompt = window.OUTLIER_PROMPTS[game.picks[game.round]];
    game.prompt = prompt;
    game.index = buildIndex(prompt);
    game.locked = true;
    game.waiting = true;
    clearInterval(timerId);
    clearTimeout(countTimer);

    $("roundLabel").textContent = `Prompt ${game.round + 1} of ${ROUNDS}`;
    $("promptText").innerHTML = prompt.q.split(" ").map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(" ");
    const fb = $("feedback");
    fb.textContent = ""; fb.className = "feedback";
    const hint = document.querySelector("#ask .hint");
    hint.textContent = "▾ rarer answers drill deeper ▾";
    hint.classList.remove("sinking");
    $("ask").classList.remove("hidden", "leave");
    $("answerRow").classList.remove("hidden", "leave");
    $("reveal").classList.add("hidden");
    $("giveUp").classList.remove("hidden");
    setRing(1, SECONDS, false);
    const input = $("guessInput");
    input.value = "";
    input.disabled = false;
    $("guessForm").querySelector("button").disabled = false;
    input.focus({ preventScroll: true });
    renderPips(game.results, game.round);
    persistProgress(true);
    drawTierLines(view.cur, null, true);
    Sound.whoosh();

    const banner = $("banner");
    if (reduceMotion) { startClock(); return; }
    let n = 3;
    banner.classList.remove("hidden");
    const step = () => {
      if (n > 0) {
        banner.innerHTML = `Lowering the drill · clock starts in <b class="tick">${n}</b>`;
        Sound.drum();
        view.shakeBoost = Math.max(view.shakeBoost, 1.5);
        n--;
        countTimer = setTimeout(step, 800);
      } else {
        banner.innerHTML = `<b class="tick">Go!</b>`;
        Sound.go();
        startClock();
        countTimer = setTimeout(() => banner.classList.add("hidden"), 500);
      }
    };
    step();
  }

  function startClock() {
    game.waiting = false;
    game.locked = false;
    game.lastSec = SECONDS;
    game.deadline = performance.now() + SECONDS * 1000;
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 50);
  }

  function setRing(frac, sec, low) {
    $("ringArc").setAttribute("stroke-dashoffset", ((1 - frac) * 144.5).toFixed(2));
    $("timerNum").textContent = sec;
    document.querySelector(".ring").classList.toggle("low", low);
  }

  function setDanger(on) {
    $("vignette").classList.toggle("danger", on);
  }

  function tick() {
    const left = Math.max(0, game.deadline - performance.now());
    const sec = Math.ceil(left / 1000);
    const low = left <= 5000;
    if (sec !== game.lastSec) {
      game.lastSec = sec;
      if (low && sec > 0) {
        // Last five seconds: heartbeat and a red pulse at the edges.
        Sound.heartbeat();
        Sound.tick(true);
        const b = $("timerNum"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
      }
    }
    setRing(left / (SECONDS * 1000), sec, low);
    setDanger(low && left > 0);
    if (left <= 0) { Sound.fizzle(); endRound(null, "time"); }
  }

  function onGuess(e) {
    e.preventDefault();
    Sound.unlock();
    if (!game) return;
    const input = $("guessInput");
    const fb = $("feedback");
    if (game.waiting) { fb.className = "feedback"; fb.textContent = "Hold on, the clock hasn't started."; return; }
    if (game.locked) return;
    const raw = input.value.trim();
    if (!raw) return;
    const hit = match(game.index, raw);
    if (hit) { endRound(hit); return; }
    // Not a recognized answer: it doesn't use up your one answer, so try again.
    Sound.wrong();
    fb.className = "feedback bad";
    fb.textContent = `"${raw}": no match, try again`;
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    input.select();
  }

  function endRound(hit, why) {
    if (game.locked) return;
    game.locked = true;
    clearInterval(timerId);
    clearTimeout(countTimer);
    $("banner").classList.add("hidden");
    setDanger(false);
    const input = $("guessInput");
    input.disabled = true;
    input.blur();

    const tier = hit ? hit.tier : -1;
    const pts = hit ? TIERS[tier].pts : 0;
    const base = view.cur;
    game.results.push({ q: game.prompt.q, answer: hit ? hit.display : null, tier, pts });
    game.round++;
    persistProgress(false);
    const target = setGems(game.results);
    view.shown = Math.min(view.shown, view.gems.length);
    buildReveal(hit, why, tier, pts);
    if (hit && !reduceMotion) {
      // The question card and answer box slide away together: the screen is just the answer falling.
      const ask = $("ask"), ar = $("answerRow");
      ask.classList.add("leave"); ar.classList.add("leave");
      setTimeout(() => {
        if (ask.classList.contains("leave")) ask.classList.add("hidden");
        if (ar.classList.contains("leave")) ar.classList.add("hidden");
      }, 320);
    } else {
      $("answerRow").classList.add("hidden");
      if (hit) $("ask").classList.add("hidden");
    }

    if (hit) {
      // Nothing is revealed until the chunk settles on its line.
      const hint = document.querySelector("#ask .hint");
      hint.textContent = `"${hit.display}" is sinking…`;
      hint.classList.add("sinking");
      sinkChunk(hit.display, tier, base, () => {
        hint.classList.remove("sinking");
        hint.innerHTML = `Landed on <b style="color:${TIERS[tier].color}">${TIERS[tier].name}</b>`;
        flyGem(tier, () => { renderPips(game.results, game.round); setScore(totalPts(), true); });
        if (tier >= 4) confetti(tier);
        setTimeout(() => {
          showReveal(hit, pts);
          drillTo(target, 800 + tier * 130, () => {
            floater(`+${fmt(pts * M_PER_PT)} m`);
            const b = $("depthBox"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
            clearTierLines();
          });
        }, reduceMotion ? 0 : 650);
      });
    } else {
      Sound.miss();
      clearTierLines();
      renderPips(game.results, game.round);
      setScore(totalPts(), false);
      view.shakeBoost = 3;
      setTimeout(() => showReveal(null, 0), reduceMotion ? 0 : 400);
    }
  }

  function buildReveal(hit, why, tier) {
    $("resultBox").innerHTML = hit
      ? `${gemSVG(tier, 52)}<div class="what"><span class="ans">${esc(hit.display)}</span><span class="tier" style="color:${TIERS[tier].color}">${TIERS[tier].name} · ${TIERS[tier].why.toLowerCase()}</span></div><span class="gain">+<span id="gainNum">0</span> m</span>`
      : `${gemSVG(-1, 52)}<div class="what"><span class="ans miss">${why === "time" ? "Out of time" : "Passed"}</span><span class="tier">The drill didn't move</span></div><span class="gain">+0 m</span>`;
    const rare = [];
    for (let t = TIERS.length - 1; t >= 0 && rare.length < 4; t--) {
      const pool = game.index.answers.filter((a) => a.tier === t && (!hit || a.display !== hit.display));
      shuffled(pool.length, Math.random).slice(0, 4 - rare.length).forEach((i) => rare.push(pool[i]));
    }
    const common = game.index.answers.filter((a) => a.tier === 0).slice(0, 3);
    $("othersBox").innerHTML =
      `<p>Rare answers you could have used:</p>` +
      `<button class="peek" id="peekBtn" type="button">${gemSVG(5, 16, "")}Press to reveal</button>` +
      `<div class="picks hidden" id="rarePicks">${rare.map((a, i) => `<span class="chip" style="--i:${i}">${gemSVG(a.tier, 18)}${esc(a.display)}</span>`).join("")}</div>` +
      `<p>Most people say: ${common.map((a) => esc(a.display)).join(", ")}. ${game.index.answers.length} answers accepted.</p>`;
    $("nextBtn").textContent = game.round >= ROUNDS ? "See your dig log" : "Next prompt";
    // Rare answers stay hidden until asked for.
    $("peekBtn").onclick = () => {
      Sound.tick();
      $("peekBtn").remove();
      $("rarePicks").classList.remove("hidden");
    };
  }

  function showReveal(hit, pts) {
    if (view.screen !== "game") return;
    $("ask").classList.add("hidden");
    const rv = $("reveal");
    rv.classList.remove("hidden");
    rv.style.animation = "none"; void rv.offsetWidth; rv.style.animation = "";
    if (hit) countUp($("gainNum"), pts * M_PER_PT, 900, fmt, 250);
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
      <rect x="${padL}" y="${padT}" width="${iw}" height="${ih}" rx="6" fill="rgba(15,10,8,.6)"/>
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
    rank.classList.remove("stamp");
    rank.classList.add("pending");
    $("endLog").innerHTML = record.results.map((r, i) =>
      `<li style="--i:${i}"><span class="q">${esc(r.q)}</span><span class="a">${r.answer ? esc(r.answer) : "No answer"}</span> ${chip(r.tier)} <span class="p">+${fmt(r.pts * M_PER_PT)} m</span></li>`
    ).join("");
    const row = record.results.map((r) => (r.tier < 0 ? MISS_EMOJI : TIERS[r.tier].emoji)).join("");
    shareText = `Core Sample ${mode === "daily" ? "#" + day : "practice"}: ${fmt(m)} m ⛏️\n${row}\n${rankFor(m)}`;
    $("shareNote").textContent = "";
    clearTierLines();
    show("end");
    curveW = $("curve").clientWidth;
    drawCurve();
    $("endDepth").textContent = "0";
    $("endPts").textContent = "0";

    // Replay the whole dig from the surface, gems bursting out on the way down.
    placeScene([]);
    setGems(record.results);
    view.shown = 0;
    const slam = () => {
      view.endLive = false;
      $("endDepth").textContent = fmt(m);
      $("endPts").textContent = fmt(record.score);
      rank.classList.remove("pending");
      void rank.offsetWidth;
      rank.classList.add("stamp");
      Sound.impact(3);
      view.shakeBoost = 7;
      if (fresh) Sound.fanfare();
      if (fresh && record.score >= 500) confetti(5);
    };
    if (m > 0) { view.endLive = true; drillTo(m, 3200, slam); }
    else { placeScene(record.results); slam(); }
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
    if (view.screen === "game" && game && !game.locked) {
      // Two taps to leave while the clock runs, since leaving scores that prompt 0.
      if (Date.now() - leaveArmed > 3000) {
        leaveArmed = Date.now();
        const fb = $("feedback");
        fb.className = "feedback bad";
        fb.textContent = "Tap home again to leave. This prompt will score 0.";
        return;
      }
      leaveArmed = 0;
      if (game.mode === "daily") {
        game.results.push({ q: game.prompt.q, answer: null, tier: -1, pts: 0 });
        game.round++;
        persistProgress(false);
      }
    } else if (view.screen === "game" && game && game.waiting && game.mode === "daily") {
      // Left during the lead-in: the prompt was already shown, so it counts as passed.
      game.results.push({ q: game.prompt.q, answer: null, tier: -1, pts: 0 });
      game.round++;
      persistProgress(false);
    }
    clearTimeout(countTimer);
    clearInterval(timerId);
    $("banner").classList.add("hidden");
    setDanger(false);
    endSuspense();
    view.endLive = false;
    if (game) { game.locked = true; game.waiting = false; }
    if (game && game.mode === "daily" && game.round >= ROUNDS && view.screen === "game" && !store.days[game.day]) { finish(); return; }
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
  // While a phone's keyboard is open, the question card goes back to the top so
  // the answer box can't end up under the keyboard.
  if (window.visualViewport) {
    const kbd = () => document.body.classList.toggle("kbd", visualViewport.height < window.innerHeight * 0.8);
    visualViewport.addEventListener("resize", kbd);
    kbd();
  }
  // Test shortcut: typing TEST swaps it for a random accepted answer, ready to submit.
  // It picks a random rarity first, so every gem gets tried, not mostly the common ones.
  $("guessInput").addEventListener("input", (e) => {
    if (!game || !game.index || e.target.value.trim().toUpperCase() !== "TEST") return;
    e.target.value = randomAnswer(game.index).display;
    e.target.setSelectionRange(e.target.value.length, e.target.value.length);
  });
  $("giveUp").addEventListener("click", () => {
    Sound.unlock();
    if (game.waiting) { game.waiting = false; game.locked = false; }
    endRound(null, "pass");
  });
  $("nextBtn").addEventListener("click", () => {
    Sound.unlock();
    // Snap any animation still running, then go on.
    if (view.chunk) { if (!view.chunk.done) endSuspense(); else crumbleChunk(); }
    if (view.tween) { const tw = view.tween; view.tween = null; view.drilling = false; view.cur = tw.to; tw.onDone = null; }
    view.shown = view.gems.length; renderGems(false);
    view.tierBase = undefined; if (view.els) view.els.tiers.innerHTML = "";
    if (game.round >= ROUNDS) { finish(); return; }
    startRound();
  });
  $("shareBtn").addEventListener("click", share);

  // Exposed for tests.
  window.CORE_TEST = { norm, match, buildIndex, dailyPrompts, dayNumber, randomAnswer };

  renderSoundBtn();
  drawCore();
  renderHome();
  requestAnimationFrame(loop);
})();
