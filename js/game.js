// Magic Awakened — story player, duel engine, AI and rendering.
{
const $ = s => document.querySelector(s);
const app = $('#app');
const SAVE = 'magicAwakened.save.v1';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduce ? ms / 3 : ms));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

let G = null;   // story state: {name, scene, line, flags, deck, done}
let D = null;   // duel state
let overlay = null;

const fill = t => t.replace(/\{name\}/g, G.name).replace(/\{dorm\}/g, G.flags.dorm || 'Ashwood');
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) {} };
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } };

/* ---------- Art ---------- */

const HAIR = {
  short: { f: 'M32 42 Q31 22 50 22 Q69 22 68 42 Q66 32 56 30 Q44 34 32 42Z' },
  spiky: { f: 'M31 44 L27 24 L37 29 L37 14 L46 25 L52 10 L57 25 L66 14 L65 29 L74 26 L69 44 Q62 31 50 31 Q38 31 31 44Z' },
  swept: { f: 'M31 46 Q26 20 52 19 Q76 17 74 31 Q67 26 60 30 Q50 26 40 34 Q34 37 31 46Z' },
  long:  { b: 'M29 42 Q29 17 50 17 Q71 17 71 42 L73 78 L27 78Z', f: 'M32 41 Q34 21 50 21 Q66 21 68 41 Q60 28 50 30 Q40 28 32 41Z' },
  bun:   { f: 'M32 42 Q31 22 50 22 Q69 22 68 42 Q62 30 50 30 Q38 30 32 42Z', x: '<circle cx="50" cy="17" r="8"/>' },
  hood:  { b: 'M24 74 Q20 14 50 12 Q80 14 76 74Z', f: 'M30 46 Q32 20 50 20 Q68 20 70 46 Q62 26 50 26 Q38 26 30 46Z' }
};

function portrait(ch, stage) {
  const c = CHARS[ch], L = { ...c.look };
  if (ch === 'you' && G && G.flags.dorm) L.uni = DORM_UNI[G.flags.dorm];
  const e = EL[c.el], H = HAIR[L.hs];
  const hairFill = L.hs === 'hood' ? L.uni : L.hair;
  return `<svg viewBox="0 0 100 100" class="${stage ? 'fig' : 'pt'}" aria-hidden="true">
    ${stage ? '' : `<circle cx="50" cy="50" r="50" fill="${e.d}"/><circle cx="50" cy="58" r="40" fill="${e.c}" opacity=".35"/>`}
    ${H.b ? `<path d="${H.b}" fill="${hairFill}"/>` : ''}
    <path d="M12 100 Q14 70 50 67 Q86 70 88 100Z" fill="${L.uni}"/>
    <path d="M12 100 Q14 70 50 67 L50 100Z" fill="#000" opacity=".18"/>
    <path d="M41 67 L50 83 L59 67Z" fill="#f3ead8"/>
    <rect x="44" y="55" width="12" height="14" fill="${L.skin}"/>
    <ellipse cx="50" cy="44" rx="17" ry="20" fill="${L.skin}"/>
    <path d="M50 24 A17 20 0 0 1 50 64 A12 20 0 0 0 50 24Z" fill="#000" opacity=".08"/>
    ${L.mask ? `<path d="M31 38 L69 38 L66 50 L34 50Z" fill="#e9e2f2"/><path d="M38 43 L46 44 L38 46Z M62 43 L54 44 L62 46Z" fill="${e.c}"/>`
      : `<ellipse cx="43" cy="46" rx="2.2" ry="3" fill="#1a1016"/><ellipse cx="57" cy="46" rx="2.2" ry="3" fill="#1a1016"/>
         <path d="M39 40 L46 39 M54 39 L61 40" stroke="${L.hair}" stroke-width="1.6" stroke-linecap="round"/>`}
    ${L.beard ? `<path d="M34 47 Q35 67 50 67 Q65 67 66 47 Q60 58 50 58 Q40 58 34 47Z" fill="${L.hair}"/>`
      : `<path d="M45 55 Q50 58 55 55" stroke="#7a3a30" fill="none" stroke-width="1.5" stroke-linecap="round"/>`}
    <path d="${H.f}" fill="${hairFill}"/>${H.x ? H.x.replace('<circle', `<circle fill="${L.hair}"`) : ''}
    ${L.glasses ? `<g fill="none" stroke="#2a1a22" stroke-width="1.4"><circle cx="43" cy="46" r="5"/><circle cx="57" cy="46" r="5"/><path d="M48 46 L52 46"/></g>` : ''}
    ${L.scarf ? `<path d="M36 64 Q50 72 64 64 L66 70 Q50 78 34 70Z" fill="#e8b33a"/><path d="M58 70 L64 90 L56 90 L54 72Z" fill="#e8b33a"/>` : ''}
  </svg>`;
}

