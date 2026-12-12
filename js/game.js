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
SYM.spell = 'M30 3 L33 14 L44 9 L38 19 L49 23 L37 25 L39 37 L30 29 L21 37 L23 25 L11 23 L22 19 L16 9 L27 14Z';
SYM.trap = 'M6 34 L12 12 L18 28 L24 8 L30 28 L36 8 L42 28 L48 12 L54 34Z';

const isMon = id => CARDS[id].ty === 'mon' || CARDS[id].ty === 'fus';

// Attribute badge shown in the name bar.
const attBadge = c => `<i class="att" title="${EL[c.el].n}"><svg viewBox="0 0 60 40" aria-hidden="true"><path d="${SYM[c.el]}"/></svg></i>`;

function typeLine(id) {
  const c = CARDS[id], ar = arOf(id), a = ar ? AR[ar].n : '';
  if (c.ty === 'spell' || c.ty === 'trap') return (c.ty === 'spell' ? 'Spell' : 'Trap') + (a ? ' · ' + a : '');
  return [a, c.ty === 'fus' ? 'Fusion' : '', EL[c.el].n].filter(Boolean).join(' · ');
}

function cardHTML(id, o = {}) {
  const c = CARDS[id], e = EL[c.el], m = o.m, ar = arOf(id), mon = isMon(id);
  const atk = m ? m.atk : c.atk, def = m ? m.def : c.def;
  const mod = m && m.atk > c.atk ? ' up' : m && m.atk < c.atk ? ' dn' : '';
  const stats = mon ? `<div class="st"><span class="atk${mod}">ATK ${atk}</span><span class="def">DEF ${def}</span></div>` : '';
  return `<div class="card ${c.ty}${c.ace ? ' ace' : ''}${o.cls ? ' ' + o.cls : ''}" style="--c:${e.c};--d:${e.d};--a:${ar ? AR[ar].c : e.c}" ${o.attr || ''}>
    <div class="nm"><span>${esc(c.n)}</span>${attBadge(c)}</div>
    ${o.full && mon ? `<div class="lv" aria-label="Level ${c.lv}">${'★'.repeat(c.lv)}</div>` : ''}
    <div class="art"><img src="art/${id}.webp" alt="" loading="lazy" decoding="async" draggable="false"></div>
    <div class="ty">${o.full ? typeLine(id) : mon ? `Lv ${c.lv}${ar ? ' · ' + AR[ar].n : ''}` : typeLine(id)}</div>
    ${o.full ? `<div class="tx"><p${cardText(id) === FLAVOR[id] ? ' class="fl"' : ''}>${esc(cardText(id))}</p>${stats}</div>` : stats}
  </div>`;
}

function backHTML(o = {}) {
  return `<div class="card back${o.cls ? ' ' + o.cls : ''}" ${o.attr || ''}><div class="bk"></div>${o.peek ? `<div class="peek">${esc(CARDS[o.peek].n)}</div>` : ''}</div>`;
}

function migrate(g) {
  if (!g) return g;
  g.deck = (g.deck || []).filter(id => CARDS[id]);
  if (g.deck.length < 25) g.deck = DECKS.player.concat(g.deck.filter(id => !DECKS.player.includes(id)));
  return g;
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
  if (D) D.dead = true; D = null;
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
    <nav><button data-a="deck">Deck</button><button data-a="cards">Cards</button><button data-a="help">Rules</button><button data-a="title">Menu</button></nav></header>`;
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
  if (D) D.dead = true; D = null; const s = load();
  app.innerHTML = `<main class="title">${scene('night')}
    <div class="tcard"><h1>Magic Awakened</h1>
      <p>A transfer student, a deck of hero cards, and an island academy where every duel changes your story.</p>
      <label for="nm">Your duelist's name</label>
      <input id="nm" maxlength="16" placeholder="Rowan" value="${s ? esc(s.name) : ''}" autocomplete="off">
      <div class="ctl"><button class="go hot" data-a="new">New story</button>
      ${s ? `<button class="go" data-a="cont-save">Continue · ${esc(chapterOf(s.scene).split(' · ')[0] || '')}</button>` : ''}
      <button class="go" data-a="help">How to duel</button><button class="go" data-a="cards">Card library</button></div>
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
  const order = { mon: 0, spell: 1, trap: 2 };
  const ids = Object.keys(counts).sort((a, b) => order[CARDS[a].ty] - order[CARDS[b].ty] || (CARDS[b].lv || 0) - (CARDS[a].lv || 0));
  const extra = FUSIONS.filter(r => deck.includes(r[0]) && deck.includes(r[1]));
  const locked = FUSIONS.filter(r => !extra.includes(r));
  showOverlay(`<h2>Main Deck · ${deck.length} cards</h2>
    <div class="grid">${ids.map(id => `<div class="slot">${cardHTML(id, { full: 1 })}<b>×${counts[id]}</b></div>`).join('')}</div>
    <h2>Extra Deck · ${extra.length} Fusion Vanguards</h2>
    <p class="hint">Activate Unity Fusion and send the two materials from your hand or field to the Graveyard.</p>
    <div class="grid">${extra.map(r => `<div class="slot">${cardHTML(r[2], { full: 1 })}</div>`).join('') || '<p>None yet.</p>'}</div>
    ${locked.length ? `<p class="hint">Locked until you own both materials: ${locked.map(r => esc(CARDS[r[2]].n)).join(', ')}.</p>` : ''}`);
}

