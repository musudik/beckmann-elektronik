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
/* Sprache: Adressen mit #/en/… zeigen die englischen Inhalte aus content/en/ */
let LANG = 'de';
const T = {
  de: { kategorien: 'Kategorien', alle_artikel: 'Alle Artikel', menue: 'Menü', mehr_lesen: 'Mehr lesen', suchen: 'Suchen', sprache: 'Sprache', schritt_vor: 'Nächster Schritt', schritt_zurueck: 'Vorheriger Schritt' },
  en: { kategorien: 'categories', alle_artikel: 'All articles', menue: 'Menu', mehr_lesen: 'Read more', suchen: 'Search', sprache: 'Language', schritt_vor: 'Next step', schritt_zurueck: 'Previous step' }
};
const t = (k) => (T[LANG] || T.de)[k];
const link = (l) => { l = l || '#/'; return LANG === 'en' && l.startsWith('#/') && !l.startsWith('#/en') ? '#/en' + l.slice(1) : l; };
const href = (l) => esc(link(l));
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
const SYM_REGELN = [[/transformator|übertrager|transformer/i, 'xfmr'], [/ladespule|charging coil/i, 'coil'], [/stromkompensiert|datenleitung|common mode|data line/i, 'choke'], [/ferrit/i, 'bead'],
  [/pfc/i, 'core'], [/drossel|spule|induktiv|inductor|choke|coil/i, 'ind'], [/tvs/i, 'tvs'], [/ableiter|arrester/i, 'gdt'], [/varistor/i, 'var'], [/ntc|ptc|thermistor|temperatur/i, 'ntc'],
  [/elektrolyt|electrolytic|tantal|polymer|doppelschicht|double-layer/i, 'capp'], [/kondensator|capacitor/i, 'cap']];
const GRUPPEN_SYM = [[/kondensator|capacitor/i, 'cap'], [/indukt|ferrit/i, 'ind'], [/schutz|sensor|protection/i, 'var']];
const symbol = (name, regeln = SYM_REGELN, fallback = 'cap') => {
  const k = (regeln.find(([re]) => re.test(name)) || [0, fallback])[1];
  return `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYM[k]}</svg>`;
};

/* Funktionen, die nach dem Einsetzen der Seite laufen (Akkordeons, Schritte) */
const nachher = [];