const SYM = {
  ember: 'M30 5 C39 15 45 21 41 30 C38 37 22 37 19 30 C16 22 26 18 24 9 C28 14 30 12 30 5Z',
  tide: 'M5 27 Q13 16 21 27 T37 27 T55 27 L55 36 L5 36Z M12 18 Q20 9 28 18 Q22 15 12 18Z',
  stone: 'M20 35 L13 20 L24 5 L38 8 L47 22 L40 35Z',
  storm: 'M35 3 L18 22 L28 22 L22 37 L43 15 L32 15 L39 3Z',
  shade: 'M37 5 A16 16 0 1 0 37 35 A12.5 12.5 0 1 1 37 5Z',
  light: 'M30 3 L34 16 L47 20 L34 24 L30 37 L26 24 L13 20 L26 16Z'
};
// A caped hero silhouette for Vanguards.
const HERO = 'M30 4 Q36 4 36 10 Q36 15 33 16 L40 18 Q46 20 48 34 L44 34 L41 24 L40 38 L20 38 L19 24 L16 34 L12 34 Q14 20 20 18 L27 16 Q24 15 24 10 Q24 4 30 4Z';

function art(id) {
  const c = CARDS[id], e = EL[c.el];
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const dots = [0, 1, 2, 3].map(i => `<circle cx="${(h * (i + 3) * 7) % 60}" cy="${(h * (i + 5) * 3) % 40}" r="${1 + (i % 2)}" fill="#fff" opacity=".45"/>`).join('');
  const shape = c.v ? HERO : SYM[c.el];
  const ring = c.ty === 'spell' ? `<circle cx="30" cy="20" r="17" fill="none" stroke="#fff" stroke-width="1.5" opacity=".55" stroke-dasharray="3 3"/>` : '';
  const halo = c.ty === 'fus' || c.ace ? `<circle cx="30" cy="16" r="13" fill="${e.c}" opacity=".9"/><circle cx="30" cy="16" r="9" fill="#fff" opacity=".35"/>` : '';
  const emb = c.v ? `<path d="${SYM[c.el]}" transform="translate(39 22) scale(.33)" fill="${e.c}" stroke="#fff" stroke-width="3"/>` : '';
  return `<svg viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.c}"/><stop offset="1" stop-color="${e.d}"/></linearGradient></defs>
    <rect width="60" height="40" fill="url(#g${id})"/>${dots}${halo}${ring}
    <path d="${shape}" fill="#000" opacity=".25" transform="translate(2 2)"/>
    <path d="${shape}" fill="#fff8ec" opacity=".93"/>${emb}
  </svg>`;
}

function cardHTML(id, o = {}) {
  const c = CARDS[id], e = EL[c.el];
  const p = o.f ? o.f.p : c.p, h = o.f ? o.f.h : c.h;
  const hurt = o.f && o.f.h < o.f.mh ? ' hurt' : '';
  const kws = (o.f ? o.f.kw : c.kw || []).map(k => `<i>${k}</i>`).join('');
  const type = c.ty === 'fus' ? 'Fusion' : c.ty === 'spell' ? 'Spell' : c.v ? 'Vanguard' : 'Familiar';
  return `<div class="card ${c.ty}${o.cls ? ' ' + o.cls : ''}" style="--c:${e.c};--d:${e.d}" ${o.attr || ''}>
    ${c.ty === 'fus' ? '' : `<b class="cost">${c.c}</b>`}
    <div class="art">${art(id)}</div>
    <div class="nm">${esc(c.n)}</div>
    ${o.full ? `<div class="ty">${type} · ${e.n}</div><div class="tx">${esc(cardText(id))}</div>` : `<div class="kw">${kws}</div>`}
    ${c.ty !== 'spell' ? `<div class="st"><span class="pw" title="Power">${p}</span><span class="hp${hurt}" title="Health">${h}</span></div>` : ''}
  </div>`;
}

const BG = {
  gate:    ['#f6a663', '#8a2f5e', '#2f1230', 0],
  hall:    ['#f9d9a6', '#d0895a', '#4a2522', 0],
  night:   ['#0d0a2a', '#3c1e52', '#08050f', 1],
  arena:   ['#ffb85e', '#b6401f', '#2b0d0d', 0],
  obs:     ['#06031a', '#26104c', '#03010b', 1],
  sanctum: ['#14030f', '#510b31', '#050003', 1],
  dawn:    ['#ffe0a6', '#f28fb0', '#3b1a3c', 0]
};
function scene(bg) {
  const [top, bot, sil, night] = BG[bg] || BG.gate;
  const stars = night ? Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 197) % 800}" cy="${(i * 89) % 210}" r="${i % 3 ? 1 : 1.8}" fill="#fff" opacity="${.4 + (i % 4) / 7}"/>`).join('') : '';
  const towers = [[200, 50, 190], [270, 40, 150], [330, 70, 230], [420, 60, 270], [500, 44, 170], [560, 60, 210]];
  const tw = towers.map(([x, w, h]) => `<rect x="${x}" y="${400 - h}" width="${w}" height="${h}" fill="${sil}"/>
    <path d="M${x - 6} ${400 - h} L${x + w / 2} ${400 - h - w * .9} L${x + w + 6} ${400 - h}Z" fill="${sil}"/>
    <rect x="${x + w / 2 - 4}" y="${420 - h}" width="8" height="13" rx="4" fill="#ffd27a" opacity="${night ? .9 : .55}"/>`).join('');
  return `<svg class="bg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky${bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
    <rect width="800" height="400" fill="url(#sky${bg})"/>${stars}
    <circle cx="640" cy="${night ? 80 : 150}" r="${night ? 34 : 60}" fill="${night ? '#f4efe0' : '#fff3c8'}" opacity="${night ? .95 : .7}"/>
    <path d="M0 310 Q160 238 330 290 T640 262 T800 280 L800 400 L0 400Z" fill="${sil}" opacity=".45"/>
    <path d="M640 228 A40 40 0 0 1 720 228Z" fill="${sil}"/><rect x="640" y="228" width="80" height="172" fill="${sil}"/>
    ${tw}<rect x="180" y="330" width="460" height="70" fill="${sil}"/>
    <path d="M0 372 Q400 340 800 372 L800 400 L0 400Z" fill="${sil}"/>
  </svg>`;
}

