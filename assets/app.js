/* Beckmann Elektronik – liest alle Inhalte aus /content/*.json und baut daraus die Seiten.
   Inhalte werden NICHT hier geändert, sondern in den JSON-Dateien. */
{
const cache = {};
const load = (f) => cache[f] || (cache[f] = fetch(f, { cache: 'no-cache' }).then(r => {
  if (!r.ok) throw new Error(f + ' (' + r.status + ')');
  return r.text().then(t => { try { return JSON.parse(t); } catch (e) { throw new Error(f + ': ' + e.message); } });
}));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
  .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>').replace(/\n/g, '<br>');
const href = (l) => esc(l || '#/');
const img = (src, alt, cls = '') => src
  ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" class="${cls}" data-ph="${esc(alt)}">`
  : `<div class="ph ${cls}">${esc(alt)}</div>`;
const btn = (b, cls = '') => b ? `<a class="btn ${cls}" href="${href(b.link)}">${esc(b.label)}</a>` : '';
const datum = (d) => { const [y, m, t] = String(d).split('-'); return t ? `${t}.${m}.${y}` : esc(d); };

/* Mini-Format für Absätze: "## " Überschrift, "### " Unterüberschrift, "- " Aufzählung */
function absaetze(list = []) {
  let out = '', ul = false;
  for (const raw of list) {
    const a = String(raw);
    if (a.startsWith('- ')) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${linkify(a.slice(2))}</li>`; continue; }
    if (ul) { out += '</ul>'; ul = false; }
    if (a.startsWith('### ')) out += `<h4>${esc(a.slice(4))}</h4>`;
    else if (a.startsWith('## ')) out += `<h3>${esc(a.slice(3))}</h3>`;
    else if (a.trim()) out += `<p>${linkify(a)}</p>`;
  }
  return out + (ul ? '</ul>' : '');
}

/* Bilder, die nicht laden, werden durch einen beschrifteten Platzhalter ersetzt */
document.addEventListener('error', (e) => {
  const t = e.target;
  if (t.tagName === 'IMG' && t.dataset.ph !== undefined) {
    const d = document.createElement('div');
    d.className = 'ph ' + t.className; d.textContent = t.dataset.ph || 'Bild';
    t.replaceWith(d);
  }
}, true);

const BAND_COLORS = ['#7a4a1f', '#111', '#d22', '#f08a1c', '#e8c51a', '#2a9a49', '#036d94', '#7d3cc2'];

function heroArt() {
  // Zeichnung passiver Bauteile auf Platinenraster (rein dekorativ)
  let grid = '';
  for (let x = 20; x < 560; x += 28) for (let y = 20; y < 380; y += 28) grid += `<circle cx="${x}" cy="${y}" r="1.4" fill="#1d5b7c"/>`;
  return `<svg viewBox="0 0 560 385" role="img" aria-label="Passive Bauelemente: Widerstand, Elektrolytkondensator, Varistor, Ringkerndrossel">
  <defs>
    <linearGradient id="cap" x1="0" x2="1"><stop offset="0" stop-color="#0f5577"/><stop offset=".55" stop-color="#0482b0"/><stop offset="1" stop-color="#0b4462"/></linearGradient>
    <linearGradient id="res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dcb2"/><stop offset="1" stop-color="#c9a571"/></linearGradient>
    <linearGradient id="cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a85a"/><stop offset="1" stop-color="#a85d1e"/></linearGradient>
    <radialGradient id="var" cx=".4" cy=".35"><stop offset="0" stop-color="#7fcbef"/><stop offset="1" stop-color="#035a7c"/></radialGradient>
    <linearGradient id="chg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4fc8f5" stop-opacity=".75"/><stop offset="1" stop-color="#4fc8f5" stop-opacity=".1"/></linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="capclip"><rect x="0" y="0" width="110" height="175" rx="16"/></clipPath>
  </defs>
  <rect width="560" height="385" rx="4" fill="#062a3e" fill-opacity=".72" stroke="#1d5b7c"/>${grid}
  <g class="cu" stroke="#c98a3d" stroke-width="5" fill="none" opacity=".55" stroke-linejoin="round">
    <path d="M20 300 H170 V230 H300"/><path d="M540 80 H430 V150 H360"/><path d="M290 132 H330 V60 H455"/><path d="M405 365 V375 H230 V350"/><path d="M40 132 H22 V40 H250"/>
  </g>
  <g class="sig" stroke="#8fe0ff" stroke-width="3" fill="none" filter="url(#glow)" stroke-linecap="round" stroke-linejoin="round">
    <path pathLength="100" d="M20 300 H170 V230 H300" style="--d:0s"/><path pathLength="100" d="M540 80 H430 V150 H360" style="--d:1.1s"/>
    <path pathLength="100" d="M290 132 H330 V60 H455" style="--d:2.2s"/><path pathLength="100" d="M40 132 H22 V40 H250" style="--d:.6s"/><path pathLength="100" d="M405 365 V375 H230 V350" style="--d:1.7s"/>
  </g>
  <!-- Widerstand -->
  <g class="pop" style="--d:.15s"><g transform="translate(40 92)">
    <line x1="0" y1="40" x2="250" y2="40" stroke="#cfd6e3" stroke-width="5" stroke-linecap="round"/>
    <rect x="50" y="10" width="150" height="60" rx="26" fill="url(#res)"/>
    <rect x="80" y="10" width="13" height="60" fill="${BAND_COLORS[0]}"/><rect x="104" y="10" width="13" height="60" fill="${BAND_COLORS[1]}"/>
    <rect x="128" y="10" width="13" height="60" fill="${BAND_COLORS[2]}"/><rect x="168" y="10" width="9" height="60" fill="#c8a23a"/>
    <rect x="56" y="16" width="138" height="8" rx="4" fill="#fff" opacity=".35"/>
  </g></g>
  <!-- Elektrolytkondensator -->
  <g class="pop" style="--d:.3s"><g transform="translate(350 150)">
    <line x1="35" y1="170" x2="35" y2="215" stroke="#cfd6e3" stroke-width="5"/><line x1="75" y1="170" x2="75" y2="215" stroke="#cfd6e3" stroke-width="5"/>
    <rect x="0" y="0" width="110" height="175" rx="16" fill="url(#cap)"/>
    <ellipse cx="55" cy="10" rx="55" ry="12" fill="#9fc1d9"/>
    <path d="M40 6 L70 14 M70 6 L40 14" stroke="#5f8fae" stroke-width="3"/>
    <rect x="80" y="20" width="18" height="150" fill="#d7e8f3" opacity=".85"/>
    <text x="89" y="100" font-size="16" fill="#0f5577" text-anchor="middle" font-family="sans-serif" font-weight="700" transform="rotate(-90 89 100)">– – –</text>
    <g clip-path="url(#capclip)"><rect class="charge" x="0" y="0" width="110" height="175" fill="url(#chg)"/></g>
    <rect x="12" y="24" width="10" height="140" rx="5" fill="#fff" opacity=".18"/>
  </g></g>
  <!-- Varistor-Scheibe -->
  <g class="pop" style="--d:.45s"><g transform="translate(120 205)">
    <line x1="35" y1="85" x2="35" y2="140" stroke="#cfd6e3" stroke-width="4"/><line x1="65" y1="85" x2="65" y2="140" stroke="#cfd6e3" stroke-width="4"/>
    <circle cx="50" cy="50" r="50" fill="url(#var)"/>
    <text x="50" y="47" font-size="13" fill="#fff" text-anchor="middle" font-family="sans-serif" font-weight="700">14K</text>
    <text x="50" y="64" font-size="13" fill="#fff" text-anchor="middle" font-family="sans-serif">471</text>
    <circle class="surge" cx="50" cy="50" r="50" fill="none" stroke="#8fe0ff" stroke-width="2"/>
  </g></g>
  <!-- Ringkerndrossel -->
  <g class="pop" style="--d:.6s"><g transform="translate(250 250)">
    <circle class="field" cx="50" cy="50" r="74" fill="none" stroke="#4fc8f5" stroke-width="1.5" stroke-dasharray="3 9" opacity=".7"/>
    <circle cx="50" cy="50" r="46" fill="none" stroke="#3b3f47" stroke-width="26"/>
    ${Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; const c = Math.cos(a), s = Math.sin(a);
      return `<line x1="${50 + c * 30}" y1="${50 + s * 30}" x2="${50 + c * 62}" y2="${50 + s * 62}" stroke="url(#cu)" stroke-width="5" stroke-linecap="round"/>`; }).join('')}
  </g></g>
  <!-- SMD-Bauteile -->
  <g fill="#c9ccd2"><rect x="455" y="40" width="44" height="22" rx="2"/><rect x="455" y="40" width="9" height="22" fill="#e7e9ec"/><rect x="490" y="40" width="9" height="22" fill="#e7e9ec"/></g>
  <g><rect x="250" y="40" width="44" height="22" rx="2" fill="#1b1d22"/><rect x="250" y="40" width="9" height="22" fill="#e7e9ec"/><rect x="285" y="40" width="9" height="22" fill="#e7e9ec"/><text x="272" y="56" font-size="11" fill="#fff" text-anchor="middle" font-family="monospace">103</text></g>
</svg>`;
}


function scopeHud() {
  // Oszilloskop-Anzeige: RC-Lade- und Entladekurve, läuft endlos durch
  const P = 120, h = 44, pts = [];
  for (let i = 0; i <= 2 * P; i += 2) { const t = i % P, half = P / 2;
    const v = t < half ? 1 - Math.exp(-t / 11) : Math.exp(-(t - half) / 11) * (1 - Math.exp(-half / 11));
    pts.push(`${i},${(h - 4 - v * (h - 10)).toFixed(1)}`); }
  return `<div class="scope" aria-hidden="true"><div class="scope-top"><span>CH1</span><span>U<sub>C</sub>(t)</span></div>
    <svg viewBox="0 0 ${P} ${h}" preserveAspectRatio="none"><g class="scope-grid">${[1, 2, 3].map(i => `<line x1="${i * 30}" y1="0" x2="${i * 30}" y2="${h}"/>`).join('')}<line x1="0" y1="${h / 2}" x2="${P}" y2="${h / 2}"/></g>
    <g class="trace"><polyline points="${pts.join(' ')}"/></g></svg></div>`;
}

/* ---------- Schaltzeichen für die Produktkacheln ---------- */
const SYM = {
  cap: '<path d="M3 16H13M19 16H29M13 7V25M19 7V25"/>',
  capp: '<path d="M3 16H13M13 7V25M21 7Q16.5 16 21 25M18.6 16H29M6 9H10M8 7V11"/>',
  ind: '<path d="M2 19H5a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0H30"/>',
  core: '<path d="M2 21H5a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0H30M5 13H27M5 10H27"/>',
  choke: '<path d="M2 12H5a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0a2.75 2.75 0 0 1 5.5 0H30M5 15H27M5 17H27M2 20H5a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0H30"/>',
  bead: '<path d="M2 16H9M23 16H30"/><rect x="9" y="11" width="14" height="10" fill="currentColor" fill-opacity=".25"/><path d="M12 24L20 8"/>',
  xfmr: '<path d="M10 2V6a2.5 2.5 0 0 0 0 5a2.5 2.5 0 0 0 0 5a2.5 2.5 0 0 0 0 5a2.5 2.5 0 0 0 0 5V30M22 2V6a2.5 2.5 0 0 1 0 5a2.5 2.5 0 0 1 0 5a2.5 2.5 0 0 1 0 5a2.5 2.5 0 0 1 0 5V30M15 4V28M17 4V28"/>',
  coil: '<path d="M16 16m-2 0a2 2 0 1 1 4 0a4 4 0 1 1-8 0a6 6 0 1 1 12 0a8 8 0 1 1-16 0a10 10 0 1 1 20 0"/>',
  ntc: '<path d="M2 16H9M23 16H30"/><rect x="9" y="12" width="14" height="8"/><path d="M5 26H9L25 6"/><text x="25" y="29" font-size="8" fill="currentColor" stroke="none" font-family="sans-serif">ϑ</text>',
  var: '<path d="M2 16H9M23 16H30"/><rect x="9" y="12" width="14" height="8"/><path d="M5 26H9L25 6"/><text x="24" y="29" font-size="8" fill="currentColor" stroke="none" font-family="sans-serif">U</text>',
  tvs: '<path d="M2 16H8M24 16H30M8 9L16 16L8 23ZM24 9L16 16L24 23ZM14 8L16 9V23L18 24"/>',
  gdt: '<circle cx="16" cy="16" r="9"/><path d="M2 16H12.5M19.5 16H30"/><circle cx="16" cy="16" r="1" fill="currentColor"/>'
};
const SYM_REGELN = [[/transformator|übertrager/i, 'xfmr'], [/ladespule/i, 'coil'], [/stromkompensiert|datenleitung/i, 'choke'], [/ferrit/i, 'bead'],
  [/pfc/i, 'core'], [/drossel|spule|induktiv/i, 'ind'], [/tvs/i, 'tvs'], [/ableiter/i, 'gdt'], [/varistor/i, 'var'], [/ntc|ptc|thermistor|temperatur/i, 'ntc'],
  [/elektrolyt|tantal|polymer|doppelschicht/i, 'capp'], [/kondensator/i, 'cap']];
const GRUPPEN_SYM = [[/kondensator/i, 'cap'], [/indukt|ferrit/i, 'ind'], [/schutz|sensor/i, 'var']];
const symbol = (name, regeln = SYM_REGELN, fallback = 'cap') => {
  const k = (regeln.find(([re]) => re.test(name)) || [0, fallback])[1];
  return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYM[k]}</svg>`;
};

