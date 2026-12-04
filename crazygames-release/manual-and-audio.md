# STARWING RAID — Player Manual & Audio Asset List

This document combines the **Player Manual** (how to play, starfighters, modes, items, skills, combat mechanics, UI) and the **Audio Asset List** (background music and sound effects) into a single reference. All content is provided in English for publishing and internal review.

---

# Part 1 — Player Manual

## 1. Quick Start

| Topic | Description | Tip |
|---|---|---|
| Goal | Fly your starfighter, dodge enemy fire, and shoot down enemies and the mothership. | Your ship fires automatically — focus on dodging. |
| Controls | Mobile: touch and drag. Desktop: Arrow keys or WASD to move. | Keep your finger near the ship, not over the view. |
| Pause / Resume | Tap the pause button (top-right), press Esc, or switch away from the tab to auto-pause. | In the pause overlay, tap RESUME to continue or MENU to return to the main menu. |
| Lives & Shields | Start with 3 shield bars; each hit or collision costs 1 bar. Lose all bars to fail. | You get brief invulnerability after being hit; shields can be restored with repair items. |
| Game Modes | Tap a mode card on the main menu: CLASSIC / ACE TRIAL / ENDLESS. | Switching modes only changes the background, not your equipped ship. |
| Ship Selection | Use the left/right arrows around the center ship to cycle owned ships. | Unowned ships cannot be equipped; buying one auto-equips it. |
| Coins & Shop | Coins buy starfighters and are earned from coin pickups, scoring, and clear bonuses. | Earn 1 coin per 100 points in addition to coin pickups. |
| Combo Score | Chain kills within 3 seconds to sustain a combo; higher combos award more points per kill. | Keep the kill chain alive — don't let it lapse. |

## 2. The Five Starfighters

| Starfighter | Price | Fire Rate | Damage | Shields | Speed | Passive |
|---|---|---|---|---|---|---|
| 01 STARWING | Free (owned) | 1.00× | 1.00× | 3 bars | 1.00× | **Balanced Core** — Pickup radius +20% |
| 02 PHANTOM | 500 coins | 1.00× | 0.85× | 3 bars | 1.32× | **Phase Glide** — Speed +32% · Graze window +25% · Graze charge +10% |
| 03 THUNDER | 1200 coins | 1.25× | 1.15× | 3 bars | 0.90× | **Storm Core** — Fire rate +25% · Damage +15% · Auto mini-pulse every 12s |
| 04 GUARDIAN | 1800 coins | 0.80× | 1.00× | 4 bars | 0.85× | **Aegis Matrix** — 4 shields · Hurt protection +0.5s · Starting barrier |
| 05 GALAXY WING | 3000 coins | 0.90× | 1.10× | 3 bars | 1.00× | **Star Reflux** — Pulse charge +25% · Pulse slows time 1s |

*Fire rate, damage, and speed are relative to STARWING. Unowned ships cannot be equipped; buying one auto-equips it and the main menu updates instantly.*

## 3. Game Modes

| Mode | Theme | Core Rules | Win / End Condition |
|---|---|---|---|
| CLASSIC | Blue interstellar battlefield | Standard bullet-hell survival; the mothership arrives at 90 seconds. | Destroy the mothership to win; losing all shields means defeat. |
| ACE TRIAL | Gold sky arena | Energy walls appear every 6 seconds, then one every 7 seconds; slip through gaps and collect beacons. | Destroy the mothership to win; hitting a wall costs a shield; lose all shields to fail. |
| ENDLESS | Purple black-hole sector | Infinite waves; a mothership appears every 10 waves, then keeps going after it is destroyed. | No win condition — survive as many waves as possible; lose all shields to end. |

*All three modes share the same five starfighters; switching modes only changes the background and theme color, never your ship.*

## 4. Pickups & Skills

### In-Battle Pickups

| Pickup | Icon | Effect | Duration / Limit |
|---|---|---|---|
| POWER | P | Upgrades the main cannon by 1 level (more projectiles and damage). | Max level 5; at max, grants +200 points instead. |
| COIN | G | +1 coin, used to buy starfighters. | Auto-collected while Magnet is active. |
| REPAIR | + | Restores 1 shield bar. | No effect when shields are full. |
| BARRIER | S | Grants 1 barrier that blocks one hit or collision. | Max 5 layers. |
| BATTERY | E | Pulse charge +40%. | At 100% you can unleash the Pulse. |
| OVERDRIVE | F | Greatly increases fire rate (interval ×0.6). | Lasts 8 seconds. |
| SATELLITE | V | Summons 1 orbiting satellite that fires alongside you. | Lasts 10 seconds. |
| MAGNET | M | Pulls all coins and items on screen (orange-gold aura). | Lasts 10 seconds. |

### Level-Up Skills (choose one of three per level)

| Skill | Rarity | Effect | Max Level |
|---|---|---|---|
| Rapid Cannon | Common | Shorter fire interval | 5 |
| Damage Boost | Common | Increased bullet damage | 5 |
| Double Shot | Epic | More projectiles | 2 |
| Shield Boost | Epic | Higher shield cap (max 5 bars) | 2 |
| Repair | Common | Restore 1 shield bar immediately | 99 |
| Orbit Satellite | Rare | Permanent orbiting satellite | 3 |
| Magnet | Common | Larger pickup radius | 3 |
| Pulse Boost | Rare | Faster graze charging | 2 |
| Slow Time | Rare | Slower enemy bullets | 3 |
| XP Boost | Common | More XP gained | 3 |
| Invulnerability | Rare | Longer hurt-protection window | 3 |
| Lucky Supply | Common | Higher item drop rate | 3 |
| Combo Master | Rare | Longer combo window | 3 |
| Energy Guard | Epic | Blocks collisions | 1 |
| Pulse Echo | Epic | Post-pulse protection time | 2 |