function showCards() {
  const group = ar => Object.keys(CARDS).filter(id => arOf(id) === ar)
    .sort((a, b) => ({ mon: 0, fus: 1, spell: 2, trap: 3 })[CARDS[a].ty] - ({ mon: 0, fus: 1, spell: 2, trap: 3 })[CARDS[b].ty] || (CARDS[a].lv || 0) - (CARDS[b].lv || 0));
  const sec = (title, color, blurb, ids) => `<section class="arch" style="--a:${color}"><h2>${title}</h2><p class="hint">${blurb}</p>
    <div class="grid">${ids.map(id => `<div class="slot">${cardHTML(id, { full: 1 })}</div>`).join('')}</div></section>`;
  showOverlay(`<h2>The cards of Aether Academy</h2>
    <p class="hint">Five archetypes duel on the island. Cards in the same archetype share a name, and each one has a Spell that searches its monsters from the deck.</p>
    ${Object.entries(AR).map(([k, a]) => sec(a.n, a.c, a.blurb, group(k))).join('')}
    ${sec('Unaligned cards', '#d9c7a8', 'Generic monsters, Spells and Traps that any deck can run.', group(null))}`);
}

function showHelp() {
  showOverlay(`<h2>How to duel</h2>
    <ul class="rules">
      <li>Each duelist starts with <b>4000 Life Points</b> and a hand of 5. Reduce your opponent to 0 to win. A duelist who must draw from an empty deck loses.</li>
      <li><b>Turn phases:</b> Draw, Standby, Main Phase 1, Battle Phase, Main Phase 2, End. The duelist who goes first skips their first draw and can't attack on that turn.</li>
      <li><b>Normal Summon or Set</b> one monster per turn. Level 5–6 monsters need 1 tribute and Level 7+ need 2. A Set monster is face-down in Defense Position.</li>
      <li>In a Main Phase you can change each monster's battle position once (not on the turn it was summoned), or <b>Flip Summon</b> a face-down monster set on an earlier turn.</li>
      <li><b>Spells</b> are activated in your Main Phase, from your hand or after being Set. <b>Traps</b> must be Set first and can be activated from your opponent's next turn, when their trigger happens.</li>
      <li><b>Battle:</b> each Attack Position monster can attack once. If your opponent has no monsters, attack directly.</li>
      <li>Attack vs Attack: the lower ATK is destroyed and its controller takes the difference. A tie destroys both.</li>
      <li>Attack vs Defense: if ATK is higher, the defender is destroyed (no damage). If lower, the attacker's controller takes the difference. Face-down defenders are flipped face-up.</li>
      <li><b>Unity Fusion</b> sends two Vanguards from your hand or field to the Graveyard and Special Summons a Fusion Vanguard from your Extra Deck. It can attack right away.</li>
      <li>At the End Phase, if you hold more than 6 cards, you choose which to discard.</li>
      <li><b>Archetypes:</b> cards that share a name (Vanguard, Bastion, Stormwing, Tidebound, Hollow) work together. Each archetype has a search Spell that adds one of its monsters from the deck to your hand. Open <b>Cards</b> to browse them all.</li>
    </ul>`);
}

/* ---------- Duel engine ---------- */

let uid = 0;
const ABORT = {};
const chk = d => { if (d.dead || D !== d) throw ABORT; };
const PH = [['draw', 'Draw'], ['standby', 'Standby'], ['main1', 'Main 1'], ['battle', 'Battle'], ['main2', 'Main 2'], ['end', 'End']];
const nm = m => CARDS[m.id].n;
const side = (k, name, ch, deck, lp, extra) => ({ k, name, ch, lp, lp0: lp, deck: shuffle(deck.slice()), hand: [], gy: [], extra,
  mz: [null, null, null, null, null], st: [null, null, null, null, null], normal: false });
const foeOf = s => s.k === 'p' ? D.e : D.p;
const mons = s => s.mz.filter(Boolean);
const freeZ = a => a.indexOf(null);
const findMon = u => [...D.p.mz, ...D.e.mz].find(m => m && m.u === u);

function startDuel(cfg) {
  const o = OPP[cfg.opp];
  if (D) D.dead = true;
  const extra = [...new Set(FUSIONS.filter(r => G.deck.includes(r[0]) && G.deck.includes(r[1])).map(r => r[2]))];
  D = { cfg, o, turn: null, turnNo: 0, phase: 'draw', sel: null, log: [], busy: true, over: false, hits: [], prompt: null, atk: null,
    p: side('p', G.name, 'you', G.deck, cfg.pLp || 4000, extra),
    e: side('e', CHARS[o.char].n, o.char, DECKS[o.deck], cfg.eLp || o.lp, []) };
  for (let i = 0; i < 5 + (cfg.pExtra || 0); i++) D.p.hand.push(D.p.deck.pop());
  for (let i = 0; i < 5; i++) D.e.hand.push(D.e.deck.pop());
  log(`Duel! ${G.name} vs ${D.e.name}.`);
  runTurn('p').catch(e => { if (e !== ABORT) throw e; });
}

function log(t) { D.log.push(t); if (D.log.length > 40) D.log.shift(); }
function hit(key, n, up) { D.hits.push({ key, n, up }); }

function damage(s, n) {
  if (n <= 0 || D.over) return;
  s.lp = Math.max(0, s.lp - n); hit(s.k, n);
  log(`${s.name} takes ${n} damage.`);
  checkWin();
}
function gain(s, n) { s.lp += n; hit(s.k, n, 1); log(`${s.name} gains ${n} Life Points.`); }

function checkWin() {
  if (D.over) return;
  const lose = D.p.lp <= 0 || D.deckOut === 'p', win = D.e.lp <= 0 || D.deckOut === 'e';
  if (!lose && !win) return;
  D.over = true; D.prompt = null;
  const d = D;
  setTimeout(() => { if (D === d) finish(win); }, reduce ? 300 : 900);
}

function place(s, id, pos, down) {
  const m = { u: ++uid, id, o: s.k, atk: CARDS[id].atk, def: CARDS[id].def, pos, down, turn: D.turnNo, moved: false, attacked: false };
  s.mz[freeZ(s.mz)] = m;
  return m;
}
function toGY(m) { const s = D[m.o], i = s.mz.indexOf(m); if (i >= 0) { s.mz[i] = null; s.gy.push(m.id); } }
function destroy(m) { if (!D[m.o].mz.includes(m)) return; log(`${nm(m)} is destroyed.`); hit(m.u, 'X'); toGY(m); }

