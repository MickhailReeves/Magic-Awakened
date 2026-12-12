// Magic Awakened — cards, decks, characters and opponents.
// Card rules follow the classic phase-based dueling game: monsters have a Level, ATK and DEF;
// Spells and Traps go in the Spell & Trap zone; Fusion monsters live in the Extra Deck.

const EL = {
  ember: { c: '#f0612e', d: '#6e1a0b', n: 'Ember' },
  tide:  { c: '#3a9be0', d: '#0c3158', n: 'Tide' },
  stone: { c: '#b88a55', d: '#45301a', n: 'Stone' },
  storm: { c: '#ecd03a', d: '#544308', n: 'Storm' },
  shade: { c: '#9a5be0', d: '#26103f', n: 'Shade' },
  light: { c: '#f4dc98', d: '#6e5618', n: 'Light' },
  spell: { c: '#22a88f', d: '#0b3b33', n: 'Spell' },
  trap:  { c: '#c23a78', d: '#45102a', n: 'Trap' }
};

// Archetypes: card families that share a name, a look and a search spell.
const AR = {
  vanguard:  { n: 'Vanguard', c: '#45d3e6', blurb: 'Elemental heroes who fuse into stronger forms. Your deck.' },
  bastion:   { n: 'Bastion', c: '#c99a5b', blurb: 'Rune-carved stone constructs. Huge DEF, slow and stubborn.' },
  stormwing: { n: 'Stormwing', c: '#ecd03a', blurb: 'Lightning birds and beasts. Fast, fragile, they hit hard and burn LP.' },
  tidebound: { n: 'Tidebound', c: '#3a9be0', blurb: 'Creatures of the island\'s seas. They draw cards and pierce defenses.' },
  hollow:    { n: 'Hollow', c: '#9a5be0', blurb: 'A secret order of shadow. Flip tricks, drain and removal.' }
};

