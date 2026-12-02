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

/* ---------- Hero-Geschichte: Energie von Station A nach Station B ---------- */
const STAGE = {
  // Schritt 1: Varistor fängt einen Überspannungs-Stoß ab
  schutz: `
    <text class="rail" x="98" y="62">L</text><text class="rail" x="98" y="184">N</text>
    <path class="w" d="M90 70H190M230 70H510M90 160H510"/>
    <rect class="part" x="190" y="61" width="40" height="18" rx="2"/><path class="w" d="M194 70H226"/>
    <text class="lbl" x="210" y="54">Sicherung</text>
    <path class="w" d="M330 70V96M330 134V160"/>
    <rect class="part var-body" x="318" y="96" width="24" height="38" rx="2"/><path class="part-line" d="M308 142H314L352 90"/>
    <rect class="vglow" x="312" y="90" width="36" height="50" rx="6"/>
    <text class="lbl" x="362" y="104" style="text-anchor:start">Varistor</text>
    <path class="flow" d="M90 70H510"/><path class="flow" d="M510 160H90"/>
    <path class="bolt" d="M118 22L104 46H114L106 64L126 36H115L122 22Z"/>
    <path class="surge" pathLength="1000" d="M90 70H330V160H90"/>
    <path class="surge-rest" pathLength="1000" d="M330 70H510"/>`,
  // Schritt 2: X-/Y-Kondensatoren und stromkompensierte Drossel
  entstoerung: `
    <text class="rail" x="98" y="62">L</text><text class="rail" x="98" y="184">N</text>
    <path class="w" d="M90 70H280M360 70H510M90 160H280M360 160H510"/>
    <path class="w" d="M280 70a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0a10 10 0 0 1 20 0M280 160a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0a10 10 0 0 0 20 0"/>
    <path class="part-line" d="M282 108H358M282 122H358"/>
    <text class="lbl" x="320" y="48">Stromkomp. Drossel</text>
    <path class="w" d="M175 70V106M175 124V160"/><path class="part-line" d="M161 106H189M161 124H189"/>
    <text class="lbl" x="175" y="196">X-Kondensator</text>
    <path class="w" d="M430 70V92M430 138V160M430 100V115H470M430 130V115"/><path class="part-line" d="M418 92H442M418 100H442M418 130H442M418 138H442"/>
    <path class="part-line" d="M470 107V123M476 110V120M482 113V117"/>
    <text class="lbl" x="440" y="196">Y-Kondensatoren</text>
    <path class="noise" d="M90 70l8-9l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l6-9"/>
    <path class="noise" d="M90 160l8 9l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l8-18l8 18l6 9"/>
    <path class="flow" d="M360 70H510"/><path class="flow" d="M510 160H360"/>`,
  // Schritt 3: Gleichrichter + Elektrolytkondensator
  glaettung: `
    <text class="rail" x="98" y="62">L</text><text class="rail" x="98" y="184">N</text>
    <path class="w" d="M90 70H190M90 160H190M270 70H510M270 160H510"/>
    <rect class="part" x="190" y="55" width="80" height="120" rx="3"/>
    <path class="part-line" d="M230 85L260 115L230 145L200 115Z"/><path class="part-line" d="M214 99l10 0l-5 7zM236 99l10 0l-5 7z"/>
    <text class="lbl" x="230" y="196">Gleichrichter</text>
    <text class="rail" x="282" y="62">+</text><text class="rail" x="282" y="184">−</text>
    <path class="w" d="M370 70V100M370 116V160"/><path class="part-line" d="M352 100H388"/><path class="part-line" d="M352 118Q370 108 388 118"/>
    <path class="part-line" d="M350 86H358M354 82V90"/>
    <rect class="fill-track" x="400" y="84" width="10" height="62"/><rect class="cap-fill" x="400" y="84" width="10" height="62"/>
    <text class="lbl" x="420" y="196">Elko</text>
    <path class="flow ac" d="M90 70H190"/><path class="flow ac" d="M190 160H90"/>
    <path class="flow" d="M270 70H510"/><path class="flow" d="M510 160H270"/>`,
  // Schritt 4: Tiefsetzsteller mit Speicherdrossel
  wandler: `
    <text class="rail" x="98" y="62">+ 325 V</text><text class="rail" x="98" y="184">−</text>
    <path class="w" d="M90 70H160M200 70H280M370 70H510M90 160H510"/>
    <line class="sw" x1="160" y1="70" x2="198" y2="70"/><circle class="node" cx="160" cy="70" r="3"/><circle class="node" cx="200" cy="70" r="3"/>
    <text class="lbl" x="180" y="48">Schalter</text>
    <path class="w" d="M240 70V104M240 126V160"/><path class="part-line" d="M228 126H252L240 106ZM228 104H252"/>
    <path class="w ind" d="M280 70a11 11 0 0 1 22.5 0a11 11 0 0 1 22.5 0a11 11 0 0 1 22.5 0a11 11 0 0 1 22.5 0"/>
    <text class="lbl" x="325" y="44">Speicherdrossel</text>
    <path class="w" d="M440 70V106M440 124V160"/><path class="part-line" d="M426 106H454M426 124H454"/>
    <text class="lbl" x="440" y="196">Ausgangskondensator</text>
    <path class="flow pwm" d="M90 70H280"/><path class="flow" d="M370 70H510"/><path class="flow" d="M510 160H90"/>`
};