function resolve(s, fx, tgt) {
  const foe = foeOf(s);
  switch (fx.k) {
    case 'dmg': damage(foe, fx.n); break;
    case 'heal': gain(s, fx.n); break;
    case 'siphon': damage(foe, fx.n); gain(s, fx.n); break;
    case 'draw': for (let i = 0; i < fx.n && s.deck.length; i++) s.hand.push(s.deck.pop()); log(`${s.name} draws ${fx.n}.`); break;
    case 'tutor': {
      const i = s.deck.findIndex(id => inAr(id, fx.ar));
      if (i < 0) { log(`No ${AR[fx.ar].n} monsters left in the deck.`); break; }
      const id = s.deck.splice(i, 1)[0]; s.hand.push(id); shuffle(s.deck); log(`${s.name} adds ${CARDS[id].n} to their hand.`); break;
    }
    case 'atkUp': if (tgt) { tgt.atk += fx.n; hit(tgt.u, fx.n, 1); log(`${nm(tgt)} gains ${fx.n} ATK.`); } break;
    case 'atkDown': if (tgt) { tgt.atk = Math.max(0, tgt.atk - fx.n); hit(tgt.u, fx.n); log(`${nm(tgt)} loses ${fx.n} ATK.`); } break;
    case 'destroy': if (tgt) destroy(tgt); break;
    case 'best': { const t = mons(foe).sort((a, b) => b.atk - a.atk)[0]; if (t) destroy(t); break; }
    case 'destroyWeak': mons(foe).filter(m => m.atk <= fx.max).forEach(destroy); break;
    case 'destroyST': foe.st.forEach((c, i) => { if (c) { foe.st[i] = null; foe.gy.push(c.id); log(`${CARDS[c.id].n} is destroyed.`); } }); break;
  }
}

// Which monsters a targeted spell can choose.
function targetsFor(s, fx) {
  const foe = foeOf(s);
  if (fx.k === 'atkUp') return mons(s).filter(m => !m.down);
  if (fx.k === 'atkDown') return mons(foe).filter(m => !m.down);
  if (fx.k === 'destroy') return mons(foe).filter(m => fx.t === 'oppDef' ? m.pos === 'def' : !fx.max || m.atk <= fx.max);
  return null;
}

function fusionOptions(s, skipHand = -1) {
  const out = [];
  for (const r of FUSIONS) {
    if (!s.extra.includes(r[2])) continue;
    const used = new Set(), mats = [];
    for (const want of [r[0], r[1]]) {
      const hi = s.hand.findIndex((id, i) => id === want && i !== skipHand && !used.has('h' + i));
      if (hi >= 0) { used.add('h' + hi); mats.push({ h: hi }); continue; }
      const m = mons(s).find(m => m.id === want && !used.has('m' + m.u));
      if (m) { used.add('m' + m.u); mats.push({ m }); }
    }
    const fieldMats = mats.filter(x => x.m).length;
    if (mats.length === 2 && (freeZ(s.mz) >= 0 || fieldMats)) out.push({ id: r[2], mats });
  }
  return out;
}

function spellOk(s, id, fromHand) {
  const fx = CARDS[id].fx;
  if (fromHand && freeZ(s.st) < 0) return false;
  if (fx.k === 'fuse') return fusionOptions(s, fromHand ? s.hand.indexOf(id) : -1).length > 0;
  if (fx.k === 'tutor') return s.deck.some(x => inAr(x, fx.ar));
  const t = targetsFor(s, fx);
  return !t || t.length > 0;
}

// Give the opponent of `actor` a chance to activate a Set Trap.
async function respond(actor, ev, data) {
  const s = foeOf(actor);
  const opts = s.st.map((t, i) => ({ t, i })).filter(({ t }) => {
    if (!t) return false;
    const fx = CARDS[t.id].fx;
    return CARDS[t.id].ty === 'trap' && t.turn < D.turnNo && fx.ev === ev && (ev !== 'summon' || data.m.atk >= fx.min);
  });
  if (!opts.length || D.over) return null;
  let pick;
  if (s.k === 'e') pick = aiTrap(opts, ev, data);
  else {
    const what = ev === 'attack'
      ? (data.tgt ? `${nm(data.m)} (ATK ${data.m.atk}) attacks your ${data.tgt.down ? 'face-down monster' : nm(data.tgt)}.` : `${nm(data.m)} (ATK ${data.m.atk}) attacks you directly!`)
      : `${D.e.name} summons ${nm(data.m)} (ATK ${data.m.atk}).`;
    pick = await new Promise(res => { D.prompt = { text: what, opts, res }; renderDuel(); });
  }
  if (!pick) return null;
  s.st[pick.i] = null; s.gy.push(pick.t.id);
  log(`${s.name} activates ${CARDS[pick.t.id].n}!`);
  D.flash = pick.t.id;
  return CARDS[pick.t.id].fx.k;
}

async function afterSummon(s, m) {
  renderDuel();
  const r = await respond(s, 'summon', { m });
  if (r === 'pitfall') { destroy(m); return; }
  if (CARDS[m.id].on) resolve(s, CARDS[m.id].on);
}

async function normalSummon(s, hi, set, tribs) {
  s.normal = true;
  for (const t of tribs) { log(`${s.name} tributes ${t.down ? 'a face-down monster' : nm(t)}.`); toGY(t); }
  const id = s.hand.splice(hi, 1)[0];
  const m = place(s, id, set ? 'def' : 'atk', set);
  if (set) { log(`${s.name} sets a monster.`); return; }
  log(`${s.name} ${tribs.length ? 'Tribute' : 'Normal'} Summons ${nm(m)}.`);
  await afterSummon(s, m);
}

async function flipSummon(s, m) {
  m.down = false; m.pos = 'atk'; m.moved = true;
  log(`${s.name} Flip Summons ${nm(m)}.`);
  if (CARDS[m.id].flip) resolve(s, CARDS[m.id].flip);
  await afterSummon(s, m);
}