/* ---------- Story ---------- */

function newGame(name) {
  G = { name: (name || '').trim().slice(0, 16) || 'Rowan', scene: 'intro', line: 0, flags: { wins: 0, losses: 0, path: [] }, deck: DECKS.player.slice(), done: {} };
  enter('intro');
}

function applyFx(x, notes) {
  if (!x) return;
  Object.assign(G.flags, x.set || {});
  for (const id of x.drop || []) { const i = G.deck.indexOf(id); if (i >= 0) { G.deck.splice(i, 1); notes.push(['nar', `${CARDS[id].n} was taken from your deck.`]); } }
  if (x.gain && x.gain.length) { G.deck.push(...x.gain); notes.push(['nar', `Added to your deck: ${x.gain.map(id => CARDS[id].n).join(', ')}.`]); }
}

function enter(id, extra) {
  const sc = SCENES[id];
  G.scene = id; G.line = 0;
  G.notes = [];
  if (!G.done[id]) {
    G.done[id] = 1;
    applyFx(extra, G.notes);
    applyFx(sc, G.notes);
    if (sc.enter) applyFx(sc.enter(G.flags), G.notes);
  }
  save();
  renderStory();
}

function lines() {
  const sc = SCENES[G.scene];
  return sc.lines.filter(l => !l[2] || l[2](G.flags)).concat(G.notes || []);
}

function renderStory() {
  D = null;
  const sc = SCENES[G.scene], L = lines(), [who, text] = L[G.line], last = G.line >= L.length - 1;
  const ch = CHARS[who];
  let ctl = '';
  if (!last) ctl = `<button class="go" data-a="next">Next</button>`;
  else if (sc.choices) ctl = sc.choices.map((c, i) => `<button class="go" data-a="choice" data-i="${i}">${esc(c.t)}</button>`).join('');
  else if (sc.duel) ctl = `<button class="go hot" data-a="duel">Duel</button>`;
  else if (sc.next) ctl = `<button class="go" data-a="cont">Continue</button>`;
  else if (sc.ending) ctl = `<button class="go hot" data-a="ending">See your ending</button>`;
  app.innerHTML = `
    ${topbar(sc.chapter || chapterOf(G.scene))}
    <main class="story">
      <div class="stage">${scene(sc.bg)}${ch ? `<div class="actor ${who === 'you' ? 'r' : ''}">${portrait(who, 1)}</div>` : ''}</div>
      <section class="box" data-a="${last ? '' : 'next'}">
        ${ch ? `<div class="who">${portrait(who)}<strong>${esc(fill(ch.n))}</strong></div>` : ''}
        <p class="${ch ? '' : 'nar'}">${esc(fill(text))}</p>
        <div class="ctl">${ctl}</div>
      </section>
    </main>`;
  const b = app.querySelector('.ctl .go'); if (b) b.focus({ preventScroll: true });
}

function chapterOf(id) {
  const order = Object.keys(SCENES); let t = '';
  for (const k of order) { if (SCENES[k].chapter) t = SCENES[k].chapter; if (k === id) break; }
  return t;
}

function topbar(title) {
  return `<header class="top"><span class="logo">Magic Awakened</span><span class="chap">${esc(title || '')}</span>
    <nav><button data-a="deck">Deck</button><button data-a="help">Rules</button><button data-a="title">Menu</button></nav></header>`;
}

function storyAct(a, el) {
  const sc = SCENES[G.scene];
  if (a === 'next') { if (G.line < lines().length - 1) { G.line++; renderStory(); } }
  else if (a === 'choice') { const c = sc.choices[+el.dataset.i]; enter(c.go, c); }
  else if (a === 'cont') enter(typeof sc.next === 'function' ? sc.next(G.flags) : sc.next);
  else if (a === 'duel') startDuel(typeof sc.duel === 'function' ? sc.duel(G.flags) : sc.duel);
  else if (a === 'ending') renderEnding();
}

