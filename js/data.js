// Magic Awakened — cards, decks, characters and opponents.

const EL = {
  ember: { c: '#f0612e', d: '#6e1a0b', n: 'Ember' },
  tide:  { c: '#3a9be0', d: '#0c3158', n: 'Tide' },
  stone: { c: '#b88a55', d: '#45301a', n: 'Stone' },
  storm: { c: '#ecd03a', d: '#544308', n: 'Storm' },
  shade: { c: '#9a5be0', d: '#26103f', n: 'Shade' },
  light: { c: '#f4dc98', d: '#6e5618', n: 'Light' }
};

// ty: fam (familiar) | spell.  c: cost.  p/h: power/health.
// fx: { k: dmg|heal|draw|buff|destroy|siphon, n, t: foe|fam|face|aoe|ally|self }
// On a familiar, fx is a Burst: it fires when the familiar is summoned.
const CARDS = {
  // Vanguards: the player's hero archetype. tag 'v' marks a Vanguard.
  blaze_v:      { n: 'Blaze Vanguard', el: 'ember', ty: 'fam', c: 2, p: 3, h: 2, v: 1 },
  torrent_v:    { n: 'Torrent Vanguard', el: 'tide', ty: 'fam', c: 2, p: 2, h: 3, v: 1, kw: ['drain'] },
  bedrock_v:    { n: 'Bedrock Vanguard', el: 'stone', ty: 'fam', c: 2, p: 1, h: 4, v: 1, kw: ['ward'] },
  volt_v:       { n: 'Volt Vanguard', el: 'storm', ty: 'fam', c: 2, p: 2, h: 1, v: 1, kw: ['swift'], fx: { k: 'dmg', n: 1, t: 'face' } },
  gleam_v:      { n: 'Gleam Vanguard', el: 'light', ty: 'fam', c: 2, p: 1, h: 3, v: 1, fx: { k: 'heal', n: 2, t: 'self' } },
  zenith:       { n: 'Zenith, the Awakened Vanguard', el: 'light', ty: 'fam', c: 5, p: 5, h: 5, v: 1, ace: 1, fx: { k: 'draw', n: 1, t: 'self' } },
  unity:        { n: 'Unity Fusion', el: 'light', ty: 'spell', c: 2, fx: { k: 'fuse' } },
  vcall:        { n: 'Vanguard Call', el: 'light', ty: 'spell', c: 1, fx: { k: 'tutor' } },
  resolve:      { n: 'Vanguard Resolve', el: 'light', ty: 'spell', c: 1, fx: { k: 'buff', p: 2, h: 2, t: 'ally' } },
  // Fusion Vanguards: never in a deck; made by Unity Fusion from two Vanguards on your field.
  magma_v:      { n: 'Magma Vanguard', el: 'ember', ty: 'fus', c: 4, p: 5, h: 6, v: 1, kw: ['ward'], fx: { k: 'dmg', n: 2, t: 'aoe' } },
  plasma_v:     { n: 'Plasma Vanguard', el: 'storm', ty: 'fus', c: 4, p: 5, h: 3, v: 1, kw: ['swift'], fx: { k: 'dmg', n: 2, t: 'face' } },
  steam_v:      { n: 'Steam Vanguard', el: 'tide', ty: 'fus', c: 4, p: 4, h: 5, v: 1, kw: ['drain'], fx: { k: 'draw', n: 1, t: 'self' } },
  glacier_v:    { n: 'Glacier Vanguard', el: 'tide', ty: 'fus', c: 4, p: 3, h: 8, v: 1, kw: ['ward'], fx: { k: 'heal', n: 3, t: 'self' } },
  squall_v:     { n: 'Squall Vanguard', el: 'storm', ty: 'fus', c: 4, p: 4, h: 4, v: 1, kw: ['swift', 'drain'] },
  quake_v:      { n: 'Thunderquake Vanguard', el: 'stone', ty: 'fus', c: 4, p: 4, h: 6, v: 1, fx: { k: 'dmg', n: 2, t: 'aoe' } },
  solar_v:      { n: 'Solar Vanguard', el: 'light', ty: 'fus', c: 4, p: 5, h: 5, v: 1, fx: { k: 'dmg', n: 3, t: 'face' } },
  prism_v:      { n: 'Prism Vanguard', el: 'light', ty: 'fus', c: 4, p: 3, h: 6, v: 1, kw: ['ward', 'drain'] },
  z_inferno:    { n: 'Zenith Inferno', el: 'ember', ty: 'fus', c: 7, p: 8, h: 7, v: 1, kw: ['swift'], fx: { k: 'dmg', n: 3, t: 'aoe' } },
  z_tide:       { n: 'Zenith Tidebreaker', el: 'tide', ty: 'fus', c: 7, p: 7, h: 8, v: 1, kw: ['drain'], fx: { k: 'draw', n: 2, t: 'self' } },
  z_terra:      { n: 'Zenith Bastion', el: 'stone', ty: 'fus', c: 7, p: 6, h: 10, v: 1, kw: ['ward'], fx: { k: 'heal', n: 5, t: 'self' } },
  z_storm:      { n: 'Zenith Stormcrest', el: 'storm', ty: 'fus', c: 7, p: 7, h: 6, v: 1, kw: ['swift'], fx: { k: 'dmg', n: 4, t: 'face' } },
  z_dawn:       { n: 'Zenith Radiance', el: 'light', ty: 'fus', c: 7, p: 7, h: 7, v: 1, kw: ['ward'], fx: { k: 'destroy', t: 'fam' } },
  // Ember
  cinder_imp:   { n: 'Cinder Imp', el: 'ember', ty: 'fam', c: 1, p: 1, h: 2 },
  ember_fox:    { n: 'Ember Fox', el: 'ember', ty: 'fam', c: 1, p: 2, h: 1, kw: ['swift'] },
  flarewing:    { n: 'Flarewing', el: 'ember', ty: 'fam', c: 3, p: 3, h: 2, kw: ['swift'] },
  kiln_golem:   { n: 'Kiln Golem', el: 'ember', ty: 'fam', c: 3, p: 2, h: 5, kw: ['ward'] },
  ember_drake:  { n: 'Ember Drake', el: 'ember', ty: 'fam', c: 5, p: 5, h: 5, fx: { k: 'dmg', n: 2, t: 'face' } },
  phoenix:      { n: 'Phoenix Ascendant', el: 'ember', ty: 'fam', c: 7, p: 6, h: 6, kw: ['swift'], fx: { k: 'dmg', n: 2, t: 'aoe' } },
  spark:        { n: 'Spark', el: 'ember', ty: 'spell', c: 1, fx: { k: 'dmg', n: 2, t: 'foe' } },
  fireball:     { n: 'Fireball', el: 'ember', ty: 'spell', c: 4, fx: { k: 'dmg', n: 5, t: 'foe' } },
  kindle:       { n: 'Kindle', el: 'ember', ty: 'spell', c: 1, fx: { k: 'buff', p: 2, h: 1, t: 'ally' } },
  wildfire:     { n: 'Wildfire', el: 'ember', ty: 'spell', c: 4, fx: { k: 'dmg', n: 2, t: 'aoe' } },
  // Tide
  brook_sprite: { n: 'Brook Sprite', el: 'tide', ty: 'fam', c: 1, p: 1, h: 3 },
  reef_guard:   { n: 'Reef Guardian', el: 'tide', ty: 'fam', c: 2, p: 1, h: 5, kw: ['ward'] },
  tidecaller:   { n: 'Tidecaller', el: 'tide', ty: 'fam', c: 3, p: 2, h: 3, fx: { k: 'draw', n: 1, t: 'self' } },
  mist_serpent: { n: 'Mist Serpent', el: 'tide', ty: 'fam', c: 4, p: 4, h: 3, kw: ['drain'] },
  leviathan:    { n: 'Leviathan Calf', el: 'tide', ty: 'fam', c: 6, p: 5, h: 7, kw: ['ward'] },
  frost_bind:   { n: 'Frost Bind', el: 'tide', ty: 'spell', c: 1, fx: { k: 'dmg', n: 3, t: 'fam' } },
  undertow:     { n: 'Undertow', el: 'tide', ty: 'spell', c: 2, fx: { k: 'destroy', max: 3, t: 'fam' } },
  rising_tide:  { n: 'Rising Tide', el: 'tide', ty: 'spell', c: 3, fx: { k: 'heal', n: 5, t: 'self' } },
  // Stone
  pebble_golem: { n: 'Pebble Golem', el: 'stone', ty: 'fam', c: 1, p: 1, h: 3, kw: ['ward'] },
  quarry_boar:  { n: 'Quarry Boar', el: 'stone', ty: 'fam', c: 2, p: 3, h: 2 },
  sentinel:     { n: 'Granite Sentinel', el: 'stone', ty: 'fam', c: 2, p: 2, h: 4, kw: ['ward'] },
  mud_shaman:   { n: 'Mud Shaman', el: 'stone', ty: 'fam', c: 3, p: 2, h: 3, fx: { k: 'heal', n: 3, t: 'self' } },
  titan:        { n: 'Bastion Titan', el: 'stone', ty: 'fam', c: 5, p: 3, h: 8, kw: ['ward'] },
  rockslide:    { n: 'Rockslide', el: 'stone', ty: 'spell', c: 2, fx: { k: 'dmg', n: 3, t: 'foe' } },
  avalanche:    { n: 'Avalanche', el: 'stone', ty: 'spell', c: 5, fx: { k: 'dmg', n: 3, t: 'aoe' } },
  // Storm
  static_wisp:  { n: 'Static Wisp', el: 'storm', ty: 'fam', c: 1, p: 1, h: 1, kw: ['swift'], fx: { k: 'dmg', n: 1, t: 'face' } },
  lancer:       { n: 'Storm Lancer', el: 'storm', ty: 'fam', c: 2, p: 3, h: 1, kw: ['swift'] },
  thunderhawk:  { n: 'Thunderhawk', el: 'storm', ty: 'fam', c: 3, p: 3, h: 3, kw: ['swift'] },
  sky_kirin:    { n: 'Sky Kirin', el: 'storm', ty: 'fam', c: 4, p: 4, h: 4, kw: ['swift'] },
  djinn:        { n: 'Tempest Djinn', el: 'storm', ty: 'fam', c: 6, p: 6, h: 5, kw: ['swift'], fx: { k: 'dmg', n: 2, t: 'face' } },
  zap:          { n: 'Zap', el: 'storm', ty: 'spell', c: 1, fx: { k: 'dmg', n: 2, t: 'foe' } },
  chain_light:  { n: 'Chain Lightning', el: 'storm', ty: 'spell', c: 3, fx: { k: 'dmg', n: 2, t: 'aoe' } },
  gale_step:    { n: 'Gale Step', el: 'storm', ty: 'spell', c: 2, fx: { k: 'draw', n: 2, t: 'self' } },
  // Shade
  grave_moth:   { n: 'Grave Moth', el: 'shade', ty: 'fam', c: 1, p: 1, h: 2, fx: { k: 'draw', n: 1, t: 'self' } },
  hollow_shade: { n: 'Hollow Shade', el: 'shade', ty: 'fam', c: 1, p: 2, h: 1, kw: ['drain'] },
  shadow_hound: { n: 'Shadow Hound', el: 'shade', ty: 'fam', c: 2, p: 2, h: 3, kw: ['drain'] },
  gloom_stalker:{ n: 'Gloom Stalker', el: 'shade', ty: 'fam', c: 3, p: 3, h: 3, kw: ['drain'] },
  dread_wall:   { n: 'Dread Bulwark', el: 'shade', ty: 'fam', c: 3, p: 1, h: 6, kw: ['ward'] },
  veil_wraith:  { n: 'Veil Wraith', el: 'shade', ty: 'fam', c: 4, p: 4, h: 4, fx: { k: 'dmg', n: 2, t: 'aoe' } },
  monarch:      { n: 'Abyssal Monarch', el: 'shade', ty: 'fam', c: 7, p: 7, h: 7, kw: ['drain'], fx: { k: 'dmg', n: 2, t: 'aoe' } },
  soul_siphon:  { n: 'Soul Siphon', el: 'shade', ty: 'spell', c: 3, fx: { k: 'siphon', n: 3, t: 'foe' } },
  night_terror: { n: 'Night Terror', el: 'shade', ty: 'spell', c: 5, fx: { k: 'destroy', t: 'fam' } },
  // Light
  acolyte:      { n: 'Dawn Acolyte', el: 'light', ty: 'fam', c: 2, p: 2, h: 3, fx: { k: 'heal', n: 2, t: 'self' } },
  radiant:      { n: 'Radiant Sigil', el: 'light', ty: 'spell', c: 2, fx: { k: 'heal', n: 4, t: 'self' } },
  seraph:       { n: 'Starlight Seraph', el: 'light', ty: 'fam', c: 6, p: 5, h: 6, kw: ['ward'], fx: { k: 'heal', n: 4, t: 'self' } }
};