function changePos(m) { m.pos = m.pos === 'atk' ? 'def' : 'atk'; m.moved = true; log(`${nm(m)} switches to ${m.pos === 'atk' ? 'Attack' : 'Defense'} Position.`); }

function setST(s, hi) { const id = s.hand.splice(hi, 1)[0]; s.st[freeZ(s.st)] = { u: ++uid, id, turn: D.turnNo }; log(`${s.name} sets a card.`); }

// Activate a Spell from hand ({h}) or from a Set zone ({z}).
async function activate(s, src, tgt, fusionId) {
  let id;
  if (src.h !== undefined) id = s.hand.splice(src.h, 1)[0];
  else { id = s.st[src.z].id; s.st[src.z] = null; }
  const fx = CARDS[id].fx;
  log(`${s.name} activates ${CARDS[id].n}.`);
  D.flash = id;
  if (fx.k === 'fuse') {
    const opt = fusionOptions(s).find(o => o.id === fusionId);
    s.gy.push(id);
    if (!opt) return;
    const handIdx = opt.mats.filter(x => x.h !== undefined).map(x => x.h).sort((a, b) => b - a);
    const names = opt.mats.map(x => x.m ? nm(x.m) : CARDS[s.hand[x.h]].n);
    handIdx.forEach(i => s.gy.push(s.hand.splice(i, 1)[0]));
    opt.mats.filter(x => x.m).forEach(x => toGY(x.m));
    s.extra.splice(s.extra.indexOf(fusionId), 1);
    log(`${names.map(n => n.split(',')[0]).join(' and ')} fuse together!`);
    const m = place(s, fusionId, 'atk', false);
    log(`${s.name} Fusion Summons ${nm(m)}!`);
    await afterSummon(s, m);
    return;
  }
  resolve(s, fx, tgt);
  s.gy.push(id);
}

async function declareAttack(s, m, tgt) {
  const foe = foeOf(s), d = D;
  m.attacked = true;
  log(tgt ? `${nm(m)} attacks ${tgt.down ? 'a face-down monster' : nm(tgt)}.` : `${nm(m)} attacks ${foe.name} directly!`);
  D.atk = { a: m.u, t: tgt ? tgt.u : foe.k }; renderDuel(); await wait(500); chk(d);
  const r = await respond(s, 'attack', { m, tgt });
  D.atk = null;
  if (r === 'halt') { log('The attack is stopped and the Battle Phase ends.'); D.battleOver = true; return; }
  if (r === 'snare') { destroy(m); return; }
  if (!tgt) { damage(foe, m.atk); return; }
  if (!foe.mz.includes(tgt)) return;
  if (tgt.down) {
    tgt.down = false; log(`${nm(tgt)} is flipped face-up (DEF ${tgt.def}).`);
    if (CARDS[tgt.id].flip) resolve(foe, CARDS[tgt.id].flip);
  }
  if (tgt.pos === 'atk') {
    if (m.atk > tgt.atk) { destroy(tgt); damage(foe, m.atk - tgt.atk); }
    else if (m.atk < tgt.atk) { destroy(m); damage(s, tgt.atk - m.atk); }
    else { log('Equal ATK: both monsters are destroyed.'); destroy(m); destroy(tgt); }
  } else {
    if (m.atk > tgt.def) { destroy(tgt); if ((CARDS[m.id].kw || []).includes('pierce')) damage(foe, m.atk - tgt.def); }
    else if (m.atk < tgt.def) damage(s, tgt.def - m.atk);
    else log('The attack is blocked.');
  }
}

async function runTurn(k) {
  const d = D, s = D[k];
  D.turn = k; D.turnNo++; D.sel = null; D.battleOver = false; D.busy = true;
  s.normal = false;
  mons(s).forEach(m => { m.attacked = false; m.moved = false; });
  D.phase = 'draw';
  if (D.turnNo === 1) log(`${s.name} goes first and skips the draw.`);
  else if (!s.deck.length) { log(`${s.name} has no cards left to draw. Deck out!`); D.deckOut = k; checkWin(); renderDuel(); return; }
  else { s.hand.push(s.deck.pop()); log(`${s.name} draws a card.`); }
  renderDuel(); await wait(400); chk(d);
  D.phase = 'standby'; renderDuel(); await wait(250); chk(d);
  D.phase = 'main1';
  if (k === 'e') return ai();
  D.busy = false; renderDuel();
}

async function endTurn() {
  const d = D, s = D[D.turn];
  D.phase = 'end'; D.sel = null; D.busy = true;
  if (s.k === 'p' && s.hand.length > 6) {
    // Let the player choose what to discard.
    await new Promise(res => { D.discard = { res }; D.busy = false; renderDuel(); });
    chk(d); D.busy = true;
  }
  while (s.hand.length > 6) {
    const i = s.hand.map((id, i) => ({ i, v: isMon(id) ? CARDS[id].atk : 1000 })).sort((a, b) => a.v - b.v)[0].i;
    log(`${s.name} discards ${s.k === 'p' ? CARDS[s.hand[i]].n : 'a card'} for the hand limit.`);
    s.gy.push(s.hand.splice(i, 1)[0]);
  }
  renderDuel(); await wait(300); chk(d);
  if (!D.over) await runTurn(D.turn === 'p' ? 'e' : 'p');
}

/* ---------- Opponent AI ---------- */

const bestAtk = s => Math.max(0, ...mons(s).filter(m => !m.down).map(m => m.atk));
const sloppy = () => Math.random() > D.o.skill;

function aiTrap(opts, ev, data) {
  if (Math.random() > D.o.skill + .3) return null;
  const by = k => opts.find(o => CARDS[o.t.id].fx.k === k);
  if (ev === 'summon') return data.m.atk >= 1500 ? by('pitfall') : null;
  const { m, tgt } = data;
  const wins = !tgt ? m.atk >= 1000 : tgt.pos === 'atk' && !tgt.down ? m.atk > tgt.atk : m.atk > (tgt.down ? 1500 : tgt.def) || m.atk >= 2000;
  if (!wins) return null;
  return by('snare') || by('halt');
}