function renderEnding() {
  const sc = SCENES[G.scene], f = G.flags;
  app.innerHTML = `${topbar('The end')}<main class="end">${scene(sc.bg)}
    <div class="endcard"><span>Ending</span><h1>${esc(sc.ending)}</h1>
    <p>${esc(G.name)} · ${esc(f.dorm || 'Ashwood')} Hall · ${f.wins} duels won, ${f.losses} lost</p>
    <ol class="path">${f.path.map(p => `<li class="${p.w ? 'w' : 'l'}">${esc(p.n)}<b>${p.w ? 'Won' : 'Lost'}</b></li>`).join('')}</ol>
    <p class="hint">Every duel changes the story. Lose to Corin, skip the observatory warning, fall in the Cup final, and the ending shifts.</p>
    <div class="ctl">${sc.retry ? `<button class="go hot" data-a="retry">Retry the final duel</button>` : ''}<button class="go" data-a="title">Back to the title</button></div></div></main>`;
}

/* ---------- Title, deck, help ---------- */

function renderTitle() {
  D = null; const s = load();
  app.innerHTML = `<main class="title">${scene('night')}
    <div class="tcard"><h1>Magic Awakened</h1>
      <p>A transfer student, a deck of hero cards, and an island academy where every duel changes your story.</p>
      <label for="nm">Your duelist's name</label>
      <input id="nm" maxlength="16" placeholder="Rowan" value="${s ? esc(s.name) : ''}" autocomplete="off">
      <div class="ctl"><button class="go hot" data-a="new">New story</button>
      ${s ? `<button class="go" data-a="cont-save">Continue · ${esc(chapterOf(s.scene).split(' · ')[0] || '')}</button>` : ''}
      <button class="go" data-a="help">How to duel</button></div>
    </div>
    <div class="actor">${portrait('you', 1)}</div></main>`;
}

function showOverlay(html) {
  overlay = document.createElement('div');
  overlay.className = 'ov';
  overlay.innerHTML = `<div class="panel">${html}<button class="go close" data-a="close">Close</button></div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('.close').focus();
}
function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; } }

function showDeck() {
  const deck = G ? G.deck : DECKS.player;
  const counts = {}; deck.forEach(id => counts[id] = (counts[id] || 0) + 1);
  const ids = Object.keys(counts).sort((a, b) => CARDS[a].c - CARDS[b].c);
  const avail = FUSIONS.filter(r => deck.includes(r[0]) && deck.includes(r[1]));
  showOverlay(`<h2>Your deck · ${deck.length} cards</h2>
    <div class="grid">${ids.map(id => `<div class="slot">${cardHTML(id, { full: 1 })}<b>×${counts[id]}</b></div>`).join('')}</div>
    <h2>Fusion Vanguards you can make</h2>
    <p class="hint">Cast Unity Fusion with both heroes on your field.</p>
    <div class="grid">${avail.map(r => `<div class="slot">${cardHTML(r[2], { full: 1 })}</div>`).join('') || '<p>None yet.</p>'}</div>`);
}

function showHelp() {
  showOverlay(`<h2>How to duel</h2>
    <ul class="rules">
      <li>Bring the enemy duelist's <b>Vigor</b> to 0. You start with 20.</li>
      <li>Each turn your <b>mana</b> grows by one (up to 8) and refills, and you draw a card.</li>
      <li>Tap a card in your hand to see it, then <b>Play</b> it. Familiars take a slot on your field (5 max). Spells resolve and are gone.</li>
      <li>Familiars can attack from your next turn. Tap a ready familiar, then tap an enemy familiar or the enemy duelist. Both familiars deal their power to each other.</li>
      <li><b>Unity Fusion</b> merges two Vanguard heroes on your field into a stronger Fusion Vanguard. Check the Deck screen for recipes.</li>
      <li>${esc(KW.swift)}</li><li>${esc(KW.ward)}</li><li>${esc(KW.drain)}</li>
      <li><b>Burst</b> effects trigger when the familiar is summoned.</li>
      <li>An empty deck costs you 1 Vigor each time you would draw.</li>
    </ul>`);
}

/* ---------- Duel engine ---------- */

let uid = 0;
const side = (k, name, ch, deck, hp) => ({ k, name, ch, hp, max: hp, cap: 0, mana: 0, deck: shuffle(deck.slice()), hand: [], field: [] });
const foeOf = s => s.k === 'p' ? D.e : D.p;
const isFace = t => !!t.field;

function startDuel(cfg) {
  const o = OPP[cfg.opp];
  D = { cfg, o, turn: 'p', sel: null, log: [], busy: false, over: false, hits: [], first: true,
    p: side('p', G.name, 'you', G.deck, cfg.pHp || 20),
    e: side('e', CHARS[o.char].n, o.char, DECKS[o.deck], cfg.eHp || o.hp) };
  for (let i = 0; i < 5 + (cfg.pExtra || 0); i++) draw(D.p, 1);
  for (let i = 0; i < 4; i++) draw(D.e, 1);
  log(`Duel! ${G.name} vs ${D.e.name}.`);
  startTurn('p');
}

function log(t) { D.log.push(t); if (D.log.length > 30) D.log.shift(); }
function hit(t, n, heal) { D.hits.push({ t: isFace(t) ? t.k : t.u, n, heal }); }

function draw(s, quiet) {
  if (!s.deck.length) { s.hp -= 1; hit(s, 1); log(`${s.name} has no cards left and takes 1.`); return; }
  const id = s.deck.pop();
  if (s.hand.length >= 8) { if (!quiet) log(`${s.name}'s hand is full; ${CARDS[id].n} burns away.`); return; }
  s.hand.push(id);
}