/* ---------- Abschnitt-Typen ---------- */
const R = {
  async hero(a) {
    const zeilen = String(a.ueberschrift || '').split(/(?<=[.!?])\s+/);
    return `<section class="hero"><canvas class="hero-fx" aria-hidden="true"></canvas><div class="wrap hero-grid">
      <div class="hero-copy">${a.unterzeile ? `<p class="hero-kicker"><span class="led"></span>${esc(a.unterzeile)}</p>` : ''}
      <h1>${zeilen.map((z, i) => `<span class="ln"><span style="--i:${i}">${esc(z)}</span></span>`).join('')}</h1>
      <p class="hero-text">${esc(a.text)}</p>
      <div class="btns">${(a.buttons || []).map((b, i) => btn(b, i ? 'ghost' : '')).join('')}</div></div>
      <div class="fig">${heroArt()}${scopeHud()}</div></div>
      ${(a.kennzahlen || []).length ? `<div class="wrap"><ul class="hero-stats">${a.kennzahlen.map((k, i) =>
        `<li style="--i:${i}"><b data-count>${esc(k.wert)}</b><small>${esc(k.label)}</small></li>`).join('')}</ul></div>` : ''}
    </section>`;
  },
  async seitenkopf(a) {
    return `<section class="pagehead"><div class="wrap"><h1>${esc(a.ueberschrift)}</h1>${a.text ? `<p>${esc(a.text)}</p>` : ''}${a.button ? `<div class="btns">${btn(a.button, 'ghost')}</div>` : ''}</div></section>`;
  },
  async teaser(a) {
    return `<section class="band alt"><div class="wrap"><div class="grid teaser">${a.eintraege.map(e =>
      `<a class="card" href="${href(e.link)}"><h3>${esc(e.titel)}</h3><p class="muted">${esc(e.text)}</p><span class="arrow">Mehr →</span></a>`).join('')}</div></div></section>`;
  },
  async kategorien(a) {
    return `<section class="band feat" id="produkte"><div class="wrap">
      <div class="feat-head">${a.kicker ? `<p class="feat-kicker">${esc(a.kicker)}</p>` : ''}<h2>${esc(a.ueberschrift)}</h2>${a.einleitung ? `<p class="lead">${esc(a.einleitung)}</p>` : ''}</div>
      ${a.gruppen.map(g => `<div class="feat-group"><h3 class="feat-gt"><span class="ic">${symbol(g.titel, GRUPPEN_SYM)}</span>${esc(g.titel)}<small>${g.eintraege.length} Kategorien</small></h3>
        <ul class="feat-grid">${g.eintraege.map((e, i) => `<li class="feat-item reveal" style="--i:${i % 4}"><span class="ic">${symbol(e, SYM_REGELN, (GRUPPEN_SYM.find(([re]) => re.test(g.titel)) || [0, 'cap'])[1])}</span><span class="t">${esc(e)}</span></li>`).join('')}</ul></div>`).join('')}
      ${(a.absaetze || []).length || a.button ? `<div class="feat-foot"><div class="cols">${absaetze(a.absaetze)}</div>${a.button ? `<div class="btns">${btn(a.button)}</div>` : ''}</div>` : ''}
    </div></section>`;
  },
  async schritte(a) {
    return `<section class="band alt"><div class="wrap"><h2>${esc(a.ueberschrift)}</h2><div class="steps">${a.eintraege.map((e, i) =>
      `<div class="step"><span class="n">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(e.titel)}</h3><p>${esc(e.text)}</p>${a.link ? `<a class="arrow" href="${href(a.link.link)}">${esc(a.link.label)} →</a>` : ''}</div></div>`).join('')}</div></div></section>`;
  },
  async zahlen(a) {
    return `<section class="band dark"><div class="wrap split">
      <div>${a.kicker ? `<div class="kicker">${esc(a.kicker)}</div>` : ''}<h2>${esc(a.ueberschrift)}</h2>${a.unterzeile ? `<h3>${esc(a.unterzeile)}</h3>` : ''}<div class="muted">${absaetze(a.absaetze)}</div>${a.button ? btn(a.button, 'ghost') : ''}</div>
      <div class="stats">${a.eintraege.map(e => `<div class="stat"><b data-count>${esc(e.wert)}</b><span>${esc(e.label)}</span></div>`).join('')}</div>
    </div></section>`;
  },
  async baustein(a) {
    const b = await load('content/bausteine.json');
    const def = b[a.name];
    return def ? render(def) : '';
  },
  async hersteller(a) {
    return `<section class="band"><div class="wrap">
      <div class="split" style="margin-bottom:28px"><h2>${esc(a.ueberschrift)}</h2><div><p>${esc(a.text)}</p>${btn(a.button)}</div></div>
      <div class="mfr">${a.eintraege.map(e => `<article class="card">
        <div class="logo">${e.logo ? `<img src="${esc(e.logo)}" alt="${esc(e.name)}" data-ph="${esc(e.name)}" loading="lazy">` : `<div class="ph">${esc(e.name)}</div>`}</div>
        <h3>${esc(e.name)}</h3>${e.schwerpunkt ? `<p class="muted" style="margin:0">${esc(e.schwerpunkt)}</p>` : ''}
        <ul class="ticks">${(e.punkte || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        <dl class="kv"><dt>Industrie</dt><dd>${esc(e.industrie)}</dd><dt>Applikation</dt><dd>${esc(e.applikation)}</dd></dl>
      </article>`).join('')}</div></div></section>`;
  },
  async produktwissen(a) {
    const d = await load('content/produktwissen.json');
    const gruppen = [...new Set(d.eintraege.map(e => e.gruppe))];
    const id = 'pw' + Math.random().toString(36).slice(2, 7);
    setTimeout(() => {
      const root = document.getElementById(id); if (!root) return;
      root.querySelectorAll('.chip').forEach(c => c.onclick = () => {
        root.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
        const g = c.dataset.g;
        root.querySelectorAll('details').forEach(dt => dt.hidden = g && dt.dataset.g !== g);
      });
    });
    return `<section class="band alt"><div class="wrap" id="${id}">${a.ueberschrift ? `<h2>${esc(a.ueberschrift)}</h2>` : ''}
      <div class="filters"><button class="chip" aria-pressed="true" data-g="">Alle</button>${gruppen.map(g => `<button class="chip" aria-pressed="false" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      <div class="acc">${d.eintraege.map(e => `<details data-g="${esc(e.gruppe)}"><summary>${esc(e.titel)}<span class="grp">${esc(e.gruppe)}</span></summary><div class="body">${absaetze(e.absaetze)}<a class="arrow" href="#/kontakt?thema=${encodeURIComponent(e.titel)}">Beratung anfragen →</a></div></details>`).join('')}</div>
    </div></section>`;
  },
  async katalog(a) {
    const id = 'kt' + Math.random().toString(36).slice(2, 7);
    load(a.datei).then(d => {
      const root = document.getElementById(id); if (!root) return;
      const rows = d.artikel || [];
      const hs = [...new Set(rows.map(r => r.hersteller))].sort(), gs = [...new Set(rows.map(r => r.gruppe))].sort();
      root.querySelector('[name=h]').innerHTML = '<option value="">Alle Hersteller</option>' + hs.map(h => `<option>${esc(h)}</option>`).join('');
      root.querySelector('[name=g]').innerHTML = '<option value="">Alle Gruppen</option>' + gs.map(g => `<option>${esc(g)}</option>`).join('');
      const draw = () => {
        const q = root.querySelector('[name=q]').value.trim().toLowerCase();
        const h = root.querySelector('[name=h]').value, g = root.querySelector('[name=g]').value;
        const hit = rows.filter(r => (!h || r.hersteller === h) && (!g || r.gruppe === g) && (!q || (r.nr + ' ' + r.hersteller + ' ' + r.beschreibung).toLowerCase().includes(q)));
        root.querySelector('.count').textContent = `${hit.length} von ${rows.length} Artikeln in dieser Datei` + (d.gesamt_im_alten_shop > rows.length ? ` (Auszug, vollständiger Katalog: ${d.gesamt_im_alten_shop.toLocaleString('de-DE')} Artikel)` : '');
        root.querySelector('tbody').innerHTML = hit.slice(0, 200).map(r => `<tr>
          <td class="nr" data-l="Artikel">${esc(r.nr)}</td><td data-l="Hersteller">${esc(r.hersteller)}</td><td data-l="Beschreibung">${esc(r.beschreibung || '–')}</td>
          <td data-l=""><a class="btn small ghost" href="#/kontakt?artikel=${encodeURIComponent(r.nr)}">${esc(a.button_anfrage || 'Anfragen')}</a></td></tr>`).join('')
          || `<tr><td colspan="4">Kein Treffer. Fragen Sie uns trotzdem – wir finden das passende Bauteil.</td></tr>`;
      };
      root.querySelectorAll('input,select').forEach(el => el.oninput = draw);
      draw();
    }).catch(() => { const r = document.getElementById(id); if (r) r.querySelector('.count').textContent = 'Katalog konnte nicht geladen werden.'; });
    return `<section class="band"><div class="wrap" id="${id}"><h2>${esc(a.ueberschrift)}</h2><p class="muted">${esc(a.text)}</p>
      <div class="search"><input name="q" id="katalog-suche" type="search" placeholder="z. B. MKS4, Varistor, 470V" aria-label="Suche"><select name="h" id="katalog-hersteller" aria-label="Hersteller"></select><select name="g" id="katalog-gruppe" aria-label="Gruppe"></select></div>
      <p class="count">Lädt …</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Artikel</th><th>Hersteller</th><th>Beschreibung</th><th></th></tr></thead><tbody></tbody></table></div>
    </div></section>`;
  },
  async 'bild-text'(a) {
    return `<section class="band"><div class="wrap rows">${a.eintraege.map(e => `<div class="row">
      <div class="media">${img(e.bild, e.titel)}</div>
      <div><h2>${esc(e.titel)}</h2><p>${esc(e.text)}</p>${e.punkte?.length ? `<ul class="ticks">${e.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div></div>`).join('')}</div></section>`;
  },
  async karten(a) {
    return `<section class="band alt"><div class="wrap">${a.kicker ? `<h2>${esc(a.kicker)}</h2>` : ''}<div class="grid">${a.eintraege.map(e =>
      `<div class="card"><h3>${esc(e.titel)}</h3>${absaetze(e.absaetze)}${e.punkte?.length ? `<ul class="ticks">${e.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>
      ${a.button ? `<div style="margin-top:22px">${btn(a.button)}</div>` : ''}</div></section>`;
  },
  async text(a) {
    return `<section class="band"><div class="wrap ${a.bild ? 'row' : ''}">
      <div class="prose">${a.ueberschrift ? `<h2>${esc(a.ueberschrift)}</h2>` : ''}${absaetze(a.absaetze)}${btn(a.button)}</div>
      ${a.bild ? `<div class="media">${img(a.bild, a.bild_alt || '')}</div>` : ''}</div></section>`;
  },
  async fakten(a) {
    return `<section class="band alt"><div class="wrap"><h2>${esc(a.ueberschrift)}</h2><div class="grid">${a.eintraege.map(e =>
      `<div class="card"><h3>${esc(e.titel)}</h3><p class="muted">${esc(e.text)}</p></div>`).join('')}</div></div></section>`;
  },
  async zeitleiste(a) {
    return `<section class="band"><div class="wrap"><h2>${esc(a.ueberschrift)}</h2><div class="tl">${a.eintraege.map(e =>
      `<div><b>${esc(e.jahr)}</b><h4>${esc(e.titel)}</h4>${e.text ? `<p class="muted">${esc(e.text)}</p>` : ''}</div>`).join('')}</div></div></section>`;
  },
  async personen(a) {
    return `<section class="band"><div class="wrap"><h2>${esc(a.ueberschrift)}</h2>${a.text ? `<p class="muted">${esc(a.text)}</p>` : ''}
      <div class="people">${a.eintraege.map(p => `<div class="person">${img(p.bild, p.name)}
        ${p.region ? `<div class="region">${esc(p.region)}</div>` : ''}<h3>${esc(p.name)}</h3>${p.rolle ? `<p class="muted">${esc(p.rolle)}</p>` : ''}
        ${p.telefon ? `<p>Telefon: <a href="tel:${esc(p.telefon.replace(/[^\d+]/g, '').replace('+490', '+49'))}">${esc(p.telefon)}</a></p>` : ''}
        ${p.email ? `<p><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>` : ''}
        ${p.video ? `<p><a class="arrow" href="${esc(p.video)}" target="_blank" rel="noopener">Video ansehen →</a></p>` : ''}</div>`).join('')}</div></div></section>`;
  },
  async 'kontakt-formular'(a, ctx) {
    const s = await load('content/site.json'); const f = s.firma;
    return `<section class="band alt"><div class="wrap contact-grid">
      <div class="addr"><h2>${esc(a.ueberschrift)}</h2><h4>${esc(f.rechtsform)}</h4><p>${esc(f.strasse)}<br>${esc(f.plz_ort)}</p>
        <p>Telefon: ${esc(f.telefon)}<br>Fax: ${esc(f.fax)}</p><p><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></p>
        <p><a class="arrow" href="${esc(f.karte_link)}" target="_blank" rel="noopener">Auf Karte ansehen →</a></p></div>
      <div>${formular(s, ctx)}</div></div></section>`;
  },
  async jobs(a) {
    const j = await load('content/jobs.json');
    return `<section class="band"><div class="wrap"><h2>${esc(a.ueberschrift)}</h2><div class="grid">${j.eintraege.map(e =>
      `<a class="card" href="#/karriere/${esc(e.slug)}"><h3>${esc(e.titel)}</h3><p class="muted">${esc(e.einleitung.slice(0, 140))} …</p><span class="arrow">Mehr lesen →</span></a>`).join('')}</div></div></section>`;
  },
  async 'blog-liste'() {
    const b = await load('content/blog.json');
    return `<section class="band"><div class="wrap"><div class="posts">${b.eintraege.map(postCard).join('')}</div></div></section>`;
  },
  async 'blog-vorschau'(a) {
    const b = await load('content/blog.json');
    return `<section class="band"><div class="wrap"><div class="split" style="margin-bottom:20px;align-items:end"><h2>${esc(a.ueberschrift)}</h2><div><a class="arrow" href="#/blog">Alle Artikel →</a></div></div>
      <div class="posts">${b.eintraege.slice(0, a.anzahl || 3).map(postCard).join('')}</div></div></section>`;
  },
  async rechtstext(a) {
    return `<section class="pagehead"><div class="wrap"><h1>${esc(a.ueberschrift)}</h1></div></section>
      <section class="band"><div class="wrap prose">${a._hinweis ? `<div class="note">${esc(a._hinweis)}</div>` : ''}${absaetze(a.absaetze)}</div></section>`;
  }
};

const postCard = (p) => `<a class="post" href="#/blog/${esc(p.slug)}">${img(p.bild, p.titel)}<div class="in"><div class="meta">${datum(p.datum)} · ${esc(p.kategorie)}</div><h3>${esc(p.titel)}</h3></div></a>`;

function formular(s, ctx = {}) {
  const F = s.formulare, A = F.anfrage;
  let vor = '';
  if (ctx.artikel) vor = `Anfrage zu Artikel ${ctx.artikel}: Bitte um Preis und Verfügbarkeit.\nMenge: `;
  else if (ctx.thema) vor = `Beratung zu: ${ctx.thema}\n`;
  const field = (x) => {
    const req = x.pflicht ? ' required' : '', star = x.pflicht ? '*' : '', id = 'f-' + x.name;
    if (x.typ === 'text') return `<label class="full" for="${id}">${esc(x.label)}${star}<textarea id="${id}" name="${esc(x.name)}"${req}>${esc(vor)}</textarea></label>`;
    if (x.typ === 'auswahl') return `<label for="${id}">${esc(x.label)}${star}<select id="${id}" name="${esc(x.name)}"${req}>${x.optionen.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`;
    return `<label for="${id}">${esc(x.label)}${star}<input id="${id}" name="${esc(x.name)}" type="${esc(x.typ || 'text')}"${req}></label>`;
  };
  return `<h3>${esc(A.titel)}</h3><form class="form" id="anfrage" novalidate>
    ${A.felder.map(field).join('')}
    <input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="check full" for="f-consent"><input id="f-consent" type="checkbox" name="einwilligung" required><span>${esc(A.einwilligung)} <a href="#/datenschutz">Datenschutzerklärung</a>*</span></label>
    <div class="full"><button class="btn" type="submit">${esc(A.button)}</button></div>
    <div class="full" id="anfrage-msg" aria-live="polite"></div></form>`;
}

function bindForm(s) {
  const form = document.getElementById('anfrage'); if (!form) return;
  const F = s.formulare, A = F.anfrage, msg = document.getElementById('anfrage-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity?.(); msg.innerHTML = '<div class="msg">Bitte alle Pflichtfelder (*) ausfüllen und die Datenschutzerklärung bestätigen.</div>'; return; }
    const data = Object.fromEntries(new FormData(form));
    if (data._gotcha) return;
    if (!F.endpoint) {
      msg.innerHTML = `<div class="msg"><strong>Vorschau-Modus:</strong> In content/site.json ist noch kein Formular-Dienst eingetragen ("formulare" → "endpoint"), daher wurde nichts gesendet.</div>`;
      return;
    }
    try {
      const r = await fetch(F.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      form.reset(); msg.innerHTML = `<div class="msg">${esc(A.danke)}</div>`;
    } catch { msg.innerHTML = `<div class="msg">${esc(A.fehler)}</div>`; }
  });
}

async function render(abschnitt, ctx) {
  const fn = R[abschnitt.typ];
  if (!fn) return `<div class="wrap note">Unbekannter Abschnitt-Typ: ${esc(abschnitt.typ)}</div>`;
  return fn(abschnitt, ctx);
}

/* ---------- Kopf & Fuß ---------- */
function shell(s) {
  const f = s.firma;
  const nav = s.navigation.map(n => `<a href="${href(n.link)}" data-path="${esc(n.link.slice(1))}">${esc(n.label)}</a>`).join('');
  document.getElementById('top').innerHTML = `<div class="wrap">
    <a class="brand" href="#/">${f.logo ? `<img src="${esc(f.logo)}" alt="${esc(f.name)}" width="244" height="40">` : `<span class="mark">B</span>${esc(f.name)}`}</a>
    <nav class="nav" aria-label="Hauptmenü">${nav}</nav>
    <details class="menu"><summary>Menü</summary><nav class="nav" aria-label="Menü">${nav}</nav></details></div>`;
  const ft = s.footer, nl = s.newsletter;
  const list = (l) => `<ul>${l.map(x => `<li><a href="${href(x.link)}">${esc(x.label)}</a></li>`).join('')}</ul>`;
  document.getElementById('foot').innerHTML = `<div class="wrap cols">
    <div><h4>${esc(f.name)}</h4><p>${esc(f.slogan)}</p></div>
    <div><h4>${esc(ft.kontakt_titel)}</h4><p>${esc(f.telefon)}<br>${esc(f.fax)} (Fax)<br>${esc(f.strasse)}<br>${esc(f.plz_ort)}<br><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></p>${list(ft.downloads)}</div>
    <div><h4>Seiten</h4>${list(ft.spalte_links)}</div>
    <div><h4>Rechtliches</h4>${list(ft.spalte_rechtliches)}</div>
    <div><h4>${esc(nl.titel)}</h4><form class="nl" action="${esc(nl.action)}" method="post" target="_blank">
      <span>${esc(nl.text)}</span><input type="email" name="email" id="nl-email" placeholder="${esc(nl.feld_label)}" aria-label="${esc(nl.feld_label)}" required>
      <label class="check" for="nl-ok"><input type="checkbox" id="nl-ok" name="OPT_IN" value="1" required><span>${esc(nl.einwilligung)}</span></label>
      <button class="btn small" type="submit">${esc(nl.button)}</button></form></div></div>
    <div class="wrap legal">${esc(ft.copyright.replace('{jahr}', new Date().getFullYear()))} · ${esc(f.rechtsform)}</div>`;
}

/* ---------- Router ---------- */
async function route() {
  const main = document.getElementById('app');
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const ctx = Object.fromEntries(new URLSearchParams(qs || ''));
  try {
    const s = await load('content/site.json');
    document.querySelectorAll('.nav a').forEach(a => {
      const p = a.dataset.path; a.toggleAttribute('aria-current', p === path || (p !== '/' && path.startsWith(p + '/')));
      if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
    });
    document.querySelector('.menu')?.removeAttribute('open');
    let html = '', titel = '';
    const seite = s.seiten.find(x => x.pfad === path);
    if (seite) {
      const p = await load(seite.datei); titel = p.titel;
      html = (await Promise.all(p.abschnitte.map(a => render(a, ctx)))).join('');
    } else if (path.startsWith('/blog/')) {
      const b = await load('content/blog.json'); const p = b.eintraege.find(x => x.slug === path.slice(6));
      if (p) {
        titel = p.titel;
        html = `<section class="pagehead"><div class="wrap"><p>${datum(p.datum)} · ${esc(p.kategorie)}</p><h1>${esc(p.titel)}</h1></div></section>
          <section class="band"><div class="wrap"><div class="article-hero">${img(p.bild, p.titel)}</div><article class="prose">${absaetze(p.inhalt)}</article>
          <p style="margin-top:28px"><a class="arrow" href="#/blog">← Alle Artikel</a></p></div></section>`;
      }
    } else if (path.startsWith('/karriere/')) {
      const j = await load('content/jobs.json'); const e = j.eintraege.find(x => x.slug === path.slice(10)); const g = j.gemeinsam;
      if (e) {
        titel = e.titel;
        html = `<section class="pagehead"><div class="wrap"><p>Karriere @ Beckmann</p><h1>${esc(e.titel)}</h1></div></section>
          <section class="band"><div class="wrap"><p class="prose">${esc(e.einleitung)}</p>
          <div class="job-lists">${e.listen.map(l => `<div class="card"><h3>${esc(l.titel)}</h3><ul class="ticks">${l.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>
          <h3>${esc(g.wir_bieten_titel)}</h3><div class="benefits">${g.wir_bieten.map(b => `<span>${esc(b)}</span>`).join('')}</div>
          <div class="card"><h3>Bewerben</h3><p>${esc(g.bewerben_text)}</p><p>${linkify(g.bewerben_kontakt)}</p>
          <a class="btn" href="mailto:${esc(s.firma.karriere_email)}?subject=${encodeURIComponent('Bewerbung: ' + e.titel)}">Jetzt bewerben</a></div>
          <p style="margin-top:28px"><a class="arrow" href="#/karriere">← Alle Stellen</a></p></div></section>`;
      }
    }
    if (!html) { titel = 'Seite nicht gefunden'; html = `<section class="pagehead"><div class="wrap"><h1>Seite nicht gefunden</h1><p>Diese Seite gibt es nicht (mehr).</p><div class="btns"><a class="btn" href="#/">Zur Startseite</a></div></div></section>`; }
    main.innerHTML = html;
    document.title = titel ? `${titel} – ${s.firma.name}` : s.firma.name;
    bindForm(s);
    window.scrollTo(0, 0);
    window.beckmannMotion?.(main);
  } catch (err) {
    if (location.protocol === 'file:') {
      main.innerHTML = `<div class="wrap loading"><p><strong>Die Seite wurde direkt als Datei geöffnet.</strong></p><p class="muted">So darf der Browser die Inhalte (JSON-Dateien) nicht laden. Bitte im Website-Ordner <strong>„Vorschau starten.bat“</strong> doppelklicken. Die Website öffnet sich dann unter http://localhost:8080.</p></div>`;
      return;
    }
    main.innerHTML = `<div class="wrap loading"><p><strong>Inhalt konnte nicht geladen werden.</strong></p><p class="muted">${esc(err.message)} – bitte die JSON-Datei prüfen (fehlt ein Komma oder Anführungszeichen?).</p></div>`;
  }
}

load('content/site.json').then(shell).catch(() => {});
addEventListener('hashchange', route);
route();
}