function aiSpellPick(s) {
  const foe = foeOf(s);
  for (let i = 0; i < s.hand.length; i++) {
    const id = s.hand[i], c = CARDS[id];
    if (c.ty !== 'spell' || !spellOk(s, id, true)) continue;
    const fx = c.fx, ts = targetsFor(s, fx);
    if (fx.k === 'dmg' || fx.k === 'siphon') return { i };
    if (fx.k === 'heal' && s.lp <= s.lp0 - 1000) return { i };
    if (fx.k === 'draw' && s.hand.length <= 5 && s.deck.length > 4) return { i };
    if (fx.k === 'tutor' && s.hand.length <= 6) return { i };
    if (fx.k === 'atkUp' && ts.length) { const t = ts.filter(m => m.pos === 'atk').sort((a, b) => b.atk - a.atk)[0]; if (t) return { i, t }; }
    if (fx.k === 'atkDown' && ts.length) { const t = ts.sort((a, b) => b.atk - a.atk)[0]; if (t.atk >= bestAtk(s) || t.atk >= 1800) return { i, t }; }
    if (fx.k === 'destroy' && ts.length) return { i, t: ts.sort((a, b) => b.atk - a.atk)[0] };
  }
  return null;
}

function aiSummonPick(s) {
  const foe = foeOf(s), threat = bestAtk(foe);
  const mine = mons(s).sort((a, b) => a.atk - b.atk);
  let best = null;
  s.hand.forEach((id, i) => {
    const c = CARDS[id];
    if (c.ty !== 'mon') return;
    const need = tributesFor(c.lv);
    if (need > mine.length || (!need && freeZ(s.mz) < 0)) return;
    const tribs = mine.slice(0, need);
    if (need && c.atk < Math.max(...tribs.map(t => t.atk)) + 600) return;
    if (!best || c.atk > CARDS[s.hand[best.i]].atk) best = { i, tribs };
  });
  if (!best) return null;
  const c = CARDS[s.hand[best.i]];
  best.set = sloppy() ? Math.random() < .5 : (c.atk < threat || c.def > c.atk + 400);
  return best;
}

function aiAttackTarget(m) {
  const foe = D.p, ts = mons(foe);
  if (!ts.length) return null;
  if (sloppy()) return Math.random() < .5 ? ts[Math.floor(Math.random() * ts.length)] : false;
  const beats = t => t.down ? m.atk > 1500 : t.pos === 'atk' ? m.atk > t.atk : m.atk > t.def;
  const t = ts.filter(beats).sort((a, b) => (b.down ? 1500 : b.atk) - (a.down ? 1500 : a.atk))[0];
  return t || false;
}

async function ai() {
  const d = D, s = D.e;
  D.busy = true; renderDuel();
  try {
    await wait(600); chk(d);
    // Main Phase 1: spells
    for (let g = 0; g < 6 && !D.over; g++) {
      const p = aiSpellPick(s); if (!p) break;
      await activate(s, { h: p.i }, p.t); renderDuel(); await wait(800); chk(d);
      if (sloppy()) break;
    }
    // Flip face-down monsters that can fight
    for (const m of mons(s)) if (m.down && m.turn < D.turnNo && m.atk > bestAtk(D.p) && !D.over) { await flipSummon(s, m); renderDuel(); await wait(700); chk(d); }
    // Normal Summon or Set
    const ns = !D.over && aiSummonPick(s);
    if (ns) { await normalSummon(s, ns.i, ns.set, ns.tribs); renderDuel(); await wait(800); chk(d); }
    // Set traps
    for (let i = s.hand.length - 1; i >= 0; i--) if (CARDS[s.hand[i]].ty === 'trap' && freeZ(s.st) >= 0) { setST(s, i); renderDuel(); await wait(400); chk(d); }
    // Battle Phase
    if (D.turnNo > 1 && !D.over) {
      D.phase = 'battle'; renderDuel(); await wait(500); chk(d);
      for (const m of mons(s)) {
        if (D.over || D.battleOver) break;
        if (!s.mz.includes(m) || m.down || m.pos !== 'atk' || m.attacked) continue;
        const t = aiAttackTarget(m);
        if (t === false) continue;
        await declareAttack(s, m, t); renderDuel(); await wait(700); chk(d);
      }
    }
    // Main Phase 2: defend weak monsters
    if (!D.over) {
      D.phase = 'main2';
      const threat = bestAtk(D.p);
      for (const m of mons(s)) if (!m.down && m.turn < D.turnNo && !m.moved && !m.attacked) {
        if (m.pos === 'atk' && m.atk < threat && m.def > m.atk) changePos(m);
        else if (m.pos === 'def' && m.atk > threat + 300) changePos(m);
      }
      renderDuel(); await wait(400); chk(d);
      await endTurn();
    }
  } catch (e) { if (e !== ABORT) throw e; }
}

/* ---------- Duel UI ---------- */

function legal() {
  const s = D.sel;
  if (!s) return [];
  if (s.m === 'trib') return mons(D.p);
  if (s.m === 'tgt') return targetsFor(D.p, s.fx) || [];
  if (s.m === 'atk') return mons(D.e).length ? mons(D.e) : [D.e];
  return [];
}

function heroBar(s) {
  const L = legal(), tg = L.includes(s) ? ' tg' : '';
  const hits = D.hits.filter(h => h.key === s.k).map(h => `<em class="${h.up ? 'up' : ''}">${h.up ? '+' : '-'}${h.n}</em>`).join('');
  return `<div class="hero ${s.k}${tg}${D.atk && D.atk.t === s.k ? ' aimed' : ''}${hits && !D.hits.find(h => h.key === s.k).up ? ' shake' : ''}" data-a="face" data-k="${s.k}">
    ${portrait(s.ch)}<div class="hi"><strong>${esc(s.name)}</strong>
    <div class="bar"><i style="width:${Math.min(100, s.lp / s.lp0 * 100)}%"></i><span>LP ${s.lp}</span></div></div>
    <div class="cnt"><span>Hand ${s.hand.length}</span><span>Deck ${s.deck.length}</span><span>Grave ${s.gy.length}</span>${s.k === 'p' ? `<span>Extra ${s.extra.length}</span>` : ''}</div>${hits}</div>`;
}