function heal(s, n) { const a = Math.min(n, s.max - s.hp); if (a > 0) { s.hp += a; hit(s, a, 1); } }
function hurt(t, n) {
  if (n <= 0) return;
  t.hp !== undefined && isFace(t) ? (t.hp -= n) : (t.h -= n);
  hit(t, n);
}

function summon(s, id) {
  const c = CARDS[id];
  const f = { u: ++uid, id, o: s.k, p: c.p, h: c.h, mh: c.h, kw: (c.kw || []).slice(), ready: (c.kw || []).includes('swift') };
  s.field.push(f);
  log(`${s.name} summons ${c.n}.`);
  if (c.fx) resolve(s, c.fx, autoTarget(s, c.fx));
  return f;
}

function autoTarget(s, fx) {
  const foe = foeOf(s);
  if (fx.t === 'fam' || fx.t === 'foe') {
    const fams = foe.field.filter(f => fx.k !== 'destroy' || !fx.max || CARDS[f.id].c <= fx.max);
    return fams.sort((a, b) => val(b) - val(a))[0] || (fx.t === 'foe' ? foe : null);
  }
  return null;
}

function resolve(s, fx, tgt) {
  const foe = foeOf(s);
  switch (fx.k) {
    case 'dmg':
      if (fx.t === 'face') hurt(foe, fx.n);
      else if (fx.t === 'aoe') foe.field.forEach(f => hurt(f, fx.n));
      else if (tgt) hurt(tgt, fx.n);
      break;
    case 'heal': heal(s, fx.n); break;
    case 'draw': for (let i = 0; i < fx.n; i++) draw(s); break;
    case 'buff': if (tgt) { tgt.p += fx.p; tgt.h += fx.h; tgt.mh += fx.h; hit(tgt, fx.p, 1); } break;
    case 'destroy': if (tgt) { tgt.h = 0; hit(tgt, 'X'); } break;
    case 'siphon': if (tgt) { hurt(tgt, fx.n); heal(s, fx.n); } break;
    case 'tutor': {
      const i = s.deck.findIndex(id => CARDS[id].v);
      if (i < 0) { log('No Vanguards left in the deck.'); break; }
      const id = s.deck.splice(i, 1)[0]; s.hand.push(id); shuffle(s.deck); log(`${s.name} calls ${CARDS[id].n} to hand.`); break;
    }
  }
}

function fusionOptions(s) {
  const out = [];
  for (const r of FUSIONS) {
    const a = s.field.find(f => f.id === r[0]);
    const b = a && s.field.find(f => f.id === r[1] && f !== a);
    if (a && b) out.push({ a, b, id: r[2] });
  }
  return out;
}

function fuse(s, opt) {
  s.field = s.field.filter(f => f !== opt.a && f !== opt.b);
  log(`${s.name} fuses ${CARDS[opt.a.id].n.split(',')[0]} and ${CARDS[opt.b.id].n}!`);
  summon(s, opt.id);
}

function spellTargets(s, fx) {
  const foe = foeOf(s);
  if (fx.t === 'foe') return [...foe.field, foe];
  if (fx.t === 'fam') return foe.field.filter(f => fx.k !== 'destroy' || !fx.max || CARDS[f.id].c <= fx.max);
  if (fx.t === 'ally') return s.field.slice();
  return null; // no target needed
}

function canPlay(s, id) {
  const c = CARDS[id];
  if (c.c > s.mana) return false;
  if (c.ty === 'fam') return s.field.length < 5;
  if (c.fx.k === 'fuse') return fusionOptions(s).length > 0;
  const t = spellTargets(s, c.fx);
  return !t || t.length > 0;
}

function pay(s, i) { const id = s.hand.splice(i, 1)[0]; s.mana -= CARDS[id].c; return id; }

function playCard(s, i, tgt, fopt) {
  const id = pay(s, i), c = CARDS[id];
  if (c.ty === 'fam') summon(s, id);
  else {
    log(`${s.name} casts ${c.n}.`);
    if (c.fx.k === 'fuse') fuse(s, fopt);
    else resolve(s, c.fx, tgt);
  }
  settle();
}

function attackTargets(s) {
  const foe = foeOf(s), wards = foe.field.filter(f => f.kw.includes('ward'));
  return wards.length ? wards : [...foe.field, foe];
}

