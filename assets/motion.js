/* Beckmann Elektronik – Bewegung & Effekte (Hero-Platine, Zähler, Einblenden).
   Rein dekorativ. Bei "Bewegung reduzieren" im Betriebssystem bleibt alles statisch. */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero: animierte Leiterbahnen mit Signalimpulsen ---------- */
function heroFx(canvas) {
  const hero = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const G = 26;                       // Rastermaß in px
  let W = 0, H = 0, dpr = 1, traces = [], pulses = [], flashes = [], base = null, raf = 0, last = 0, visible = true;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  function build() {
    seed = 7; traces = [];
    const cols = Math.ceil(W / G), rows = Math.ceil(H / G);
    const n = Math.round(Math.min(46, Math.max(16, W * H / 26000)));
    for (let k = 0; k < n; k++) {
      // Bahnen bevorzugt in der rechten Hälfte, damit der Text ruhig bleibt
      let x = Math.floor((0.25 + 0.75 * Math.sqrt(rnd())) * cols), y = Math.floor(rnd() * rows);
      let d = [0, 2, 4, 6][Math.floor(rnd() * 4)];
      const pts = [[x * G, y * G]];
      const segs = 3 + Math.floor(rnd() * 4);
      for (let s = 0; s < segs; s++) {
        const len = 2 + Math.floor(rnd() * 6);
        x += DIRS[d][0] * len; y += DIRS[d][1] * len;
        pts.push([x * G, y * G]);
        d = (d + (rnd() < 0.5 ? 1 : 7)) % 8;      // 45°-Knick wie im Platinenlayout
      }
      let L = 0; const acc = [0];
      for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(L); }
      traces.push({ pts, acc, L, w: rnd() < 0.25 ? 2.4 : 1.3 });
    }
    // statische Ebene: Raster + Bahnen + Lötaugen
    base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height;
    const b = base.getContext('2d'); b.scale(dpr, dpr);
    b.fillStyle = 'rgba(127,169,203,.10)';
    for (let gx = 0; gx < W; gx += G) for (let gy = 0; gy < H; gy += G) b.fillRect(gx - .75, gy - .75, 1.5, 1.5);
    for (const t of traces) {
      const fade = 0.35 + 0.65 * (t.pts[0][0] / W);
      b.strokeStyle = `rgba(127,169,203,${0.20 * fade})`; b.lineWidth = t.w; b.lineJoin = 'round'; b.lineCap = 'round';
      b.beginPath(); t.pts.forEach(([px, py], i) => i ? b.lineTo(px, py) : b.moveTo(px, py)); b.stroke();
      for (const p of [t.pts[0], t.pts[t.pts.length - 1]]) {
        b.beginPath(); b.arc(p[0], p[1], 3.2, 0, 7); b.strokeStyle = `rgba(127,169,203,${0.34 * fade})`; b.lineWidth = 1.4; b.stroke();
      }
    }
  }

  function at(t, s) {
    let i = 1; while (i < t.acc.length - 1 && t.acc[i] < s) i++;
    const a = t.pts[i - 1], c = t.pts[i], seg = t.acc[i] - t.acc[i - 1] || 1, f = Math.min(1, Math.max(0, (s - t.acc[i - 1]) / seg));
    return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f];
  }

  function spawn() {
    const t = traces[Math.floor(Math.random() * traces.length)];
    if (t) pulses.push({ t, s: 0, v: 140 + Math.random() * 160, rev: Math.random() < 0.5 });
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    if (!W || !H || !canvas.isConnected) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build(); pulses = []; flashes = [];
    draw(0);
  }

  function draw(dt) {
    if (!base || !base.width || !base.height) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) return;
    ctx.globalCompositeOperation = 'lighter';
    for (const p of pulses) {
      p.s += p.v * dt;
      const TR = 70, steps = 14;
      for (let k = 0; k < steps; k++) {
        const s = p.s - (k / steps) * TR; if (s < 0) break;
        const [x, y] = at(p.t, p.rev ? p.t.L - s : s);
        const a = (1 - k / steps);
        ctx.fillStyle = `rgba(79,200,245,${0.55 * a * a})`;
        ctx.beginPath(); ctx.arc(x, y, k ? 1.8 : 2.6, 0, 7); ctx.fill();
      }
      if (p.s <= p.t.L) {
        const [x, y] = at(p.t, p.rev ? p.t.L - p.s : p.s);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 16);
        g.addColorStop(0, 'rgba(160,230,255,.85)'); g.addColorStop(1, 'rgba(4,130,176,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      }
    }
    for (const p of pulses) if (p.s > p.t.L && !p.done) { p.done = 1; const e = p.rev ? p.t.pts[0] : p.t.pts[p.t.pts.length - 1]; flashes.push({ x: e[0], y: e[1], age: 0 }); }
    pulses = pulses.filter(p => p.s < p.t.L + 70);
    for (const f of flashes) {
      f.age += dt; const k = f.age / 0.7;
      ctx.strokeStyle = `rgba(79,200,245,${0.6 * (1 - k)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(f.x, f.y, 4 + k * 16, 0, 7); ctx.stroke();
    }
    flashes = flashes.filter(f => f.age < 0.7);
    ctx.globalCompositeOperation = 'source-over';
  }

  let acc = 0;
  function loop(ts) {
    if (!canvas.isConnected) return;                       // Seite gewechselt: Animation beenden
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0); last = ts;
    acc += dt; if (acc > 0.32 && pulses.length < 14) { acc = 0; spawn(); }
    draw(dt);
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  }
  const start = () => { if (!raf && !reduce && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };

  resize();
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = 0; resize(); start(); }).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  for (let i = 0; i < 5; i++) spawn(), pulses[i] && (pulses[i].s = Math.random() * pulses[i].t.L);
  start();

  // Lichtkegel folgt der Maus (nur mit Maus/Trackpad)
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      hero.classList.add('lit');
    });
    hero.addEventListener('pointerleave', () => hero.classList.remove('lit'));
  }
}


/* ---------- Hero-Geschichte: Szenen, Live-Werte, Oszilloskop ---------- */
function storyFx(el) {
  const tabs = [...el.querySelectorAll('[data-go]')], scenes = [...el.querySelectorAll('.scene')];
  const vals = [...el.querySelectorAll('.story-vals')], caps = [...el.querySelectorAll('.story-cap')];
  const canvas = el.querySelector('.story-scope canvas'), legend = el.querySelector('.story-scope .legend');
  const geraet = el.querySelector('.geraet'), playBtn = el.querySelector('[data-play]');
  const ctx = canvas.getContext('2d');
  const DUR = 8000, N = scenes.length;
  let cur = 0, t0 = performance.now(), paused = reduce, hover = false, visible = true, raf = 0, last = 0, shift = 0;
  const ease = (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const fmt = (v, d) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const LEG = {
    schutz: [['#ffd166', 'ohne Schutz'], ['#4fc8f5', 'am Gerät']],
    entstoerung: [['#f0a85a', 'vor dem Filter'], ['#4fc8f5', 'nach dem Filter']],
    glaettung: [['#7fa9cb', 'gleichgerichtet'], ['#4fc8f5', 'mit Elko geglättet']],
    wandler: [['#7fa9cb', 'Schaltpulse'], ['#f0a85a', 'Drosselstrom'], ['#4fc8f5', 'Ausgangsspannung']]
  };

  function show(i) {
    cur = (i + N) % N; t0 = performance.now(); el.dataset.scene = cur;
    [scenes, vals, caps].forEach(list => list.forEach((n, k) => n.classList.toggle('on', k === cur)));
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === cur); b.style.setProperty('--p', k < cur ? 1 : 0); });
    const typ = caps[cur]?.dataset.typ;
    legend.innerHTML = (LEG[typ] || []).map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('');
    frame(performance.now(), true);
  }

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!w) return;
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function trace(color, fn, w = 1.8, dash) {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash || []);
    for (let x = 0; x <= W - 2; x += 1.5) { const y = fn(x / W); x ? ctx.lineTo(x, H / 2 - y * (H / 2 - 6)) : ctx.moveTo(x, H / 2 - y * (H / 2 - 6)); }
    ctx.stroke(); ctx.setLineDash([]);
  }

  function scope(typ, p) {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W) return;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(127,169,203,.16)'; ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(i * W / 8, 0); ctx.lineTo(i * W / 8, H); ctx.stroke(); }
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, i * H / 4); ctx.lineTo(W, i * H / 4); ctx.stroke(); }
    const ph = shift, TAU = Math.PI * 2;
    ctx.shadowColor = '#4fc8f5';
    if (typ === 'schutz') {
      const sine = (u) => 0.32 * Math.sin(TAU * (u * 3 + ph));
      const spike = (u, h) => { const c = ((u * 3 + ph) % 1 + 1) % 1, d = c - 0.62; return d > 0 && d < 0.09 ? h * Math.sin(Math.PI * d / 0.09) : 0; };
      trace('rgba(255,209,102,.75)', u => Math.min(1.05, sine(u) + spike(u, 1.6)), 1.4, [4, 4]);
      const clamp = 0.32 * 710 / 325 * p + 1.6 * (1 - p);
      ctx.shadowBlur = 6; trace('#4fc8f5', u => sine(u) + Math.min(spike(u, 1.6), Math.max(0, clamp - 0.32))); ctx.shadowBlur = 0;
    } else if (typ === 'entstoerung') {
      const sine = (u) => 0.6 * Math.sin(TAU * (u * 2 + ph));
      const n = (u) => 0.16 * (Math.sin(u * 410 + ph * 90) * Math.sin(u * 137 - ph * 40) + 0.5 * Math.sin(u * 900 + ph * 300));
      trace('rgba(240,168,90,.7)', u => sine(u) + n(u), 1.2);
      ctx.shadowBlur = 6; trace('#4fc8f5', u => sine(u) + n(u) * (1 - p) * 0.95); ctx.shadowBlur = 0;
    } else if (typ === 'glaettung') {
      const tau = 0.01 + p * p * 1.6;
      trace('rgba(127,169,203,.7)', u => -0.75 + 1.5 * Math.abs(Math.sin(TAU * (u * 2 + ph))), 1.2, [3, 3]);
      // Kondensator lädt sich am Scheitel auf und entlädt sich langsam (RC)
      let v = 0; const pts = [];
      for (let k = 0, steps = 400; k <= steps; k++) { const u = k / steps, rect = Math.abs(Math.sin(TAU * (u * 2 + ph)));
        v = rect > v ? rect : v * Math.exp(-(1 / steps) / tau); pts.push(v); }
      ctx.shadowBlur = 6; trace('#4fc8f5', u => -0.75 + 1.5 * pts[Math.round(u * 400)] * (0.25 + 0.75 * Math.min(1, p * 1.6 + 0.2))); ctx.shadowBlur = 0;
    } else if (typ === 'wandler') {
      const f = 9, duty = 0.3;
      trace('rgba(127,169,203,.75)', u => { const c = ((u * f + ph * 6) % 1 + 1) % 1; return c < duty ? -0.25 : -0.85; }, 1.2);
      trace('#f0a85a', u => { const c = ((u * f + ph * 6) % 1 + 1) % 1; const tri = c < duty ? c / duty : 1 - (c - duty) / (1 - duty); return (-0.2 + 0.4 * tri) * p - 0.1; }, 1.4);
      ctx.shadowBlur = 6; trace('#4fc8f5', u => 0.75 * p + 0.03 * Math.sin(TAU * (u * f + ph * 6)) * (1 - p) - 0.05); ctx.shadowBlur = 0;
    }
  }

  function frame(now, force) {
    const k = reduce ? 1 : Math.min(1, (now - t0) / (DUR * 0.7)), p = ease(k);
    vals[cur]?.querySelectorAll('[data-von]').forEach(n => {
      const v = +n.dataset.von + (+n.dataset.bis - +n.dataset.von) * p, d = +n.dataset.dez || 0;
      n.textContent = fmt(v, d);
      if (n.hasAttribute('data-geraet') && geraet) geraet.textContent = fmt(v, d) + ' ' + (n.parentElement.querySelector('em')?.textContent || '');
    });
    const fill = scenes[cur]?.querySelector('.cap-fill'); if (fill) fill.style.transform = `scaleY(${p.toFixed(3)})`;
    tabs[cur]?.style.setProperty('--p', reduce ? 1 : Math.min(1, (now - t0) / DUR).toFixed(3));
    scope(caps[cur]?.dataset.typ, p);
  }

  function loop(now) {
    if (!el.isConnected) return;
    const dt = last ? now - last : 0; last = now;
    if (paused || hover) t0 += dt;                         // Zeit anhalten
    else shift += dt / 1000 * 0.25;
    if (!paused && !hover && now - t0 >= DUR) show(cur + 1);
    frame(now);
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  }
  const run = () => { if (!raf && visible && !document.hidden && !reduce) { last = 0; raf = requestAnimationFrame(loop); } };

  tabs.forEach(b => b.addEventListener('click', () => show(+b.dataset.go)));
  el.querySelector('[data-prev]').addEventListener('click', () => show(cur - 1));
  el.querySelector('[data-next]').addEventListener('click', () => show(cur + 1));
  playBtn.addEventListener('click', () => { paused = !paused; playBtn.textContent = paused ? '▶' : '❚❚'; playBtn.setAttribute('aria-label', paused ? 'Abspielen' : 'Pause'); });
  el.querySelector('.story-tabs').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { show(cur + (e.key === 'ArrowRight' ? 1 : -1)); tabs[cur].focus(); }
  });
  el.querySelector('.story-stage').addEventListener('pointerenter', () => hover = true);
  el.querySelector('.story-stage').addEventListener('pointerleave', () => hover = false);
  if (reduce) { playBtn.textContent = '▶'; playBtn.disabled = true; }
  new ResizeObserver(() => { size(); frame(performance.now(), true); }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(el);
  document.addEventListener('visibilitychange', run);
  size(); show(0); run();
}

/* ---------- Zähler: 49.800+ zählt beim Erscheinen hoch ---------- */
function countUp(el) {
  const m = el.textContent.trim().match(/^([\d.]+)(.*)$/);
  if (!m || reduce) return;
  const target = parseInt(m[1].replace(/\./g, ''), 10), rest = m[2], grouped = m[1].includes('.');
  const fmt = (v) => grouped ? v.toLocaleString('de-DE') : String(v);
  const t0 = performance.now(), D = 1600;
  el.textContent = fmt(0) + rest;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(target * e)) + rest;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- nach jedem Seitenaufbau ---------- */
window.beckmannMotion = function (root) {
  root.querySelectorAll('canvas.hero-fx').forEach(heroFx);
  root.querySelectorAll('[data-story]').forEach(storyFx);
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((list) => list.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    if (e.target.matches('[data-count]')) countUp(e.target);
    else e.target.classList.add('in');
  }), { rootMargin: '0px 0px -8% 0px' });
  root.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  if (!reduce) {
    root.querySelectorAll('.reveal').forEach(el => { el.classList.add('pre'); io.observe(el); });
  }
};
})();
