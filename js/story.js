// Magic Awakened — the story. Each scene: bg, chapter?, lines [[who, text, cond?]],
// then one of: choices [{t, go, set?, gain?}], duel {opp, win, lose} (or a function of flags), next, ending.
// set / gain / drop run once when the scene is first entered.

const has = k => f => !!f[k];
const not = k => f => !f[k];

const SCENES = {
  intro: {
    chapter: 'Chapter 1 · The late transfer', bg: 'gate',
    lines: [
      ['nar', 'The ferry drops you at the foot of Aether Academy, the island school where every rank, every dorm and every reputation is decided by one thing: the duel.'],
      ['nar', 'The bell tower strikes seven. The entrance duels started an hour ago.'],
      ['nar', 'In your bag: a battered deck of Vanguard heroes your grandmother left you. Its ace, Zenith, still hums when you touch it, and an admission letter with the ink still wet.'],
      ['pip', 'Hey! You missed the ferry before this one too? I\'m Pip. Pip Arden. Tide deck, mostly. Mostly puddles, honestly.'],
      ['you', '{name}. I came for the entrance duel. Is it too late?'],
      ['pip', 'Proctor Hesketh is still in the arena. Win your entrance duel and you get a real dorm. Lose, and... well. There\'s Ashwood.']
    ],
    choices: [
      { t: 'Run to the arena', go: 'exam' },
      { t: 'Ask Pip about Ashwood', go: 'ashwood_talk' }
    ]
  },
  ashwood_talk: {
    bg: 'gate',
    lines: [
      ['pip', 'Ashwood Hall. Leaky roof, cliffside, the dorm for duelists the Academy doesn\'t know what to do with. I lost my entrance duel this morning, so that\'s home now.'],
      ['pip', 'The stew is... survivable.'],
      ['you', 'Then let\'s make sure I only see it as a visitor.']
    ],
    next: 'exam'
  },
  exam: {
    bg: 'arena',
    lines: [
      ['hesketh', 'A latecomer. The Academy has no patience for those who keep it waiting. But the cards do not care about clocks.'],
      ['hesketh', 'My Stone deck is slow and stubborn, like a good wall. Break through it, and you earn your place.']
    ],
    duel: { opp: 'hesketh', win: 'exam_win', lose: 'exam_lose' }
  },
  exam_win: {
    bg: 'arena', set: { dorm: 'Silverbrook' }, gain: ['bedrock_v', 'vcall'],
    lines: [
      ['hesketh', 'Hm. Raw, but real. Silverbrook House will take you.'],
      ['pip', 'Silverbrook! Okay, you are officially the coolest person I ever met on a ferry dock. Come visit us Ashwood kids sometime?'],
      ['you', 'Count on it.']
    ],
    next: 'ch2'
  },
  exam_lose: {
    bg: 'arena', set: { dorm: 'Ashwood' },
    lines: [
      ['hesketh', 'You have fire, but no discipline. Ashwood Hall. Learn there.'],
      ['pip', 'Roommates! Don\'t worry. Ashwood duelists have a habit of surprising people.']
    ],
    next: 'ch2'
  },

  ch2: {
    chapter: 'Chapter 2 · Lightning in the dining hall', bg: 'hall',
    lines: [
      ['nar', 'Three weeks in. You\'ve learned the bell schedule, the shortcut past the card archive, and that the Gilded Spire duelists eat at the high table.'],
      ['nar', 'Ranked duels are posted on the board every morning. Your name is at the bottom. Corin Hale\'s is at the top.'],
      ['corin', 'So you\'re the late transfer. An Ashwood stray with an heirloom hero deck. Adorable.', f => f.dorm === 'Ashwood'],
      ['corin', 'So you\'re the late transfer. Silverbrook let you in on one lucky entrance duel. Everyone\'s talking about it. I\'m not impressed.', f => f.dorm === 'Silverbrook'],
      ['corin', 'That Zenith card of yours is one of a kind, and it\'s wasted on a transfer. Duel me. Winner takes a card from the loser.']
    ],
    choices: [
      { t: 'Accept the duel', go: 'corin_duel' },
      { t: 'Refuse', go: 'corin_refuse' }
    ]
  },
  corin_refuse: {
    bg: 'hall',
    lines: [
      ['pip', '{name}, just walk away. He\'s ranked first in the whole year.'],
      ['corin', 'Walk away and I\'ll tell the entire Spire the transfer is a coward. You made your choice when you sat at my table.']
    ],
    next: 'corin_duel'
  },
  corin_duel: {
    bg: 'hall',
    lines: [['corin', 'Storm strikes first. Try to keep up.']],
    duel: { opp: 'corin', win: 'corin_win', lose: 'corin_lose' }
  },
  corin_win: {
    bg: 'hall', set: { corinRespect: 1 },
    lines: [
      ['nar', 'The dining hall is silent. Someone at the Silverbrook table drops a spoon.'],
      ['corin', '...Fine. A deal is a deal. Pick a card.']
    ],
    choices: [
      { t: 'Take his Stormwing Kirin', go: 'corin_win2', gain: ['sky_kirin'] },
      { t: 'Take his Gale Step', go: 'corin_win2', gain: ['gale_step'] }
    ]
  },
  corin_win2: {
    bg: 'hall',
    lines: [
      ['corin', 'Don\'t get comfortable. Next time I won\'t hold back.'],
      ['pip', 'He absolutely was not holding back.']
    ],
    next: 'ch3'
  },
  corin_lose: {
    bg: 'hall', set: { lostAce: 1 }, drop: ['zenith'],
    lines: [
      ['corin', 'Zenith is mine. Maybe now it\'ll see a real duel.'],
      ['nar', 'Zenith was your grandmother\'s ace. Without it, no Zenith fusions. Its absence is louder than the dining hall.'],
      ['pip', 'Hey. We\'ll get it back. Somehow.']
    ],
    next: 'ch3'
  },

  ch3: {
    chapter: 'Chapter 3 · The old observatory', bg: 'night',
    lines: [
      ['nar', 'Rumours move fast at Aether. Two first-years didn\'t come back from the old observatory. The staff say they "transferred out."'],
      ['nar', 'Both of them had just won their first ranked duels.'],
      ['pip', 'I\'m going to check it out tonight. Someone has to. You in?']
    ],
    choices: [
      { t: 'Go with Pip', go: 'obs' },
      { t: 'Warn Professor Morrow first', go: 'morrow_warn' }
    ]
  },
  morrow_warn: {
    bg: 'night', set: { sawRing: 1 },
    lines: [
      ['morrow', 'The observatory? A crumbling ruin. Go to bed, {name}. Curiosity is a fine trait in a duelist. Within reason.'],
      ['nar', 'His smile doesn\'t reach his eyes. On his finger, half hidden by his sleeve, is a ring carved with a hollow circle.'],
      ['you', '...Right. Bed.'],
      ['nar', 'You do not go to bed.']
    ],
    next: 'obs'
  },
  obs: {
    bg: 'obs',
    lines: [
      ['nar', 'The observatory dome is cracked open to the stars. Chalk circles glow faintly on the floor, shaped like a duel field.'],
      ['nar', 'Pip went ahead without you. Their scarf lies at the door.', has('sawRing')],
      ['pip', 'Stay close. Do you hear that humming?', not('sawRing')],
      ['prefect', 'Duelists out after curfew. How fortunate. The Circle needs more spark.'],
      ['prefect', 'Your friend\'s duel energy will feed the Crown nicely. Unless you\'d like to wager yours instead?']
    ],
    duel: { opp: 'prefect', win: 'obs_win', lose: 'obs_lose' }
  },
  obs_win: {
    bg: 'obs', set: { foundPin: 1 }, gain: ['gleam_v', 'gleam_v', 'unity'],
    lines: [
      ['nar', 'The mask cracks. The Prefect dissolves into smoke, leaving only a pin shaped like a hollow circle.'],
      ['pip', 'You... you came for me.'],
      ['nar', 'In the centre of the chalk field lies a sealed card, warm as a heartbeat: another Unity Fusion.'],
      ['pip', 'And take these. Two Gleam Vanguards I won at the card fair. They fuse with your Blaze and Torrent heroes, and with Zenith.']
    ],
    next: 'ch4'
  },
  obs_lose: {
    bg: 'obs', set: { pipTaken: 1, foundPin: 1 },
    lines: [
      ['nar', 'Shadows coil around Pip. When the smoke clears, the observatory is empty except for you and a pin shaped like a hollow circle.'],
      ['you', 'PIP!'],
      ['nar', 'The next morning Pip\'s bed in Ashwood is neatly made, as if no one ever slept there. The staff say Pip "transferred out."']
    ],
    next: 'ch4'
  },

  ch4: {
    chapter: 'Chapter 4 · The Spire Cup', bg: 'arena',
    lines: [
      ['nar', 'The Spire Cup, the Academy\'s great dueling tournament, fills the arena with banners and noise. You fight your way through the early rounds to the final.'],
      ['corin', 'Hales don\'t give gifts. This Volt Vanguard was my father\'s; heroes never suited me. Consider it a loan.', has('corinRespect')],
      ['corin', 'That pin you carry. The Hollow Circle. My father warned me about them. Watch your back.', has('corinRespect')],
      ['corin', 'Still sulking about Zenith? Win the Cup and maybe I\'ll think about giving it back.', has('lostAce')],
      ['nar', 'Pip\'s seat in the stands is empty. You duel for both of you today.', has('pipTaken')],
      ['pip', 'I made a banner! It says {name} and it\'s only slightly misspelled.', not('pipTaken')],
      ['mira', 'So you\'re the one everyone whispers about. I\'m Mira. Two-time Cup champion. Don\'t take it personally.']
    ],
    enter: f => f.corinRespect ? { gain: ['volt_v'] } : null,
    duel: { opp: 'mira', win: 'cup_win', lose: 'cup_lose' }
  },
  cup_win: {
    bg: 'arena', set: { champion: 1 }, gain: ['seraph'],
    enter: f => f.lostAce ? { gain: ['zenith'], set: { aceBack: 1 } } : null,
    lines: [
      ['vale', 'Champion of the Spire Cup: {name} of {dorm} Hall!'],
      ['vale', 'Ashwood has not produced a champion in thirty years. Welcome to Silverbrook, champion.', f => f.dorm === 'Ashwood'],
      ['mira', 'Good duel. Listen. Professor Morrow was at the edge of the arena the whole match. He watched you like he was measuring you for something.'],
      ['corin', 'A deal is a deal. Take Zenith back. It never answered me anyway.', has('lostAce')]
    ],
    next: 'ch5'
  },
  cup_lose: {
    bg: 'arena', gain: ['rising_tide'],
    lines: [
      ['mira', 'You\'ve got heart. Take this, Rising Tide. You\'ll need it more than I do.'],
      ['mira', 'And something is wrong. Professor Morrow watched our whole duel, and the air went cold every time you played a card.']
    ],
    next: 'ch5'
  },

  ch5: {
    chapter: 'Chapter 5 · The Hollow Crown', bg: 'sanctum',
    lines: [
      ['nar', 'That night every card in the Academy flickers at once. Beneath the old observatory, a stair you have never seen spirals down into the dark.'],
      ['morrow', 'Ah, {name}. Right on time. You have been such an excellent battery.'],
      ['morrow', 'Every duel fought on this island feeds the Hollow Crown sleeping below. Win enough, and its wearer commands every card in the world.'],
      ['morrow', 'Your friend\'s spark was delicious. I can feel it in my deck.', has('pipTaken')],
      ['nar', 'Pip floats in a cage of shadow behind him, eyes closed. (Morrow starts with 1000 extra Life Points.)', has('pipTaken')],
      ['pip', 'Not this time, Professor! {name}, take my strength! (You start with 1000 extra Life Points.)', not('pipTaken')],
      ['corin', 'The Hale family has a debt to settle with the Circle. (Morrow starts with 1000 fewer Life Points.)', has('corinRespect')],
      ['mira', 'The champion doesn\'t duel alone. (You start with an extra card.)', has('champion')],
      ['morrow', 'Enough. Let the Crown wake.']
    ],
    duel: f => ({
      opp: 'morrow', win: 'final_win', lose: 'end_bad',
      pLp: 4000 + (f.pipTaken ? 0 : 1000),
      eLp: 5000 + (f.pipTaken ? 1000 : 0) - (f.corinRespect ? 1000 : 0),
      pExtra: f.champion ? 1 : 0
    })
  },
  final_win: {
    bg: 'sanctum',
    lines: [
      ['nar', 'Your heroes break through. The last attack lands. The Hollow Crown shrieks, splits, and goes dark.'],
      ['morrow', 'Impossible. Beaten by a late transfer...'],
      ['nar', 'The shadows unravel. The cage behind Morrow opens, and Pip drops into your arms, blinking.', has('pipTaken')]
    ],
    next: f => f.pipTaken ? 'end_free' : f.champion ? 'end_true' : 'end_good'
  },
  end_true: {
    bg: 'dawn', ending: 'Awakened',
    lines: [
      ['vale', 'The Hollow Circle is broken and the Crown sealed, and it was our newest duelist who did it.'],
      ['corin', 'I suppose I\'ll have to settle for being ranked second.', has('corinRespect')],
      ['pip', 'Hey, {name}. Best ferry dock meeting ever.'],
      ['nar', 'Champion, friend, and the duelist who saved Aether Academy. Your story here is only beginning.']
    ]
  },
  end_good: {
    bg: 'dawn', ending: 'Dawn over Ashwood',
    lines: [
      ['vale', 'You lost the Cup but saved the Academy. I know which one I\'ll remember.'],
      ['pip', 'Champions get trophies. We get a sunrise. Fair trade.'],
      ['nar', 'No banner hangs with your name yet. But every duelist on the island knows it.']
    ]
  },
  end_free: {
    bg: 'dawn', ending: 'The long way home',
    lines: [
      ['pip', 'I heard you. The whole time, in the dark, I could hear you dueling.'],
      ['vale', 'Every student the Circle took is waking up in the infirmary. You brought them all back.'],
      ['nar', 'It cost more than it should have. But Ashwood\'s lights are on tonight, and every bed is full.']
    ]
  },
  end_bad: {
    bg: 'sanctum', ending: 'The Hollow Crown',
    lines: [
      ['morrow', 'Thank you, {name}. Your spark was the last piece.'],
      ['nar', 'The Crown settles onto Morrow\'s head. Across the island, every card goes dark.'],
      ['nar', 'But somewhere in the dark, your Vanguards are still warm. Maybe there is one more duel left in it.']
    ],
    retry: 'ch5'
  }
};