// ty: mon | fus | spell | trap.  lv, atk, def for monsters.  v: Vanguard.
// on: effect when the monster is summoned face-up.  flip: effect when flipped face-up.
// kw: ['pierce'].  fx: Spell/Trap effect.  ar: archetype (Vanguards get it from v).
const CARDS = {
  // ---- Vanguards (the player's hero archetype) ----
  blaze_v:   { n: 'Blaze Vanguard', el: 'ember', ty: 'mon', lv: 4, atk: 1600, def: 1200, v: 1 },
  torrent_v: { n: 'Torrent Vanguard', el: 'tide', ty: 'mon', lv: 4, atk: 1400, def: 1600, v: 1 },
  bedrock_v: { n: 'Bedrock Vanguard', el: 'stone', ty: 'mon', lv: 4, atk: 800, def: 2000, v: 1 },
  volt_v:    { n: 'Volt Vanguard', el: 'storm', ty: 'mon', lv: 4, atk: 1500, def: 1000, v: 1, on: { k: 'dmg', n: 400 } },
  gleam_v:   { n: 'Gleam Vanguard', el: 'light', ty: 'mon', lv: 3, atk: 1000, def: 1400, v: 1, on: { k: 'heal', n: 800 } },
  zenith:    { n: 'Zenith, the Awakened Vanguard', el: 'light', ty: 'mon', lv: 7, atk: 2500, def: 2100, v: 1, ace: 1 },
  kiln_golem:{ n: 'Kiln Golem', el: 'ember', ty: 'mon', lv: 4, atk: 1200, def: 1700 },
  seraph:    { n: 'Starlight Seraph', el: 'light', ty: 'mon', lv: 7, atk: 2400, def: 2400, on: { k: 'heal', n: 1000 } },

  // ---- Fusion Vanguards (Extra Deck) ----
  magma_v:   { n: 'Magma Vanguard', el: 'ember', ty: 'fus', lv: 6, atk: 2400, def: 2200, v: 1, on: { k: 'destroyWeak', max: 1000 } },
  plasma_v:  { n: 'Plasma Vanguard', el: 'storm', ty: 'fus', lv: 6, atk: 2500, def: 1500, v: 1, on: { k: 'dmg', n: 600 } },
  steam_v:   { n: 'Steam Vanguard', el: 'tide', ty: 'fus', lv: 6, atk: 2300, def: 1900, v: 1, on: { k: 'draw', n: 1 } },
  glacier_v: { n: 'Glacier Vanguard', el: 'tide', ty: 'fus', lv: 6, atk: 2000, def: 3000, v: 1 },
  squall_v:  { n: 'Squall Vanguard', el: 'storm', ty: 'fus', lv: 6, atk: 2200, def: 1800, v: 1, kw: ['pierce'] },
  quake_v:   { n: 'Thunderquake Vanguard', el: 'stone', ty: 'fus', lv: 6, atk: 2300, def: 2000, v: 1, on: { k: 'destroyST' } },
  solar_v:   { n: 'Solar Vanguard', el: 'light', ty: 'fus', lv: 6, atk: 2300, def: 1600, v: 1, on: { k: 'best' } },
  prism_v:   { n: 'Prism Vanguard', el: 'light', ty: 'fus', lv: 6, atk: 2000, def: 2400, v: 1, on: { k: 'heal', n: 1000 } },
  z_inferno: { n: 'Zenith Inferno', el: 'ember', ty: 'fus', lv: 8, atk: 3000, def: 2500, v: 1, on: { k: 'destroyWeak', max: 2000 } },
  z_tide:    { n: 'Zenith Tidebreaker', el: 'tide', ty: 'fus', lv: 8, atk: 2800, def: 2800, v: 1, kw: ['pierce'], on: { k: 'draw', n: 1 } },
  z_terra:   { n: 'Zenith Mountainheart', el: 'stone', ty: 'fus', lv: 8, atk: 2600, def: 3300, v: 1, on: { k: 'heal', n: 1500 } },
  z_storm:   { n: 'Zenith Stormcrest', el: 'storm', ty: 'fus', lv: 8, atk: 3000, def: 2000, v: 1, on: { k: 'dmg', n: 1000 } },
  z_dawn:    { n: 'Zenith Radiance', el: 'light', ty: 'fus', lv: 8, atk: 2900, def: 2600, v: 1, on: { k: 'best' } },

  // ---- Bastion (stone) ----
  pebble_golem: { n: 'Bastion Pebbleling', ar: 'bastion', el: 'stone', ty: 'mon', lv: 2, atk: 500, def: 1500 },
  quarry_boar:  { n: 'Bastion Quarry Boar', ar: 'bastion', el: 'stone', ty: 'mon', lv: 3, atk: 1300, def: 800 },
  sentinel:     { n: 'Bastion Sentinel', ar: 'bastion', el: 'stone', ty: 'mon', lv: 4, atk: 1000, def: 1900 },
  mud_shaman:   { n: 'Bastion Mudseer', ar: 'bastion', el: 'stone', ty: 'mon', lv: 4, atk: 1400, def: 1300, on: { k: 'heal', n: 500 } },
  titan:        { n: 'Bastion Colossus', ar: 'bastion', el: 'stone', ty: 'mon', lv: 6, atk: 1800, def: 2600 },
  // ---- Stormwing (storm) ----
  static_wisp:  { n: 'Stormwing Sparrow', ar: 'stormwing', el: 'storm', ty: 'mon', lv: 2, atk: 800, def: 300, on: { k: 'dmg', n: 200 } },
  lancer:       { n: 'Stormwing Lancer', ar: 'stormwing', el: 'storm', ty: 'mon', lv: 4, atk: 1700, def: 600 },
  thunderhawk:  { n: 'Stormwing Thunderhawk', ar: 'stormwing', el: 'storm', ty: 'mon', lv: 4, atk: 1600, def: 1100 },
  sky_kirin:    { n: 'Stormwing Kirin', ar: 'stormwing', el: 'storm', ty: 'mon', lv: 5, atk: 2100, def: 1500 },
  djinn:        { n: 'Stormwing Sovereign', ar: 'stormwing', el: 'storm', ty: 'mon', lv: 7, atk: 2600, def: 1800, on: { k: 'dmg', n: 500 } },
  // ---- Hollow (shade) ----
  grave_moth:   { n: 'Hollow Moth', ar: 'hollow', el: 'shade', ty: 'mon', lv: 2, atk: 600, def: 400, flip: { k: 'draw', n: 1 } },
  hollow_shade: { n: 'Hollow Acolyte', ar: 'hollow', el: 'shade', ty: 'mon', lv: 3, atk: 1200, def: 300 },
  shadow_hound: { n: 'Hollow Hound', ar: 'hollow', el: 'shade', ty: 'mon', lv: 4, atk: 1700, def: 1000 },
  gloom_stalker:{ n: 'Hollow Stalker', ar: 'hollow', el: 'shade', ty: 'mon', lv: 4, atk: 1800, def: 700 },
  dread_wall:   { n: 'Hollow Bulwark', ar: 'hollow', el: 'shade', ty: 'mon', lv: 4, atk: 300, def: 2100 },
  veil_wraith:  { n: 'Hollow Wraith', ar: 'hollow', el: 'shade', ty: 'mon', lv: 5, atk: 2200, def: 1200 },
  monarch:      { n: 'Hollow Monarch', ar: 'hollow', el: 'shade', ty: 'mon', lv: 8, atk: 2900, def: 2400, on: { k: 'best' } },
  // ---- Tidebound (tide) ----
  brook_sprite: { n: 'Tidebound Sprite', ar: 'tidebound', el: 'tide', ty: 'mon', lv: 2, atk: 400, def: 1400 },
  reef_guard:   { n: 'Tidebound Reefwarden', ar: 'tidebound', el: 'tide', ty: 'mon', lv: 4, atk: 800, def: 2000 },
  tidecaller:   { n: 'Tidebound Caller', ar: 'tidebound', el: 'tide', ty: 'mon', lv: 4, atk: 1400, def: 1200, on: { k: 'draw', n: 1 } },
  mist_serpent: { n: 'Tidebound Serpent', ar: 'tidebound', el: 'tide', ty: 'mon', lv: 4, atk: 1800, def: 900 },
  leviathan:    { n: 'Tidebound Leviathan', ar: 'tidebound', el: 'tide', ty: 'mon', lv: 6, atk: 2300, def: 2000, kw: ['pierce'] },

  // ---- Spells ----
  unity:        { n: 'Unity Fusion', el: 'spell', ty: 'spell', fx: { k: 'fuse' } },
  vcall:        { n: 'Vanguard Call', el: 'spell', ty: 'spell', fx: { k: 'tutor', ar: 'vanguard' } },
  b_call:       { n: 'Bastion Foundry', el: 'spell', ty: 'spell', fx: { k: 'tutor', ar: 'bastion' } },
  sw_call:      { n: 'Stormwing Updraft', el: 'spell', ty: 'spell', fx: { k: 'tutor', ar: 'stormwing' } },
  t_call:       { n: 'Tidebound Summoning', el: 'spell', ty: 'spell', fx: { k: 'tutor', ar: 'tidebound' } },
  h_call:       { n: 'Hollow Rite', el: 'spell', ty: 'spell', fx: { k: 'tutor', ar: 'hollow' } },
  flare:        { n: 'Flare Burst', el: 'spell', ty: 'spell', fx: { k: 'dmg', n: 600 } },
  zap:          { n: 'Zap', el: 'spell', ty: 'spell', fx: { k: 'dmg', n: 500 } },
  resolve:      { n: 'Vanguard Resolve', el: 'spell', ty: 'spell', fx: { k: 'atkUp', n: 700, t: 'own' } },
  rising_tide:  { n: 'Rising Tide', el: 'spell', ty: 'spell', fx: { k: 'heal', n: 1000 } },
  gale_step:    { n: 'Gale Step', el: 'spell', ty: 'spell', fx: { k: 'draw', n: 2 } },
  soul_siphon:  { n: 'Soul Siphon', el: 'spell', ty: 'spell', fx: { k: 'siphon', n: 800 } },
  frost_bind:   { n: 'Frost Bind', el: 'spell', ty: 'spell', fx: { k: 'atkDown', n: 800, t: 'opp' } },
  night_terror: { n: 'Night Terror', el: 'spell', ty: 'spell', fx: { k: 'destroy', t: 'opp' } },
  undertow:     { n: 'Undertow', el: 'spell', ty: 'spell', fx: { k: 'destroy', t: 'opp', max: 1600 } },
  rockslide:    { n: 'Rockslide', el: 'spell', ty: 'spell', fx: { k: 'destroy', t: 'oppDef' } },
  // ---- Traps ----
  halt:         { n: 'Halting Barrier', el: 'trap', ty: 'trap', fx: { k: 'halt', ev: 'attack' } },
  snare:        { n: 'Counterstrike Snare', el: 'trap', ty: 'trap', fx: { k: 'snare', ev: 'attack' } },
  pitfall:      { n: 'Pitfall Sigil', el: 'trap', ty: 'trap', fx: { k: 'pitfall', ev: 'summon', min: 1000 } }
};