function monRow(s) {
  const L = legal(), mine = s.k === 'p';
  return `<div class="zones mon ${s.k}">${s.mz.map((m, i) => {
    if (!m) return '<div class="z"></div>';
    const picked = D.sel && D.sel.m === 'trib' && D.sel.picks.includes(m.u);
    const canAtk = mine && D.turn === 'p' && D.phase === 'battle' && !D.busy && !m.down && m.pos === 'atk' && !m.attacked && !D.battleOver;
    const cls = [m.pos === 'def' ? 'def' : '', L.includes(m) ? 'tg' : '', canAtk ? 'ready' : '', picked || (D.sel && D.sel.u === m.u) ? 'sel' : '',
      D.atk && (D.atk.a === m.u || D.atk.t === m.u) ? 'aimed' : '', D.hits.some(h => h.key === m.u && !h.up) ? 'shake' : ''].filter(Boolean).join(' ');
    const attr = `data-a="mon" data-u="${m.u}"`;
    const hits = D.hits.filter(h => h.key === m.u).map(h => `<em class="${h.up ? 'up' : ''}">${h.n === 'X' ? 'Destroyed' : (h.up ? '+' : '-') + h.n}</em>`).join('');
    return `<div class="z">${m.down ? backHTML({ cls, attr, peek: mine ? m.id : null }) : cardHTML(m.id, { m, cls, attr })}${hits}</div>`;
  }).join('')}</div>`;
}

function stRow(s) {
  const mine = s.k === 'p';
  return `<div class="zones st ${s.k}">${s.st.map((c, i) => c
    ? `<div class="z">${backHTML({ cls: 'set' + (D.sel && D.sel.m === 'st' && D.sel.z === i && mine ? ' sel' : ''), attr: `data-a="st" data-k="${s.k}" data-z="${i}"`, peek: mine ? c.id : null })}</div>`
    : '<div class="z"></div>').join('')}</div>`;
}

const myMain = () => D.turn === 'p' && !D.busy && !D.over && !D.prompt && (D.phase === 'main1' || D.phase === 'main2');
const btn = (a, t, hot, extra = '') => `<button class="go sm${hot ? ' hot' : ''}" data-a="${a}" ${extra}>${esc(t)}</button>`;

function detail() {
  const s = D.sel, P = D.p;
  if (D.discard) {
    const extra = P.hand.length - 6;
    if (s && s.m === 'hand') return `<div class="look">${cardHTML(P.hand[s.i], { full: 1, cls: 'big' })}<div class="acts"><p class="hint">Hand limit: discard ${extra} more card${extra > 1 ? 's' : ''}.</p>${btn('discard', 'Discard this card', 1)}${btn('cancel', 'Pick another')}</div></div>`;
    return `<div class="prompt"><p><b>End Phase: your hand is over the limit of 6.</b> Tap a card in your hand to discard (${extra} to go).</p></div>`;
  }
  if (D.prompt) {
    return `<div class="prompt"><p><b>${esc(D.prompt.text)}</b> Activate a Trap?</p>
      <div class="acts row">${D.prompt.opts.map((o, j) => btn('trap', 'Activate ' + CARDS[o.t.id].n, 1, `data-j="${j}"`)).join('')}${btn('notrap', 'Don\'t activate')}</div></div>`;
  }
  if (!s) {
    let h = D.turn !== 'p' ? `${D.e.name} is taking their turn.` : D.busy ? '' :
      D.phase === 'battle' ? 'Battle Phase: tap a glowing monster to attack.' :
      `${D.phase === 'main1' ? 'Main Phase 1' : 'Main Phase 2'}: tap a card in your hand to summon, set or activate it.${P.normal ? ' You have used your Normal Summon this turn.' : ''}`;
    return `<p class="hint">${esc(h)}</p>`;
  }
  if (s.m === 'trib') { const need = tributesFor(CARDS[P.hand[s.i]].lv); return `<p class="hint">Choose ${need} monster${need > 1 ? 's' : ''} to tribute (${s.picks.length}/${need}).</p>${btn('cancel', 'Cancel')}`; }
  if (s.m === 'tgt') return `<p class="hint">Choose a target for ${esc(CARDS[s.id].n)}.</p>${btn('cancel', 'Cancel')}`;
  if (s.m === 'atk') {
    const m = findMon(s.u);
    return `<p class="hint">Choose what ${esc(nm(m))} (ATK ${m.atk}) attacks.</p><div class="acts row">${mons(D.e).length ? '' : btn('direct', 'Attack directly', 1)}${btn('cancel', 'Cancel')}</div>`;
  }
  let id, acts = [];
  if (s.m === 'look') {
    if (s.down) return `<div class="look">${backHTML({ cls: 'big' })}<div class="acts"><p class="hint">A face-down card.</p>${btn('cancel', 'Close')}</div></div>`;
    id = s.id;
  }
  if (s.m === 'hand') {
    id = P.hand[s.i]; const c = CARDS[id];
    if (myMain()) {
      if (c.ty === 'mon' && !P.normal) {
        const need = tributesFor(c.lv);
        if (mons(P).length >= need && (need || freeZ(P.mz) >= 0)) acts.push(btn('summon', need ? `Tribute Summon (${need})` : 'Normal Summon', 1), btn('setmon', need ? `Tribute Set (${need})` : 'Set'));
        else acts.push(`<p class="hint">Needs ${need} monster${need > 1 ? 's' : ''} on your field to tribute.</p>`);
      } else if (c.ty === 'mon') acts.push('<p class="hint">You already used your Normal Summon this turn.</p>');
      if (c.ty === 'spell') {
        if (c.fx.k === 'fuse') acts.push(...fusionOptions(P, s.i).filter(() => freeZ(P.st) >= 0).map(o => btn('fuse', 'Fuse: ' + CARDS[o.id].n, 1, `data-f="${o.id}"`)));
        else if (spellOk(P, id, true)) acts.push(btn('act', 'Activate', 1));
        if (!spellOk(P, id, true)) acts.push(`<p class="hint">${c.fx.k === 'fuse' ? 'You need both materials of a recipe in your hand or on your field.' : 'Can\'t be activated right now.'}</p>`);
      }
      if ((c.ty === 'spell' || c.ty === 'trap') && freeZ(P.st) >= 0) acts.push(btn('setst', 'Set'));
    } else if (c.ty === 'mon' && D.turn === 'p' && D.phase === 'battle') acts.push('<p class="hint">Monsters can be summoned in Main Phase 1 or 2.</p>');
  }
  if (s.m === 'mon') {
    const m = findMon(s.u); id = m.id;
    if (m.o === 'p' && D.turn === 'p' && !D.busy) {
      if (D.phase === 'battle' && !m.down && m.pos === 'atk' && !m.attacked && !D.battleOver) acts.push(btn('attack', 'Attack', 1));
      if (myMain() && m.down && m.turn < D.turnNo && !m.moved) acts.push(btn('flip', 'Flip Summon', 1));
      if (myMain() && !m.down && m.turn < D.turnNo && !m.moved && !m.attacked) acts.push(btn('pos', m.pos === 'atk' ? 'Change to Defense' : 'Change to Attack'));
      if (myMain() && !m.down && m.turn === D.turnNo) acts.push('<p class="hint">Summoned this turn: its position can\'t change yet.</p>');
    }
    if (m.down && m.o === 'e') return `<div class="look">${backHTML({ cls: 'big' })}<div class="acts"><p class="hint">A face-down Defense Position monster.</p>${btn('cancel', 'Close')}</div></div>`;
  }
  if (s.m === 'st') {
    id = P.st[s.z].id; const c = CARDS[id];
    if (c.ty === 'spell' && myMain() && (c.fx.k !== 'fuse' ? spellOk(P, id, false) : true)) {
      if (c.fx.k === 'fuse') acts.push(...fusionOptions(P).map(o => btn('fuse', 'Fuse: ' + CARDS[o.id].n, 1, `data-f="${o.id}"`)));
      else acts.push(btn('actst', 'Activate', 1));
    }
    if (c.ty === 'trap') acts.push(`<p class="hint">${P.st[s.z].turn < D.turnNo ? 'Ready. You will be asked to activate it when its trigger happens.' : 'Set this turn: it can be activated from your opponent\'s next turn.'}</p>`);
  }
  return `<div class="look">${cardHTML(id, { full: 1, cls: 'big', m: s.m === 'mon' ? findMon(s.u) : null })}<div class="acts">${acts.join('')}${btn('cancel', 'Close')}</div></div>`;
}