function attack(att, tgt) {
  const s = D[att.o], c = CARDS[att.id];
  att.ready = false;
  if (isFace(tgt)) {
    log(`${c.n} strikes ${tgt.name} for ${att.p}.`);
    hurt(tgt, att.p);
    if (att.kw.includes('drain')) heal(s, att.p);
  } else {
    log(`${c.n} battles ${CARDS[tgt.id].n}.`);
    const a = att.p, b = tgt.p;
    hurt(tgt, a); hurt(att, b);
    if (att.kw.includes('drain')) heal(s, a);
    if (tgt.kw.includes('drain')) heal(foeOf(s), b);
  }
  settle();
}

function settle() {
  for (const s of [D.p, D.e]) {
    s.field.filter(f => f.h <= 0).forEach(f => log(`${CARDS[f.id].n} is destroyed.`));
    s.field = s.field.filter(f => f.h > 0);
  }
  if (!D.over && (D.e.hp <= 0 || D.p.hp <= 0)) {
    D.over = true;
    setTimeout(() => finish(D.e.hp <= 0), reduce ? 200 : 700);
  }
}

function startTurn(k) {
  const s = D[k];
  D.turn = k; D.sel = null;
  s.cap = Math.min(8, s.cap + 1); s.mana = s.cap;
  s.field.forEach(f => f.ready = true);
  if (!(k === 'p' && D.first)) draw(s);
  D.first = false;
  settle();
  renderDuel();
  if (k === 'e' && !D.over) ai();
}

function endTurn() { if (D.over) return; startTurn(D.turn === 'p' ? 'e' : 'p'); }

/* ---------- AI ---------- */

const val = f => f.p + f.h + (f.kw.includes('ward') ? 1 : 0) + (f.kw.includes('drain') ? 1 : 0);

function aiTarget(s, id) {
  const c = CARDS[id], fx = c.fx, foe = foeOf(s);
  if (fx.k === 'fuse') return fusionOptions(s).sort((a, b) => CARDS[b.id].c - CARDS[a.id].c)[0] || false;
  const ts = spellTargets(s, fx);
  if (!ts) {
    if (fx.k === 'heal') return s.hp <= s.max - Math.min(fx.n, 4) ? null : false;
    if (fx.k === 'dmg' && fx.t === 'aoe') return foe.field.length >= 2 || foe.field.some(f => f.h <= fx.n && val(f) >= 6) ? null : false;
    if (fx.k === 'draw') return s.hand.length <= 6 ? null : false;
    return null;
  }
  if (!ts.length) return false;
  if (fx.k === 'buff') return ts.sort((a, b) => b.p - a.p)[0];
  if (fx.k === 'destroy') return ts.sort((a, b) => val(b) - val(a))[0];
  const n = fx.n;
  if (ts.includes(foe) && foe.hp <= n) return foe;
  const kill = ts.filter(t => !isFace(t) && t.h <= n).sort((a, b) => val(b) - val(a))[0];
  if (kill) return kill;
  if (ts.includes(foe)) return foe;
  return ts.filter(t => !isFace(t)).sort((a, b) => val(b) - val(a))[0];
}

async function ai() {
  const s = D.e, foe = D.p;
  D.busy = true; renderDuel();
  await wait(700);
  // Play cards, most expensive first.
  for (let guard = 0; guard < 12 && !D.over; guard++) {
    const opts = s.hand.map((id, i) => ({ id, i })).filter(o => canPlay(s, o.id)).sort((a, b) => CARDS[b.id].c - CARDS[a.id].c);
    let done = false;
    for (const o of opts) {
      const c = CARDS[o.id];
      if (c.ty === 'fam') { playCard(s, o.i); done = true; break; }
      const t = aiTarget(s, o.id);
      if (t === false) continue;
      c.fx.k === 'fuse' ? playCard(s, o.i, null, t) : playCard(s, o.i, t);
      done = true; break;
    }
    if (!done) break;
    renderDuel(); await wait(800);
    if (Math.random() > D.o.skill) break; // weaker opponents stop playing cards early
  }
  // Attack.
  for (const f of s.field.slice()) {
    if (D.over) break;
    if (!f.ready || f.h <= 0 || !s.field.includes(f)) continue;
    const ts = attackTargets(s), face = ts.includes(foe);
    const ready = s.field.filter(x => x.ready).reduce((a, x) => a + x.p, 0);
    let t = null;
    if (face && ready >= foe.hp) t = foe;
    else {
      const fams = ts.filter(x => !isFace(x));
      t = fams.filter(x => f.p >= x.h && f.h > x.p).sort((a, b) => val(b) - val(a))[0]
        || fams.filter(x => f.p >= x.h && val(x) >= val(f)).sort((a, b) => val(b) - val(a))[0]
        || (face && (Math.random() < .6 + D.o.aggro * .4 || !fams.length) ? foe : null)
        || (!face ? fams.filter(x => f.h > x.p)[0] : null);
    }
    if (Math.random() > D.o.skill + .3) t = ts[Math.floor(Math.random() * ts.length)]; // occasional misplay
    if (!t) continue;
    D.atk = { a: f.u, t: isFace(t) ? 'p' : t.u }; renderDuel(); await wait(450);
    D.atk = null; attack(f, t); renderDuel(); await wait(650);
  }
  D.busy = false;
  if (!D.over) endTurn();
}