// Unity Fusion recipes: [material A, material B, fusion]. Materials can come from hand or field.
const FUSIONS = [
  ['blaze_v', 'bedrock_v', 'magma_v'],
  ['blaze_v', 'volt_v', 'plasma_v'],
  ['blaze_v', 'torrent_v', 'steam_v'],
  ['torrent_v', 'bedrock_v', 'glacier_v'],
  ['torrent_v', 'volt_v', 'squall_v'],
  ['bedrock_v', 'volt_v', 'quake_v'],
  ['blaze_v', 'gleam_v', 'solar_v'],
  ['gleam_v', 'torrent_v', 'prism_v'],
  ['zenith', 'blaze_v', 'z_inferno'],
  ['zenith', 'torrent_v', 'z_tide'],
  ['zenith', 'bedrock_v', 'z_terra'],
  ['zenith', 'volt_v', 'z_storm'],
  ['zenith', 'gleam_v', 'z_dawn']
];
// Which archetype a card belongs to (null for unaligned cards and generic Spells/Traps).
const arOf = id => { const c = CARDS[id]; return c.v ? 'vanguard' : c.ar || (c.fx && c.fx.k === 'tutor' ? c.fx.ar : null); };
const inAr = (id, ar) => { const c = CARDS[id]; return (c.ty === 'mon') && arOf(id) === ar; };