function renderDuel() {
  if (!D) return;
  const mine = D.turn === 'p' && !D.busy && !D.over && !D.prompt && !D.discard;
  let ctl = '';
  if (mine && D.phase === 'main1') ctl = btn('bp', 'Battle Phase', 1, D.turnNo === 1 ? 'disabled title="The first player can\'t attack on turn 1"' : '') + btn('end', 'End Turn');
  else if (mine && D.phase === 'battle') ctl = btn('m2', 'Main Phase 2', 1) + btn('end', 'End Turn');
  else if (mine) ctl = btn('end', 'End Turn', 1);
  else ctl = `<button class="go sm" disabled>${D.discard ? 'Discard to 6' : D.turn === 'p' ? 'Resolving...' : 'Opponent\'s turn'}</button>`;
  const fl = D.flash ? `<div class="flash">${cardHTML(D.flash, { cls: 'big' })}</div>` : '';
  app.innerHTML = `${topbar('Duel · ' + D.e.name)}
  <main class="duel">
    ${heroBar(D.e)}${stRow(D.e)}${monRow(D.e)}
    <section class="mid">
      <div class="phases">${PH.map(([k, t]) => `<span class="${D.phase === k ? 'on' : ''}">${t}</span>`).join('')}<b>${D.turn === 'p' ? 'Your turn' : esc(D.e.name) + '\'s turn'} · ${D.turnNo}</b></div>
      <div class="info">${detail()}</div>
      <div class="side"><ol class="log">${D.log.slice(-3).map(l => `<li>${esc(l)}</li>`).join('')}</ol><div class="acts row">${ctl}</div></div>
    </section>
    ${monRow(D.p)}${stRow(D.p)}${heroBar(D.p)}
    <div class="hand">${D.p.hand.map((id, i) => cardHTML(id, { cls: (D.sel && D.sel.m === 'hand' && D.sel.i === i ? 'sel' : '') + (handPlayable(id, i) || D.discard ? ' can' : ''), attr: `data-a="hand" data-i="${i}" tabindex="0" role="button"` })).join('')}</div>
    ${fl}
  </main>`;
  D.hits = []; D.flash = null;
}

function handPlayable(id, i) {
  if (!myMain()) return false;
  const c = CARDS[id], P = D.p;
  if (c.ty === 'mon') { const need = tributesFor(c.lv); return !P.normal && mons(P).length >= need && (need || freeZ(P.mz) >= 0); }
  if (c.ty === 'fus') return false;
  return freeZ(P.st) >= 0;
}

async function doAct(fn) {
  const d = D;
  d.busy = true; d.sel = null; renderDuel();
  try { await fn(); } catch (e) { if (e !== ABORT) throw e; return; }
  if (D === d && !d.over) { d.busy = false; renderDuel(); }
}