function story(a) {
  const sz = a.szenen || [];
  if (!sz.length) return '';
  const st = a.stationen || {};
  const num = (v) => esc(String(v));
  return `<div class="story" data-story>
    <div class="story-tabs" role="tablist" aria-label="Schritte">${sz.map((z, i) =>
      `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" data-go="${i}"><span class="no">0${i + 1}</span><span class="tt">${esc(z.titel)}</span><i class="bar"></i></button>`).join('')}</div>
    <div class="story-stage"><svg viewBox="0 0 600 210" role="img" aria-label="Schaltbild: Energie fließt von ${esc(st.a?.name || 'Station A')} zu ${esc(st.b?.name || 'Station B')}">
      <g class="station"><rect x="20" y="38" width="70" height="146" rx="4"/>
        <path class="part-line" d="M55 54L43 104M55 54L67 104M46 68H64M44 84H66M48 70L62 86M62 70L48 86"/>
        <path class="sine" d="M37 140q4.5-10 9 0t9 0t9 0t9 0"/>
        <text class="st-name" x="55" y="166">${esc(st.a?.name || 'Station A')}</text></g>
      <g class="station"><rect x="510" y="38" width="70" height="146" rx="4"/>
        <rect class="screen" x="518" y="52" width="54" height="30" rx="2"/><text class="geraet" x="545" y="72">–</text>
        <circle class="led" cx="545" cy="100" r="4"/>
        <rect class="part" x="530" y="116" width="30" height="22" rx="2"/><path class="part-line" d="M535 112V116M545 112V116M555 112V116M535 138V142M545 138V142M555 138V142"/>
        <text class="st-name" x="545" y="166">${esc(st.b?.name || 'Station B')}</text></g>
      ${sz.map((z, i) => `<g class="scene${i ? '' : ' on'}" data-i="${i}">${STAGE[z.typ] || ''}</g>`).join('')}
    </svg>
    <div class="st-sub"><span>${esc(st.a?.text || '')}</span><span>${esc(st.b?.text || '')}</span></div></div>
    ${sz.map((z, i) => `<div class="story-vals${i ? '' : ' on'}" data-i="${i}">${(z.werte || []).map(w =>
      `<div class="val"><small>${esc(w.label)}</small><b><span data-von="${num(w.von)}" data-bis="${num(w.bis)}" data-dez="${num(w.nachkomma || 0)}"${w.am_geraet ? ' data-geraet' : ''}>${esc(Number(w.bis).toLocaleString('de-DE'))}</span> <em>${esc(w.einheit || '')}</em></b></div>`).join('')}</div>`).join('')}
    <div class="story-scope"><canvas aria-hidden="true"></canvas><div class="legend"></div></div>
    ${sz.map((z, i) => `<div class="story-cap${i ? '' : ' on'}" data-i="${i}" data-typ="${esc(z.typ)}"><h3>${esc(z.ueberschrift || z.titel)}</h3><p>${esc(z.text)}</p>
      ${(z.bauteile || []).length ? `<div class="chips">${z.bauteile.map(b => `<a href="#/produkte">${esc(b)}</a>`).join('')}</div>` : ''}</div>`).join('')}
    <div class="story-ctrl"><button type="button" data-prev aria-label="Vorheriger Schritt">‹</button><button type="button" data-play aria-label="Pause">❚❚</button><button type="button" data-next aria-label="Nächster Schritt">›</button>
      ${a.hinweis_werte ? `<span class="story-note">${esc(a.hinweis_werte)}</span>` : ''}</div>
  </div>`;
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
      <div class="fig">${story(a)}</div></div>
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