/* ---------- Duel UI ---------- */

function legal() {
  const s = D.sel; if (!s) return [];
  if (s.m === 'atk') return attackTargets(D.p);
  if (s.m === 'card') { const fx = CARDS[D.p.hand[s.i]].fx; return fx && CARDS[D.p.hand[s.i]].ty === 'spell' ? spellTargets(D.p, fx) || [] : []; }
  return [];
}

function heroBar(s) {
  const tg = legal().includes(s) ? ' tg' : '';
  const hitn = D.hits.filter(h => h.t === s.k).map(h => `<em class="${h.heal ? 'up' : ''}">${h.heal ? '+' : '-'}${h.n}</em>`).join('');
  return `<div class="hero ${s.k}${tg}${D.atk && D.atk.t === s.k ? ' aimed' : ''}${hitn ? ' shake' : ''}" data-a="face" data-k="${s.k}">
    ${portrait(s.ch)}<div class="hi"><strong>${esc(s.name)}</strong>
    <div class="bar"><i style="width:${Math.max(0, s.hp) / Math.max(s.max, s.hp) * 100}%"></i><span>${Math.max(0, s.hp)} Vigor</span></div>
    <div class="mana">${Array.from({ length: 8 }, (_, i) => `<b class="${i < s.mana ? 'on' : i < s.cap ? 'used' : ''}"></b>`).join('')}<span>${s.mana}/${s.cap}</span></div></div>
    <div class="cnt"><span>Hand ${s.hand.length}</span><span>Deck ${s.deck.length}</span></div>${hitn}</div>`;
}

function fieldRow(s) {
  const L = legal(), mine = s.k === 'p';
  const cards = s.field.map(f => {
    const cls = [L.includes(f) ? 'tg' : '', mine && f.ready && D.turn === 'p' && !D.busy ? 'ready' : '',
      D.sel && D.sel.u === f.u ? 'sel' : '', D.atk && (D.atk.a === f.u || D.atk.t === f.u) ? 'aimed' : '',
      D.hits.some(h => h.t === f.u && !h.heal) ? 'shake' : ''].join(' ');
    const hitn = D.hits.filter(h => h.t === f.u).map(h => `<em class="${h.heal ? 'up' : ''}">${h.heal ? '+' : '-'}${h.n}</em>`).join('');
    return `<div class="fslot">${cardHTML(f.id, { f, cls, attr: `data-a="fam" data-u="${f.u}"` })}${hitn}</div>`;
  }).join('');
  const empty = Array.from({ length: 5 - s.field.length }, () => '<div class="fslot empty"></div>').join('');
  return `<div class="field ${s.k}">${cards}${empty}</div>`;
}

function detail() {
  const s = D.sel;
  if (!s) return `<p class="hint">${D.turn === 'p' ? 'Tap a card in your hand to play it, or a ready familiar to attack.' : `${esc(D.e.name)} is thinking...`}</p>`;
  if (s.m === 'atk') { const f = D.p.field.find(x => x.u === s.u); return `<p class="hint">Choose a target for ${esc(CARDS[f.id].n)}.${attackTargets(D.p).some(t => !isFace(t) && t.kw.includes('ward')) ? ' A Ward familiar must be attacked first.' : ''}</p><button class="go sm" data-a="cancel">Cancel</button>`; }
  if (s.m === 'look') return `<div class="look">${cardHTML(s.id, { full: 1, cls: 'big' })}<button class="go sm" data-a="cancel">Close</button></div>`;
  const id = D.p.hand[s.i], c = CARDS[id], ok = canPlay(D.p, id) && D.turn === 'p' && !D.busy;
  let act = '';
  if (c.fx && c.fx.k === 'fuse' && ok) act = fusionOptions(D.p).map((o, j) => `<button class="go sm hot" data-a="fuse" data-j="${j}">Fuse: ${esc(CARDS[o.id].n)}</button>`).join('');
  else if (c.ty === 'spell' && spellTargets(D.p, c.fx)) act = ok ? '<p class="hint">Tap a glowing target.</p>' : '';
  else if (ok) act = `<button class="go sm hot" data-a="play">${c.ty === 'fam' ? 'Summon' : 'Cast'}</button>`;
  const why = ok ? '' : `<p class="hint">${c.c > D.p.mana ? 'Not enough mana.' : c.ty === 'fam' ? 'Your field is full.' : c.fx.k === 'fuse' ? 'Needs two Vanguards on your field that form a recipe.' : 'No valid targets.'}</p>`;
  return `<div class="look">${cardHTML(id, { full: 1, cls: 'big' })}<div class="acts">${act}${why}<button class="go sm" data-a="cancel">Cancel</button></div></div>`;
}

