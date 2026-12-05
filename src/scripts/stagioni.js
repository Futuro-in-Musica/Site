/* =====================================================================
   TEMI DI STAGIONE
   Nei periodi di festa il sito si veste da solo:

   natale  dal 1 dicembre al 6 gennaio: neve che cade dietro al
           contenuto, cappellino sulla nota del logo, lucine sotto il menu
   pasqua  dalla domenica delle Palme al lunedì dell'Angelo (la data
           cambia ogni anno e si calcola da sola): petali che cadono
           dietro al contenuto, ovetto accanto al nome

   Si accendono e si spengono in data.js → TEMI.
   Per vederli in anteprima in qualunque giorno, aggiungi all'indirizzo
   di una pagina ?tema=natale oppure ?tema=pasqua (?tema=nessuno li
   toglie). L'anteprima funziona anche con il tema spento in TEMI.

   Chi ha attivato "riduci movimento" sul telefono o sul computer vede
   solo le decorazioni, senza neve né petali. Quando la scheda del
   browser non è in primo piano l'animazione si ferma.
   Lo stile è in src/style/stagioni.css, caricato solo durante le feste.
   ===================================================================== */

(() => {
  "use strict";

  /* ---------- Quale tema oggi ---------- */

  // Domenica di Pasqua (calendario gregoriano, algoritmo di Meeus)
  function easterSunday(year) {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
  }

  function themeOfDay(date) {
    const month = date.getMonth() + 1, day = date.getDate();
    if (month === 12 || (month === 1 && day <= 6)) return "natale";
    const today = new Date(date.getFullYear(), month - 1, day);
    const sunday = easterSunday(date.getFullYear());
    const palms = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() - 7);
    const monday = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + 1);
    if (today >= palms && today <= monday) return "pasqua";
    return null;
  }

  const THEMES = ["natale", "pasqua"];
  const enabled = typeof TEMI === "object" && TEMI ? TEMI : {};
  const preview = new URLSearchParams(location.search).get("tema");
  const theme = THEMES.includes(preview) ? preview
    : preview === "nessuno" ? null
    : (() => { const today = themeOfDay(new Date()); return today && enabled[today] ? today : null; })();
  if (!theme) return;

  document.documentElement.dataset.tema = theme;
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = new URL("../style/stagioni.css", document.currentScript.src).href;
  document.head.append(stylesheet);


  /* ---------- Decorazioni nell'intestazione ---------- */

  const HAT = `<svg class="tema-cappello" viewBox="0 0 24 20" aria-hidden="true">
      <path d="M3 15 C 6 5, 13 1, 19 4 C 21 5, 22 8, 21 10 C 19 7, 15 6, 12 9 L 20 15 Z" fill="#c8102e"/>
      <rect x="2" y="14" width="19" height="4.5" rx="2.2" fill="#fff" stroke="#e6dfd4" stroke-width=".6"/>
      <circle cx="21" cy="10.5" r="2.4" fill="#fff" stroke="#e6dfd4" stroke-width=".6"/>
    </svg>`;

  const EGG = `<svg class="tema-ovetto" viewBox="0 0 20 24" aria-hidden="true">
      <ellipse cx="10" cy="13" rx="8" ry="10" fill="#f6dc8a"/>
      <path d="M2.6 10 Q 6 7.5 10 10 T 17.4 10" fill="none" stroke="#e98aa6" stroke-width="1.8"/>
      <path d="M2.2 15 Q 6 12.5 10 15 T 17.8 15" fill="none" stroke="#8fb8e0" stroke-width="1.8"/>
      <circle cx="6" cy="19" r="1" fill="#e98aa6"/><circle cx="10" cy="20" r="1" fill="#8fb8e0"/><circle cx="14" cy="19" r="1" fill="#e98aa6"/>
    </svg>`;

  const LIGHTS = 40;

  function decorateHeader() {
    const header = document.querySelector(".site-header");
    const brand = header?.querySelector(".brand");
    if (!brand) return false;
    if (brand.querySelector(".tema-deco")) return true;

    const deco = document.createElement("span");
    deco.className = "tema-deco";
    if (theme === "natale") {
      deco.innerHTML = HAT;
      brand.prepend(deco);
      const lights = document.createElement("div");
      lights.className = "tema-lucine";
      lights.setAttribute("aria-hidden", "true");
      lights.innerHTML = Array.from({ length: LIGHTS }, (_, i) => `<i class="c${i % 4}"></i>`).join("");
      header.append(lights);
    } else {
      deco.innerHTML = EGG;
      brand.append(deco);
    }
    return true;
  }

  // L'intestazione la costruisce site.js: se non c'è ancora, si aspetta
  if (!decorateHeader()) {
    const observer = new MutationObserver(() => { if (decorateHeader()) observer.disconnect(); });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }


  /* ---------- Neve o petali, dietro al contenuto ---------- */

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const CONTENT_WIDTH = 68 * 16; // --page-width in style.css: 68rem
  const CENTER_ALPHA = 0.55;     // al centro, dietro ai testi, più tenui
  const MAX_PARTICLES = 220;
  const PETAL_COLORS = ["#f5b8c8", "#f6dc8a", "#d9c8f0", "#fbd3c0"];

  const canvas = document.createElement("canvas");
  canvas.className = "tema-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, margin = 0, particles = [], last = 0, running = false;

  const rand = (min, max) => min + Math.random() * (max - min);

  function makeParticle(anywhere) {
    const x = rand(-20, width + 20);
    const base = { x0: x, x, y: anywhere ? rand(0, height) : rand(-40, -10), phase: rand(0, Math.PI * 2) };
    if (theme === "natale") {
      // tanti fiocchi piccoli e pochi grandi "a stella"
      const r = Math.random() < 0.15 ? rand(5, 7.5) : rand(1.8, 3.8);
      return { ...base, r, star: r > 4, speed: 18 + r * 9, sway: rand(6, 16), swaySpeed: rand(0.4, 1.1),
        rot: rand(0, Math.PI), spin: rand(-0.4, 0.4) };
    }
    return { ...base, r: rand(5.5, 9), speed: rand(22, 38), sway: rand(10, 24), swaySpeed: rand(0.6, 1.4),
      rot: rand(0, Math.PI * 2), spin: rand(-1.6, 1.6), color: PETAL_COLORS[Math.floor(rand(0, PETAL_COLORS.length))] };
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    margin = Math.max(0, (width - CONTENT_WIDTH) / 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // quantità proporzionale alla grandezza della finestra
    const count = Math.round((width * height) / (theme === "natale" ? 9000 : 15000));
    particles = Array.from({ length: Math.min(count, MAX_PARTICLES) }, () => makeParticle(true));
  }

  // Ai lati piene, al centro più tenui, con un passaggio graduale
  function opacityAt(x) {
    const inside = Math.min(x - margin, width - margin - x); // > 0 dentro la colonna del contenuto
    const t = Math.max(0, Math.min(1, (inside + 30) / 60));
    return 1 - t * (1 - CENTER_ALPHA);
  }

  function drawFlake(p, alpha) {
    // sullo sfondo chiaro il bianco non si vedrebbe: grigio-azzurro
    ctx.fillStyle = ctx.strokeStyle = dark.matches
      ? `rgba(255,255,255,${0.85 * alpha})`
      : `rgba(150,170,202,${0.85 * alpha})`;
    if (!p.star) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, cos = Math.cos(a), sin = Math.sin(a);
      ctx.moveTo(0, 0);
      ctx.lineTo(cos * p.r, sin * p.r);
      const bx = cos * p.r * 0.6, by = sin * p.r * 0.6, b = p.r * 0.3;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.8) * b, by + Math.sin(a + 0.8) * b);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.8) * b, by + Math.sin(a - 0.8) * b);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPetal(p, alpha) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.rot * 1.3))); // il petalo gira su se stesso
    ctx.globalAlpha = (dark.matches ? 0.75 : 0.9) * alpha;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.quadraticCurveTo(p.r * 0.9, 0, 0, p.r);
    ctx.quadraticCurveTo(-p.r * 0.9, 0, 0, -p.r);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  function frame(time) {
    if (!running) return;
    const dt = Math.min(0.05, (time - (last || time)) / 1000);
    last = time;
    ctx.clearRect(0, 0, width, height);
    const wind = Math.sin(time / 4000) * 6; // un leggero vento che va e viene
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.speed * dt;
      p.phase += p.swaySpeed * dt;
      p.rot += p.spin * dt;
      p.x0 += wind * dt * 0.3;
      p.x = p.x0 + Math.sin(p.phase) * p.sway;
      if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
        particles[i] = makeParticle(false);
        continue;
      }
      if (theme === "natale") drawFlake(p, opacityAt(p.x));
      else drawPetal(p, opacityAt(p.x));
    }
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion.matches || document.hidden || !particles.length) return;
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
  }

  function init() {
    document.body.prepend(canvas);
    resize();
    start();
    let timer;
    addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { stop(); resize(); start(); }, 200);
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    reduceMotion.addEventListener("change", () => {
      if (!reduceMotion.matches) return start();
      stop();
      ctx.clearRect(0, 0, width, height);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
