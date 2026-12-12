# Magic Awakened

A story-driven card dueling game for the browser. You are a late transfer student at Aether Academy, an island school where every rank, dorm and reputation is decided by duels. Every duel you win or lose changes the story, and the five-chapter story has four different endings.

## Play

Open `index.html` in any browser. No build step and no install. Progress saves automatically in your browser.

## Duel rules

Duels use classic phase-based trading card game rules:

- 4000 Life Points each, opening hand of 5. Lose at 0 LP or when you must draw from an empty deck.
- Phases: Draw, Standby, Main Phase 1, Battle Phase, Main Phase 2, End. The first player skips their first draw and can't attack on turn 1.
- One Normal Summon or Set per turn. Level 5–6 monsters need 1 tribute and Level 7+ need 2.
- Monsters can be Set face-down in Defense Position, Flip Summoned later, and change position once per turn (not on the turn they were summoned).
- Attack vs Attack: lower ATK is destroyed and its controller takes the difference. Attack vs Defense: higher ATK destroys the defender with no damage; lower ATK means the attacker's controller takes the difference.
- Spells are activated in a Main Phase. Traps must be Set first and can be activated from the opponent's next turn when triggered (on an attack, or on a summon).
- Fusion monsters live in the Extra Deck and are Special Summoned with Unity Fusion, using materials from your hand or field.
- Hand limit of 6 at the End Phase: you choose which cards to discard.

## Your deck: the Vanguards

You duel with an elemental hero archetype:

| Hero | Element | Role |
|---|---|---|
| Blaze Vanguard | Ember | Level 4, ATK 1600 / DEF 1200 |
| Torrent Vanguard | Tide | Level 4, ATK 1400 / DEF 1600 |
| Bedrock Vanguard | Stone | Level 4, ATK 800 / DEF 2000 |
| Volt Vanguard | Storm | Level 4, ATK 1500 / DEF 1000, 400 damage when summoned |
| Gleam Vanguard | Light | Level 3, ATK 1000 / DEF 1400, gain 800 LP when summoned |
| Zenith, the Awakened Vanguard | Light | Level 7 ace, ATK 2500 / DEF 2100 (2 tributes) |

**Unity Fusion** sends two Vanguards from your hand or field to the Graveyard to Fusion Summon from your Extra Deck:

| Materials | Fusion |
|---|---|
| Blaze + Bedrock | Magma Vanguard |
| Blaze + Volt | Plasma Vanguard |
| Blaze + Torrent | Steam Vanguard |
| Torrent + Bedrock | Glacier Vanguard |
| Torrent + Volt | Squall Vanguard |
| Bedrock + Volt | Thunderquake Vanguard |
| Blaze + Gleam | Solar Vanguard |
| Gleam + Torrent | Prism Vanguard |
| Zenith + Blaze / Torrent / Bedrock / Volt / Gleam | Zenith Inferno / Tidebreaker / Mountainheart / Stormcrest / Radiance |

## The archetypes

Five card families duel on the island. Cards in an archetype share a name and a look, and each archetype has a Spell that searches one of its monsters from the deck. Open **Cards** in the top bar (or **Card library** on the title screen) to browse them all.

| Archetype | Style | Played by | Search Spell |
|---|---|---|---|
| **Vanguard** | Elemental heroes that fuse with Unity Fusion | You | Vanguard Call |
| **Bastion** | Rune-carved stone constructs with huge DEF | Proctor Hesketh | Bastion Foundry |
| **Stormwing** | Fast lightning birds and beasts that burn LP | Corin Hale | Stormwing Updraft |
| **Tidebound** | Sea creatures that draw cards and pierce defenses | Mira | Tidebound Summoning |
| **Hollow** | A shadow order of flip tricks, drain and removal | The Prefect, Morrow | Hollow Rite |

Generic Spells, Traps and a few unaligned monsters (Kiln Golem, Starlight Seraph) can go in any deck.

## Card art

Every card has painted art generated with Magnific, in `art/<card-id>.webp` (384 px squares, plus a 3:4 card back in `art/back.webp`). Card frames are built in HTML and CSS: a name bar with an attribute badge, Level stars, the art, a type line showing the archetype, a text box and ATK/DEF.

## How the story branches

- **Entrance duel**: win and you join Silverbrook; lose and you go to Ashwood Hall.
- **Corin Hale**: win and you take one of his cards and earn his respect; lose and he takes Zenith.
- **The old observatory**: win and you save Pip; lose and Pip is taken by the Hollow Circle.
- **The Spire Cup**: win and you become champion (and get Zenith back if Corin took it).
- **The final duel**: your earlier results change both duelists' starting Life Points and your opening hand, and decide which ending you get.

## Files

- `js/data.js` — cards, fusion recipes, decks, characters, opponents
- `js/story.js` — every scene and branch
- `js/game.js` — story player, phase-based duel engine, trap responses, opponent AI, rendering
- `css/style.css` — styles, including the card frames
- `art/` — card art (WebP)