// Unity Fusion recipes: two Vanguards on your field (order doesn't matter) -> fusion.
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
const recipeOf = id => FUSIONS.find(r => r[2] === id);

const KW = {
  swift: 'Swift: can attack the turn it is summoned.',
  ward: 'Ward: enemies must attack Ward familiars first.',
  drain: 'Drain: damage it deals in combat restores your Vigor.'
};

function fxText(fx) {
  const t = { foe: 'any enemy', fam: 'an enemy familiar', face: 'the enemy Awakener', aoe: 'each enemy familiar', ally: 'a friendly familiar' }[fx.t];
  switch (fx.k) {
    case 'dmg': return `Deal ${fx.n} damage to ${t}.`;
    case 'heal': return `Restore ${fx.n} Vigor.`;
    case 'draw': return `Draw ${fx.n} card${fx.n > 1 ? 's' : ''}.`;
    case 'buff': return `Give a friendly familiar +${fx.p} power and +${fx.h} health.`;
    case 'destroy': return fx.max ? `Destroy an enemy familiar that costs ${fx.max} or less.` : 'Destroy an enemy familiar.';
    case 'fuse': return 'Fuse two Vanguards on your field into a Fusion Vanguard. It keeps none of their damage.';
    case 'tutor': return 'Add a random Vanguard from your deck to your hand.';
    case 'siphon': return `Deal ${fx.n} damage to ${t} and restore ${fx.n} Vigor.`;
  }
  return '';
}

