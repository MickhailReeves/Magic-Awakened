# Magic Awakened

A story-driven card dueling game for the browser. You are a late transfer student at Aether Academy, an island school where every rank, dorm and reputation is decided by duels. Every duel you win or lose changes the story, and the five-chapter story has four different endings.

## Play

Open `index.html` in any browser. No build step and no install. Progress saves automatically in your browser.

## Your deck: the Vanguards

You duel with an elemental hero archetype:

| Hero | Element | Role |
|---|---|---|
| Blaze Vanguard | Ember | Hard hitter |
| Torrent Vanguard | Tide | Drain (heals you) |
| Bedrock Vanguard | Stone | Ward (wall) |
| Volt Vanguard | Storm | Swift, pings the enemy |
| Gleam Vanguard | Light | Heals on summon |
| Zenith, the Awakened Vanguard | Light | Your ace |

**Unity Fusion** merges two Vanguards on your field into a Fusion Vanguard:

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
| Zenith + Blaze / Torrent / Bedrock / Volt / Gleam | Zenith Inferno / Tidebreaker / Bastion / Stormcrest / Radiance |

## How the story branches

- **Entrance duel**: win and you join Silverbrook; lose and you go to Ashwood Hall.
- **Corin Hale**: win and you take one of his cards and earn his respect; lose and he takes Zenith.
- **The old observatory**: win and you save Pip; lose and Pip is taken by the Hollow Circle.
- **The Spire Cup**: win and you become champion (and get Zenith back if Corin took it).
- **The final duel**: your earlier results change both duelists' starting Vigor and your opening hand, and decide which ending you get.

## Files

- `js/data.js` — cards, fusion recipes, decks, characters, opponents
- `js/story.js` — every scene and branch
- `js/game.js` — story player, duel engine, opponent AI, rendering
- `css/style.css` — styles