const recipeOf = id => FUSIONS.find(r => r[2] === id);
const shortName = id => CARDS[id].n.split(',')[0];

const tributesFor = lv => lv >= 7 ? 2 : lv >= 5 ? 1 : 0;

function fxText(fx) {
  switch (fx.k) {
    case 'dmg': return `inflict ${fx.n} damage to your opponent.`;
    case 'heal': return `gain ${fx.n} Life Points.`;
    case 'draw': return `draw ${fx.n} card${fx.n > 1 ? 's' : ''}.`;
    case 'siphon': return `inflict ${fx.n} damage to your opponent and gain ${fx.n} Life Points.`;
    case 'tutor': return `add 1 "${AR[fx.ar].n}" monster from your deck to your hand.`;
    case 'fuse': return 'Fusion Summon 1 Fusion Vanguard from your Extra Deck, using monsters from your hand or field as material.';
    case 'atkUp': return `target 1 face-up monster you control; it gains ${fx.n} ATK.`;
    case 'atkDown': return `target 1 face-up monster your opponent controls; it loses ${fx.n} ATK.`;
    case 'destroy': return fx.t === 'oppDef' ? 'destroy 1 Defense Position monster your opponent controls.'
      : `destroy 1 monster your opponent controls${fx.max ? ` with ${fx.max} or less ATK` : ''}.`;
    case 'best': return 'destroy the monster your opponent controls with the highest ATK.';
    case 'destroyWeak': return `destroy all monsters your opponent controls with ${fx.max} or less ATK.`;
    case 'destroyST': return 'destroy all Set Spell and Trap cards your opponent controls.';
    case 'halt': return 'When an opponent\'s monster declares an attack: negate the attack and end the Battle Phase.';
    case 'snare': return 'When an opponent\'s monster declares an attack: destroy the attacking monster.';
    case 'pitfall': return `When your opponent summons a monster with ${fx.min} or more ATK: destroy it.`;
  }
  return '';
}
const cap = s => s[0].toUpperCase() + s.slice(1);