## 5. Combat Mechanics

| Mechanic | Description | Values |
|---|---|---|
| Enemy Types | 8 regular enemies + elite ships + the mothership (boss). | Regular, agile, gunner, spinner, hunter, splitter, fortress, glider |
| Regular Enemy Score | Base score per regular kill. | 100 points |
| Elite Ships | Every 3rd wave spawns an elite (HP ×4, size ×1.45). | 350 / 750 points |
| Mothership Boss | CLASSIC at 90s, ACE TRIAL win target, ENDLESS every 10 waves. | 3000 points · 85 HP · 3 phases |
| Combo Bonus | Kills within 3 seconds extend the combo; each extra kill scores more. | +25 per kill from the 2nd, up to +200 |
| Graze | Skim past enemy bullets without being hit to charge the Pulse and score. | +25 points each, charges Pulse |
| Pulse Skill | At 100% charge, unleash to wipe all enemies in range (except the boss). | Kills +3% charge · grazing also charges |
| Twin Wingmen | Choose the right side at the supply gate to gain 2 wingmen. | Lasts 12 seconds |
| Shield Tiers | Shield effect shows Lv1/Lv2/Lv3 by remaining bars. | 3+ bars show the top tier |
| Gold-Orange Magnet | Pulls coins and items with an 8-frame aura animation. | Lasts 10 seconds |

## 6. UI & Settings

| Element | Description | Location |
|---|---|---|
| Main Menu Layers | Five independent render layers: mode background / platform glow / ship / logo / UI. | Main menu |
| Bottom Navigation | HANGAR / ACHIEVEMENTS / LEADERBOARD / SETTINGS. | Bottom of the main menu |
| Hangar | View, buy, and equip the five starfighters. | Bottom nav item 1 |
| Achievements | View unlocked achievements (5 total). | Bottom nav item 2 |
| Leaderboard | Local high-score records, filtered by mode. | Bottom nav item 3 |
| Settings | Sound FX / Music toggles. | Bottom nav item 4 or the top-right gear |
| Pause Overlay | Borderless floating panel that freezes the battle and shows the mode name. | Tap pause in battle |
| Save Data | Coins, ship purchases, equipped ship, achievements, and leaderboard are saved locally. | Browser localStorage |

---

# Part 2 — Audio Asset List

## 1. Background Music (BGM)

| # | Track | Usage | Audio File | Volume |
|---|---|---|---|---|
| 1 | Main Menu Music | Loops on the start page / main menu (calm space ambience) | `audio/bgm_menu.mp3` | 0.45 |
| 2 | Battle Music | Loops during combat (upbeat 8-bit space shooter) | `audio/bgm_8bit.mp3` | 0.35 |

*Music is controlled by the Music toggle in SETTINGS; the main-menu and battle tracks switch automatically with game state. All music is CC0 (royalty-free, commercial use permitted).*

## 2. Sound Effects (SFX)

| # | Event | Trigger | Audio File | Volume | Notes |
|---|---|---|---|---|---|
| 1 | shoot | Player fires bullets | `alienshoot1/2/3.wav` (rotated) | 0.5 | Laser shot, 3 variants rotated to avoid repetition (volume scales with firepower 0.40–0.72) |
| 2 | hit | Player ship is hit | `spaceTrash2.mp3` / `zap1.mp3` | 0.75 | Space explosion + electric zap |
| 3 | pulse | EMP pulse unleashed | `laser_gun.mp3` | 0.9 | Laser-gun burst |
| 4 | kill | Regular enemy explodes | `spaceTrash1.mp3` / `spaceTrash3.mp3` | 0.75 | Space-debris explosion, 2 variants |
| 5 | reward | Elite ship destroyed | `powerUp7.mp3` | 0.75 | Power-up chime |
| 6 | bossDown | Mothership destroyed | `powerUp8.mp3` | 0.9 | Large power-up chime |
| 7 | alert | Mothership / elite approaching | `twoTone1.mp3` / `lowThreeTone.mp3` | 0.75 | Two-tone + triple low-tone alarm |
| 8 | coin | Coin picked up / ship switched | `tone1.mp3` / `pepSound1.mp3` | 0.75 | Single tone + cheerful blip |
| 9 | click | Menu button clicked | `pepSound2.mp3` | 0.75 | Cheerful blip |
| 10 | level | Ship levels up | `powerUp4.mp3` | 0.75 | Power-up chime |
| 11 | pickup | Item collected | `pepSound2.mp3` | 0.75 | Cheerful blip |
| 12 | win | Victory / sector clear | `win_goodresult.mp3` | 0.75 | Rising "good result" jingle |
| 13 | lose | Defeat / mission failed | `gameover.mp3` | 0.75 | Game-over sting |

*Sound effects are controlled by the Sound FX toggle in SETTINGS. SFX come from the Kenney "63 Digital sound effects" pack and other CC0 sources (royalty-free, commercial use permitted). High-frequency sounds (shoot / kill / pulse / hit) have a minimum trigger interval to prevent an audio storm during boss fights.*

---

## Attribution Summary

All background music and sound effects are CC0 public-domain assets (Kenney Digital SFX, HydroGene "8-bit", wipics "Outer Space Loop", Robin Lamb "Space Shoot Sounds", faxcorp "Electricity Game Sound Pack", and freesound "good result"). No attribution is required, and all assets are cleared for commercial use. See `asset-license-report.md` for the full license breakdown.