function renderDuel() {
  if (!D) return;
  const myTurn = D.turn === 'p' && !D.busy && !D.over;
  app.innerHTML = `${topbar('Duel · ' + D.e.name)}
  <main class="duel">
    ${heroBar(D.e)}
    ${fieldRow(D.e)}
    <section class="mid">
      <div class="info">${detail()}</div>
      <div class="side"><ol class="log">${D.log.slice(-3).map(l => `<li>${esc(l)}</li>`).join('')}</ol>
      <button class="go endt${myTurn ? ' hot' : ''}" data-a="end" ${myTurn ? '' : 'disabled'}>${myTurn ? 'End turn' : 'Enemy turn'}</button></div>
    </section>
    ${fieldRow(D.p)}
    ${heroBar(D.p)}
    <div class="hand">${D.p.hand.map((id, i) => cardHTML(id, { cls: (canPlay(D.p, id) && myTurn ? 'can' : '') + (D.sel && D.sel.i === i && D.sel.m === 'card' ? ' sel' : ''), attr: `data-a="hand" data-i="${i}" tabindex="0" role="button"` })).join('')}</div>
  </main>`;
  if (D.hits.length) { D.hits = []; }
}

function duelAct(a, el) {
  if (D.over) return;
  const my = D.turn === 'p' && !D.busy;
  if (a === 'cancel') { D.sel = null; return renderDuel(); }
  if (a === 'hand') {
    const i = +el.dataset.i;
    if (D.sel && D.sel.m === 'card' && D.sel.i === i) {
      const c = CARDS[D.p.hand[i]];
      if (my && canPlay(D.p, D.p.hand[i]) && (c.ty === 'fam' || !spellTargets(D.p, c.fx)) && c.fx?.k !== 'fuse') { D.sel = null; playCard(D.p, i); }
      else D.sel = null;
    } else D.sel = { m: 'card', i };
    return renderDuel();
  }
  if (!my) {
    if (a === 'fam') { const f = [...D.p.field, ...D.e.field].find(x => x.u === +el.dataset.u); if (f) { D.sel = { m: 'look', id: f.id }; renderDuel(); } }
    return;
  }
  if (a === 'end') return endTurn();
  if (a === 'play') { const i = D.sel.i; D.sel = null; playCard(D.p, i); return renderDuel(); }
  if (a === 'fuse') { const i = D.sel.i, o = fusionOptions(D.p)[+el.dataset.j]; D.sel = null; playCard(D.p, i, null, o); return renderDuel(); }
  if (a === 'fam' || a === 'face') {
    const t = a === 'face' ? D[el.dataset.k] : [...D.p.field, ...D.e.field].find(x => x.u === +el.dataset.u);
    if (!t) return;
    if (D.sel && legal().includes(t)) {
      const s = D.sel; D.sel = null;
      if (s.m === 'atk') attack(D.p.field.find(x => x.u === s.u), t);
      else playCard(D.p, s.i, t);
      return renderDuel();
    }
    if (a === 'fam' && t.o === 'p' && t.ready) { D.sel = D.sel && D.sel.u === t.u ? null : { m: 'atk', u: t.u }; return renderDuel(); }
    if (a === 'fam') { D.sel = { m: 'look', id: t.id }; return renderDuel(); }
  }
}

function finish(win) {
  const o = D.o;
  G.flags[win ? 'wins' : 'losses']++;
  G.flags.path.push({ n: CHARS[o.char].n, w: win ? 1 : 0 });
  const next = win ? D.cfg.win : D.cfg.lose;
  renderDuel();
  const ov = document.createElement('div');
  ov.className = 'ov result ' + (win ? 'win' : 'lose');
  ov.innerHTML = `<div class="panel"><h2>${win ? 'Victory' : 'Defeat'}</h2>
    <p>${win ? `${esc(D.e.name)} falls. The story moves on.` : `${esc(D.e.name)} wins this one. The story will remember.`}</p>
    <button class="go hot" data-a="after">Continue the story</button></div>`;
  document.body.appendChild(ov);
  ov.querySelector('button').focus();
  ov.querySelector('button').onclick = () => { ov.remove(); D = null; G.done[next] = 0; enter(next); };
}

/* ---------- Events ---------- */

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a; if (!a) return;
  if (a === 'close') return closeOverlay();
  if (a === 'help') return showHelp();
  if (a === 'deck') return showDeck();
  if (a === 'title') { closeOverlay(); return renderTitle(); }
  if (a === 'new') return newGame($('#nm').value);
  if (a === 'cont-save') { G = load(); G.name = ($('#nm').value || G.name).trim().slice(0, 16) || G.name; return renderStory(); }
  if (a === 'retry') { G.done.ch5 = 0; return enter('ch5'); }
  if (D) return duelAct(a, el);
  if (G) storyAct(a, el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (overlay) closeOverlay(); else if (D && D.sel) { D.sel = null; renderDuel(); } }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[data-a]')) { e.preventDefault(); e.target.click(); }
});

window.claude?.hot?.snapshot?.(() => G);
const boot = data => { if (data && data.scene && SCENES[data.scene]) { G = data; renderStory(); } else renderTitle(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