function duelAct(a, el) {
  if (D.over) return;
  const P = D.p, s = D.sel;
  if (a === 'trap' || a === 'notrap') {
    if (!D.prompt) return;
    const p = D.prompt; D.prompt = null;
    p.res(a === 'trap' ? p.opts[+el.dataset.j] : null);
    return;
  }
  if (a === 'cancel') { D.sel = null; return renderDuel(); }
  const mine = D.turn === 'p' && !D.busy && !D.prompt && !D.discard;
  if (a === 'discard' && D.discard && s && s.m === 'hand') {
    log(`${P.name} discards ${CARDS[P.hand[s.i]].n} for the hand limit.`);
    P.gy.push(P.hand.splice(s.i, 1)[0]);
    D.sel = null;
    if (P.hand.length <= 6) { const r = D.discard.res; D.discard = null; r(); }
    return renderDuel();
  }
  if (a === 'hand') { D.sel = s && s.m === 'hand' && s.i === +el.dataset.i ? null : { m: 'hand', i: +el.dataset.i }; return renderDuel(); }
  if (a === 'mon') {
    const m = findMon(+el.dataset.u); if (!m) return;
    if (mine && s && s.m === 'trib' && m.o === 'p') {
      const id = P.hand[s.i], need = tributesFor(CARDS[id].lv);
      s.picks = s.picks.includes(m.u) ? s.picks.filter(u => u !== m.u) : [...s.picks, m.u];
      if (s.picks.length === need) { const tribs = s.picks.map(findMon); return doAct(() => normalSummon(P, s.i, s.set, tribs)); }
      return renderDuel();
    }
    if (mine && s && s.m === 'tgt' && legal().includes(m)) return doAct(() => activate(P, s.src, m));
    if (mine && s && s.m === 'atk' && m.o === 'e') { const att = findMon(s.u); return doAct(() => declareAttack(P, att, m)); }
    D.sel = m.o === 'p' ? { m: 'mon', u: m.u } : m.down ? { m: 'look', down: 1 } : { m: 'look', id: m.id };
    if (m.o === 'p' && mine && D.phase === 'battle' && !m.down && m.pos === 'atk' && !m.attacked && !D.battleOver) D.sel = { m: 'atk', u: m.u };
    return renderDuel();
  }
  if (a === 'face') {
    if (mine && s && s.m === 'atk' && el.dataset.k === 'e' && !mons(D.e).length) { const att = findMon(s.u); return doAct(() => declareAttack(P, att, null)); }
    return;
  }
  if (a === 'st') {
    const z = +el.dataset.z;
    D.sel = el.dataset.k === 'p' ? { m: 'st', z } : { m: 'look', down: 1 };
    return renderDuel();
  }
  if (!mine) return;
  if (a === 'bp') { D.phase = 'battle'; D.sel = null; return renderDuel(); }
  if (a === 'm2') { D.phase = 'main2'; D.sel = null; return renderDuel(); }
  if (a === 'end') { D.sel = null; return endTurn().catch(e => { if (e !== ABORT) throw e; }); }
  if (a === 'summon' || a === 'setmon') {
    const id = P.hand[s.i], need = tributesFor(CARDS[id].lv), set = a === 'setmon';
    if (!need) return doAct(() => normalSummon(P, s.i, set, []));
    D.sel = { m: 'trib', i: s.i, set, picks: [] }; return renderDuel();
  }
  if (a === 'setst') { setST(P, s.i); D.sel = null; return renderDuel(); }
  if (a === 'act' || a === 'actst') {
    const src = a === 'act' ? { h: s.i } : { z: s.z }, id = a === 'act' ? P.hand[s.i] : P.st[s.z].id, fx = CARDS[id].fx;
    if (targetsFor(P, fx)) { D.sel = { m: 'tgt', src, fx, id }; return renderDuel(); }
    return doAct(() => activate(P, src));
  }
  if (a === 'fuse') { const src = s.m === 'hand' ? { h: s.i } : { z: s.z }; return doAct(() => activate(P, src, null, el.dataset.f)); }
  if (a === 'flip') { const m = findMon(s.u); return doAct(() => flipSummon(P, m)); }
  if (a === 'pos') { changePos(findMon(s.u)); D.sel = null; return renderDuel(); }
  if (a === 'attack') { D.sel = { m: 'atk', u: s.u }; return renderDuel(); }
  if (a === 'direct') { const att = findMon(s.u); return doAct(() => declareAttack(P, att, null)); }
}

function finish(win) {
  const o = D.o;
  G.flags[win ? 'wins' : 'losses']++;
  G.flags.path.push({ n: CHARS[o.char].n, w: win ? 1 : 0 });
  const next = win ? D.cfg.win : D.cfg.lose;
  renderDuel();
  const ov = document.createElement('div');
  ov.className = 'ov result ' + (win ? 'win' : 'lose');
  ov.innerHTML = `<div class="panel"><h2>${win ? 'You win!' : 'You lose'}</h2>
    <p>${win ? `${esc(D.e.name)}'s Life Points hit zero. The story moves on.` : `${esc(D.e.name)} wins this duel. The story will remember.`}</p>
    <button class="go hot">Continue the story</button></div>`;
  document.body.appendChild(ov);
  const b = ov.querySelector('button'); b.focus();
  b.onclick = () => { ov.remove(); D.dead = true; D = null; G.done[next] = 0; enter(next); };
}

/* ---------- Events ---------- */

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a; if (!a) return;
  if (a === 'close') return closeOverlay();
  if (a === 'help') return showHelp();
  if (a === 'deck') return showDeck();
  if (a === 'cards') return showCards();
  if (a === 'title') { closeOverlay(); return renderTitle(); }
  if (a === 'new') return newGame($('#nm').value);
  if (a === 'cont-save') { G = migrate(load()); G.name = ($('#nm').value || G.name).trim().slice(0, 16) || G.name; return renderStory(); }
  if (a === 'retry') { G.done.ch5 = 0; return enter('ch5'); }
  if (D) return duelAct(a, el);
  if (G) storyAct(a, el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (overlay) closeOverlay(); else if (D && D.sel) { D.sel = null; renderDuel(); } }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[data-a]')) { e.preventDefault(); e.target.click(); }
});

window.claude?.hot?.snapshot?.(() => G);
const boot = data => { if (data && data.scene && SCENES[data.scene]) { G = migrate(data); renderStory(); } else renderTitle(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