function cardText(id) {
  const c = CARDS[id];
  const kws = (c.kw || []).map(k => k[0].toUpperCase() + k.slice(1)).join('. ');
  const fx = c.fx ? (c.ty === 'fam' ? 'Burst: ' : '') + fxText(c.fx) : '';
  const r = c.ty === 'fus' ? recipeOf(id) : null;
  const mat = r ? CARDS[r[0]].n.split(',')[0] + ' + ' + CARDS[r[1]].n + '. ' : '';
  return mat + [kws ? kws + '.' : '', fx].filter(Boolean).join(' ');
}

const rep = (id, n) => Array(n).fill(id);

const DECKS = {
  player: [...rep('blaze_v', 3), ...rep('torrent_v', 2), ...rep('bedrock_v', 2), ...rep('volt_v', 2), 'zenith',
    ...rep('unity', 3), ...rep('vcall', 2), 'resolve', ...rep('spark', 2), 'fireball', 'kiln_golem'],
  hesketh: [...rep('pebble_golem', 3), ...rep('quarry_boar', 3), ...rep('sentinel', 1), ...rep('mud_shaman', 2), ...rep('cinder_imp', 2),
    ...rep('rockslide', 2), ...rep('titan', 2), 'avalanche', ...rep('brook_sprite', 2), ...rep('reef_guard', 2)],
  corin: [...rep('static_wisp', 3), ...rep('lancer', 3), ...rep('thunderhawk', 3), ...rep('gale_step', 2),
    ...rep('chain_light', 2), ...rep('zap', 3), ...rep('djinn', 2), ...rep('sky_kirin', 2)],
  prefect: [...rep('hollow_shade', 3), ...rep('gloom_stalker', 3), ...rep('soul_siphon', 2), ...rep('veil_wraith', 2),
    ...rep('shadow_hound', 3), 'night_terror', ...rep('grave_moth', 3), ...rep('dread_wall', 3)],
  mira: [...rep('brook_sprite', 2), ...rep('reef_guard', 3), ...rep('tidecaller', 3), ...rep('mist_serpent', 3),
    ...rep('frost_bind', 3), ...rep('undertow', 2), ...rep('rising_tide', 2), ...rep('leviathan', 2)],
  morrow: [...rep('hollow_shade', 2), ...rep('gloom_stalker', 3), ...rep('shadow_hound', 2), ...rep('veil_wraith', 2),
    ...rep('dread_wall', 2), ...rep('soul_siphon', 3), ...rep('night_terror', 2), ...rep('monarch', 2), ...rep('grave_moth', 2)]
};

// look: skin, hair (colour), hs (hair style), uni (uniform), plus optional glasses, mask, beard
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

const OPP = {
  hesketh: { char: 'hesketh', deck: 'hesketh', hp: 14, aggro: 0, skill: 0.35 },
  corin:   { char: 'corin', deck: 'corin', hp: 18, aggro: 1, skill: 0.7 },
  prefect: { char: 'prefect', deck: 'prefect', hp: 18, aggro: 0.5, skill: 0.7 },
  mira:    { char: 'mira', deck: 'mira', hp: 20, aggro: 0.3, skill: 0.85 },
  morrow:  { char: 'morrow', deck: 'morrow', hp: 26, aggro: 0.6, skill: 1 }
};