function cardText(id) {
  const c = CARDS[id], out = [];
  if (c.ty === 'fus') { const r = recipeOf(id); out.push(`${shortName(r[0])} + ${CARDS[r[1]].n}.`); }
  if (c.ty === 'mon' && tributesFor(c.lv)) out.push(`Needs ${tributesFor(c.lv)} tribute${tributesFor(c.lv) > 1 ? 's' : ''} to Normal Summon.`);
  if (c.on) out.push('When summoned face-up: ' + fxText(c.on));
  if (c.flip) out.push('Flip: ' + fxText(c.flip));
  if ((c.kw || []).includes('pierce')) out.push('Inflicts piercing damage when attacking a Defense Position monster.');
  if (c.fx) out.push(cap(fxText(c.fx)));
  if (!out.length) out.push(FLAVOR[id] || 'A loyal monster with no effect.');
  return out.join(' ');
}

// Flavor text for monsters with no effect.
const FLAVOR = {
  blaze_v: 'The first Vanguard to answer the Awakening. Where he runs, the ground stays warm for hours.',
  torrent_v: 'She fights like a flood: no single blow, just a pressure that never stops.',
  bedrock_v: 'His shield was cut from the island\'s foundation stone. It has never cracked.',
  kiln_golem: 'Built in the academy forge to test first-years. It still grumbles about the job.',
  pebble_golem: 'Every Bastion begins as a single pebble that refused to be moved.',
  quarry_boar: 'It digs the quarries the Bastion masons work. Nobody asks it to stop.',
  sentinel: 'The runes on its shield name every gate it has held.',
  lancer: 'A Stormwing knight who rides the leading edge of every thunderhead.',
  thunderhawk: 'Its wingbeat is the half-second between the flash and the thunder.',
  sky_kirin: 'Seen over the island once a decade, always before a great duel.',
  hollow_shade: 'Acolytes of the Hollow carry one candle each. Its light shows only what they want you to see.',
  shadow_hound: 'It tracks by the mark on your soul, not by scent.',
  gloom_stalker: 'It waits in doorways for whoever leaves last.',
  dread_wall: 'The Hollow\'s oath-keeper. Its shield swallows light and every blow aimed at it.',
  veil_wraith: 'It haunts the old observatory, watching the stars the Hollow fear.',
  brook_sprite: 'Tidebound spirits start in small streams and dream of the open sea.',
  reef_guard: 'It carries a living reef on its back and defends it with both claws.',
  mist_serpent: 'Sailors who see its glow in the fog turn back for harbour.'
};

const rep = (id, n) => Array(n).fill(id);