/* ---------- Abschnitt-Typen ---------- */
const R = {
  async hero(a) {
    const zeilen = String(a.ueberschrift || '').split(/(?<=[.!?])\s+/);
    return `<section class="hero"><canvas class="hero-fx" aria-hidden="true"></canvas><div class="wrap hero-grid">
      <div class="hero-copy">${a.unterzeile ? `<p class="hero-kicker"><span class="led"></span>${esc(a.unterzeile)}</p>` : ''}
      <h1>${zeilen.map((z, i) => `<span class="ln"><span style="--i:${i}">${esc(z)}</span></span>`).join('')}</h1>
      <p class="hero-text">${esc(a.text)}</p>
      ${a.suche ? `<form class="hero-search" role="search" data-ziel="${esc(a.suche.ziel || '#/produkte')}">
        <label for="hero-q">${esc(a.suche.label)}</label>
        <div class="hs-row"><input id="hero-q" name="q" type="search" placeholder="${esc(a.suche.platzhalter)}" autocomplete="off">
        <button type="submit" aria-label="${esc(a.suche.button || t('suchen'))}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button></div></form>` : ''}
      <div class="btns">${(a.buttons || []).map((b, i) => btn(b, i ? 'ghost' : '')).join('')}</div></div>
      <div class="fig">${window.beckmannStory ? window.beckmannStory(a) : ''}</div></div>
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
    const gsym = (g) => (GRUPPEN_SYM.find(([re]) => re.test(g.titel)) || [0, 'cap'])[1];
    return `<section class="band pf" id="produkte"><div class="wrap">
      <div class="sec-head center">${a.kicker ? `<p class="kick">${esc(a.kicker)}</p>` : ''}<h2>${esc(a.ueberschrift)}</h2>${a.einleitung ? `<p class="lead">${esc(a.einleitung)}</p>` : ''}</div>
      <div class="pf-acc">${a.gruppen.map((g, gi) => `<details class="pf-grp"${gi ? '' : ' open'}>
        <summary><span class="pf-ic sym-${gsym(g)}">${symbol(g.titel, GRUPPEN_SYM)}</span><span class="pf-t">${esc(g.titel)}</span>
          <span class="pf-n">${g.eintraege.length} ${esc(t('kategorien'))}</span><span class="pf-pm" aria-hidden="true"></span></summary>
        <div class="pf-body">${g.bild ? `<div class="pf-photo">${img(g.bild, g.titel)}</div>` : ''}
          <ul class="pf-tiles">${g.eintraege.map(e => `<li><span class="ic">${symbol(e, SYM_REGELN, gsym(g))}</span><span class="t">${esc(e)}</span></li>`).join('')}</ul></div>
      </details>`).join('')}</div>
      <div class="pf-foot">${(a.absaetze || []).length ? `<details class="pf-more"><summary>${esc(a.mehr_label || 'Mehr')}</summary><div class="cols">${absaetze(a.absaetze)}</div></details>` : '<span></span>'}
        ${a.button ? btn(a.button) : ''}</div>
    </div></section>`;
  },
  async logoband(a) {
    const h = await load('content/seiten/hersteller.json');
    const list = (h.abschnitte.find(x => x.typ === 'hersteller') || { eintraege: [] }).eintraege.filter(e => e.logo);
    const tiles = list.map(e => `<li><img src="${esc(e.logo)}" alt="${esc(e.name)}" loading="lazy" data-ph="${esc(e.name)}"></li>`).join('');
    const label = a.link ? `${esc(a.link.label)} (${list.length})` : '';
    return `<section class="logos" aria-label="${esc(a.kicker)}"><div class="wrap logos-head"><p class="kick">${esc(a.kicker)}</p>
      <div class="logos-ctl"><button class="logos-pause" type="button" aria-pressed="false" data-pause="${esc(a.pause || 'Pause')}" data-play="${esc(a.weiter || 'Weiter')}">${esc(a.pause || 'Pause')}</button>
      ${a.link ? `<a class="arrow" href="${href(a.link.link)}">${label} →</a>` : ''}</div></div>
      <div class="logos-track"><ul class="logos-run">${tiles}</ul><ul class="logos-run" aria-hidden="true">${tiles}</ul></div></section>`;
  },
  async mehrwert(a) {
    return `<section class="band light mw"><div class="wrap"><div class="sec-head"><p class="kick">${esc(a.kicker)}</p><h2>${esc(a.ueberschrift)}</h2></div>
      <div class="mw-grid">${a.karten.map((k, i) => `<article class="mw-card reveal" style="--i:${i}">
        <div class="illu">${window.beckmannIllu ? window.beckmannIllu(k.illustration) : ''}</div>
        <h3>${esc(k.titel)}</h3><ul>${k.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        ${k.link ? `<a class="arrow" href="${href(k.link.link)}">${esc(k.link.label)} →</a>` : ''}</article>`).join('')}</div></div></section>`;
  },
  async kompetenzen(a) {
    return `<section class="band white komp"><div class="wrap komp-grid">
      <div class="komp-media">${img(a.bild, a.bild_alt || '')}
        ${a.box ? `<a class="komp-box" href="${href(a.box.link)}"><strong>${esc(a.box.titel)}</strong><span>${esc(a.box.text)}</span><i aria-hidden="true">→</i></a>` : ''}</div>
      <div class="komp-copy"><p class="kick">${esc(a.kicker)}</p><h2>${esc(a.ueberschrift)}</h2><p>${esc(a.text)}</p>
        <div class="komp-stats">${(a.zahlen || []).map(z => `<div><b data-count>${esc(z.wert)}</b><span>${esc(z.label)}</span></div>`).join('')}</div>
        ${a.button ? btn(a.button, 'line') : ''}</div></div></section>`;
  },
  async arbeitsweise(a) {
    const id = 'aw' + Math.random().toString(36).slice(2, 7), n = a.eintraege.length;
    nachher.push(() => {
      const root = document.getElementById(id); if (!root) return;
      let cur = 0;
      const show = (k) => {
        cur = (k + n) % n;
        root.querySelectorAll('.aw-panel').forEach((p, i) => { p.hidden = i !== cur; });
        root.querySelectorAll('.aw-nav button[data-i]').forEach((b, i) => b.setAttribute('aria-current', i === cur ? 'step' : 'false'));
      };
      root.querySelectorAll('.aw-nav button[data-i]').forEach(b => b.onclick = () => show(+b.dataset.i));
      root.querySelector('.aw-up').onclick = () => show(cur - 1);
      root.querySelector('.aw-down').onclick = () => show(cur + 1);
      show(0);
    });
    return `<section class="band aw"><div class="wrap aw-grid" id="${id}">${a.seitenlabel ? `<span class="aw-side" aria-hidden="true">${esc(a.seitenlabel)}</span>` : ''}
      <div class="aw-main"><p class="kick">${esc(a.kicker)}</p>${a.eintraege.map((e, i) => `<div class="aw-panel"${i ? ' hidden' : ''}>
        <div class="aw-no">${String(i + 1).padStart(2, '0')}<i>.</i></div><h2>${esc(e.titel)}</h2><p>${esc(e.text)}</p></div>`).join('')}
        ${a.button ? `<div class="btns">${btn(a.button)}</div>` : ''}</div>
      <nav class="aw-nav" aria-label="${esc(a.kicker)}"><button class="aw-up" type="button" aria-label="${esc(t('schritt_zurueck'))}">︿</button>
        <ol>${a.eintraege.map((e, i) => `<li><button type="button" data-i="${i}"><span>${String(i + 1).padStart(2, '0')} · ${esc(e.kurz || e.titel)}</span><i></i></button></li>`).join('')}</ol>
        <button class="aw-down" type="button" aria-label="${esc(t('schritt_vor'))}">﹀</button></nav>
    </div></section>`;
  },
  async ansprechpartner(a) {
    const tel = (a.telefon || '').replace(/[^\d+]/g, '').replace('+490', '+49');
    return `<section class="ap"${a.hintergrund ? ` style="background-image:linear-gradient(90deg,rgba(7,22,38,.94),rgba(7,22,38,.78)),url('${esc(a.hintergrund)}')"` : ''}><div class="wrap"><div class="ap-card">
      <div class="ap-photo">${img(a.bild, a.name)}</div>
      <div class="ap-who"><p class="kick">${esc(a.kicker)}</p><h2>${esc(a.name)}</h2><p>${esc(a.funktion)} · Beckmann Elektronik</p></div>
      <div class="ap-how"><a class="ap-tel" href="tel:${esc(tel)}">${esc(a.telefon)}</a><a href="mailto:${esc(a.email)}">${esc(a.email)}</a>
        ${a.button ? btn(a.button) : ''}</div></div></div></section>`;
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
    nachher.push(() => {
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
  async katalog(a, ctx = {}) {
    const id = 'kt' + Math.random().toString(36).slice(2, 7);
    nachher.push(() => load(a.datei).then(d => {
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
      if (ctx.q) { root.querySelector('[name=q]').value = ctx.q; setTimeout(() => root.scrollIntoView({ block: 'start' }), 60); }
      draw();
    }).catch(() => { const r = document.getElementById(id); if (r) r.querySelector('.count').textContent = 'Katalog konnte nicht geladen werden.'; }));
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
    const b = await load('content/blog.json'), tr = a.titel_uebersetzt || {};
    const card = (p) => `<a class="pub" href="#/blog/${esc(p.slug)}">${p.illustration && window.beckmannIllu ? `<div class="illu">${window.beckmannIllu(p.illustration)}</div>` : img(p.bild, p.titel)}
      <div class="in"><div class="meta">${datum(p.datum)} · ${esc(p.kategorie)}</div><h3>${esc(tr[p.slug] || p.titel)}</h3></div></a>`;
    return `<section class="band light"><div class="wrap"><div class="sec-row"><h2>${esc(a.ueberschrift)}</h2><a class="arrow" href="${href('#/blog')}">${esc(a.link_label || t('alle_artikel'))} →</a></div>
      <div class="pubs">${b.eintraege.slice(0, a.anzahl || 3).map(card).join('')}</div></div></section>`;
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
let shellLang = '';
function shell(s, path = '/') {
  const f = s.firma;
  shellLang = LANG;
  const nav = s.navigation.map(n => `<a href="${href(n.link)}" data-path="${esc(n.link.slice(1))}"${n.hervorgehoben ? ' class="nav-cta"' : ''}>${esc(n.label)}</a>`).join('');
  const sw = `<div class="lang" role="group" aria-label="${esc(t('sprache'))}"><a href="#${esc(path)}" data-lang="de" lang="de"${LANG === 'de' ? ' aria-current="true"' : ''}>DE</a><span aria-hidden="true">|</span><a href="#/en${esc(path === '/' ? '/' : path)}" data-lang="en" lang="en"${LANG === 'en' ? ' aria-current="true"' : ''}>EN</a></div>`;
  document.getElementById('top').innerHTML = `<div class="wrap">
    <a class="brand" href="${href('#/')}">${f.logo ? `<img src="${esc(f.logo)}" alt="${esc(f.name)}" width="196" height="48">` : esc(f.name)}</a>
    <nav class="nav" aria-label="${esc(t('menue'))}">${nav}</nav>${sw}
    <details class="menu"><summary>${esc(t('menue'))}</summary><nav class="nav" aria-label="${esc(t('menue'))}">${nav}</nav></details></div>`;
  const ft = s.footer, nl = s.newsletter;
  const list = (l) => `<ul>${l.map(x => `<li><a href="${href(x.link)}">${esc(x.label)}</a></li>`).join('')}</ul>`;
  document.getElementById('foot').innerHTML = `<div class="wrap cols">
    <div><h4>${esc(f.name)}</h4><p>${esc(f.slogan)}</p>
      <h4>${esc(nl.titel)}</h4><form class="nl" action="${esc(nl.action)}" method="post" target="_blank">
      <input type="email" name="email" id="nl-email" placeholder="${esc(nl.feld_label)}" aria-label="${esc(nl.feld_label)}" required>
      <label class="check" for="nl-ok"><input type="checkbox" id="nl-ok" name="OPT_IN" value="1" required><span>${esc(nl.einwilligung)}</span></label>
      <button class="btn small" type="submit">${esc(nl.button)}</button></form></div>
    <div><h4>${esc(ft.kontakt_titel)}</h4><p>${esc(f.telefon)}<br>${esc(f.fax)} (Fax)<br>${esc(f.strasse)}<br>${esc(f.plz_ort)}<br><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></p>${list(ft.downloads)}</div>
    <div><h4>${esc(ft.seiten_titel || 'Seiten')}</h4>${list(ft.spalte_links)}</div>
    <div><h4>${esc(ft.rechtliches_titel || 'Rechtliches')}</h4>${list(ft.spalte_rechtliches)}</div></div>
    <div class="wrap legal"><span>${esc(ft.copyright.replace('{jahr}', new Date().getFullYear()))}</span>${sw}</div>`;
}

/* Logo-Band anhalten, Suche im Kopfbereich */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.logos-pause'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on); b.textContent = on ? b.dataset.play : b.dataset.pause;
  b.closest('.logos').classList.toggle('paused', on);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('.hero-search'); if (!f) return;
  e.preventDefault();
  const q = f.querySelector('input').value.trim();
  location.hash = link(f.dataset.ziel || '#/produkte') + (q ? '?q=' + encodeURIComponent(q) : '');
});

/* ---------- Router ---------- */
async function route() {
  const main = document.getElementById('app');
  const raw = location.hash.replace(/^#/, '') || '/';
  let [path, qs] = raw.split('?');
  LANG = path === '/en' || path.startsWith('/en/') ? 'en' : 'de';
  if (LANG === 'en') path = path.slice(3) || '/';
  document.documentElement.lang = LANG;
  const ctx = Object.fromEntries(new URLSearchParams(qs || ''));
  try {
    const s = await load(LANG === 'en' ? 'content/en/site.json' : 'content/site.json');
    shell(s, path);
    document.querySelectorAll('.nav a').forEach(a => {
      const p = a.dataset.path; a.toggleAttribute('aria-current', p === path || (p !== '/' && path.startsWith(p + '/')));
      if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
    });
    document.querySelector('.menu')?.removeAttribute('open');
    let html = '', titel = ''; nachher.length = 0;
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
    nachher.splice(0).forEach(f => f());
    if (LANG === 'en') main.querySelectorAll('a[href^="#/"]').forEach(a => a.setAttribute('href', link(a.getAttribute('href'))));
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

addEventListener('hashchange', route);
route();
}