const DECKS = {
  player: [...rep('blaze_v', 3), ...rep('torrent_v', 3), ...rep('bedrock_v', 3), ...rep('volt_v', 3), 'zenith', ...rep('kiln_golem', 2),
    ...rep('unity', 3), ...rep('vcall', 2), ...rep('flare', 2), ...rep('resolve', 2), 'rising_tide', 'gale_step',
    ...rep('halt', 2), ...rep('snare', 2)],
  hesketh: [...rep('pebble_golem', 3), ...rep('quarry_boar', 3), ...rep('sentinel', 3), ...rep('mud_shaman', 3), ...rep('titan', 2),
    ...rep('brook_sprite', 2), ...rep('reef_guard', 2), ...rep('rockslide', 3), ...rep('rising_tide', 2), ...rep('b_call', 2),
    ...rep('halt', 3), ...rep('pitfall', 2)],
  corin: [...rep('static_wisp', 3), ...rep('lancer', 3), ...rep('thunderhawk', 3), ...rep('sky_kirin', 2), ...rep('djinn', 2),
    ...rep('zap', 3), ...rep('gale_step', 2), ...rep('resolve', 2), 'night_terror', ...rep('sw_call', 2),
    ...rep('snare', 3), ...rep('halt', 2), ...rep('pitfall', 2)],
  prefect: [...rep('grave_moth', 3), ...rep('hollow_shade', 3), ...rep('shadow_hound', 3), ...rep('gloom_stalker', 3), ...rep('dread_wall', 3),
    ...rep('veil_wraith', 2), ...rep('soul_siphon', 3), ...rep('h_call', 2), 'night_terror',
    ...rep('pitfall', 3), ...rep('snare', 2), ...rep('halt', 2)],
  mira: [...rep('brook_sprite', 3), ...rep('reef_guard', 3), ...rep('tidecaller', 3), ...rep('mist_serpent', 3), ...rep('leviathan', 2),
    ...rep('frost_bind', 3), ...rep('undertow', 2), ...rep('rising_tide', 2), ...rep('t_call', 2),
    ...rep('halt', 3), ...rep('pitfall', 2), ...rep('snare', 2)],
  morrow: [...rep('grave_moth', 2), ...rep('hollow_shade', 2), ...rep('shadow_hound', 3), ...rep('gloom_stalker', 3), ...rep('dread_wall', 3),
    ...rep('veil_wraith', 3), ...rep('monarch', 2), ...rep('soul_siphon', 3), ...rep('night_terror', 2), ...rep('h_call', 2),
    ...rep('snare', 2), ...rep('pitfall', 2), 'halt']
};

// look: skin, hair (colour), hs (hair style), uni (uniform), plus optional glasses, mask, beard, scarf
const CHARS = {
  you:     { n: '{name}', el: 'ember', look: { skin: '#f0c7a0', hair: '#3b2216', hs: 'spiky', uni: '#8a2a1e', scarf: 1 } },
  pip:     { n: 'Pip Arden', el: 'tide', look: { skin: '#c68b5e', hair: '#f2b632', hs: 'bun', uni: '#8a2a1e', glasses: 1 } },
  hesketh: { n: 'Proctor Hesketh', el: 'stone', look: { skin: '#e2b590', hair: '#a7a29a', hs: 'short', uni: '#4d3620', beard: 1 } },
  corin:   { n: 'Corin Hale', el: 'storm', look: { skin: '#f4d8bc', hair: '#f1e3a6', hs: 'swept', uni: '#c9a420' } },
  mira:    { n: 'Mira Solenne', el: 'tide', look: { skin: '#8d5a3b', hair: '#16203a', hs: 'long', uni: '#1d5f8a' } },
  prefect: { n: 'The Masked Prefect', el: 'shade', look: { skin: '#d8c0ae', hair: '#120a18', hs: 'hood', uni: '#1e0c2e', mask: 1 } },
  morrow:  { n: 'Professor Morrow', el: 'shade', look: { skin: '#e4c0a4', hair: '#24222c', hs: 'long', uni: '#3a1450', glasses: 1 } },
  vale:    { n: 'Headmistress Vale', el: 'light', look: { skin: '#b97d55', hair: '#ecebe6', hs: 'bun', uni: '#6e5a1c' } }
};

const DORM_UNI = { Ashwood: '#8a2a1e', Silverbrook: '#5b7690' };

// skill: 0..1, how carefully the opponent plays.
const OPP = {
  hesketh: { char: 'hesketh', deck: 'hesketh', lp: 3000, skill: 0.35 },
  corin:   { char: 'corin', deck: 'corin', lp: 4000, skill: 0.75 },
  prefect: { char: 'prefect', deck: 'prefect', lp: 4000, skill: 0.75 },
  mira:    { char: 'mira', deck: 'mira', lp: 4000, skill: 0.85 },
  morrow:  { char: 'morrow', deck: 'morrow', lp: 5000, skill: 1 }
};
