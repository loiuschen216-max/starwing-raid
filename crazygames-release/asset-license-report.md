# STARWING RAID — Asset License Report

This report documents the origin and licensing status of every third-party and internally-produced asset used in the game. All assets are cleared for commercial use on CrazyGames.

## 1. Game Art (Starfighters, Enemies, UI, Backgrounds, VFX)

All game art is **AI-generated via OpenAI GPT (GPT-4o image generation / DALL·E)** and further edited in-house (cropping, redrawing UI panels, enhancing VFX, reassembling atlases).

| Asset | Source | License | Status |
|---|---|---|---|
| `space_assets_v3/**` (fighters, enemies, boss, pickups, skills, projectiles, UI panels, backgrounds, VFX frames, atlases) | AI-generated (OpenAI GPT) + in-house edits | OpenAI commercial terms — generated content is owned by the user and usable commercially | ✅ |
| `ui_assets/fleet/*.webp` (5 starfighters) | AI-generated (OpenAI GPT) | OpenAI commercial terms | ✅ |
| `ui_assets/emp/*`, `magnet/*`, `shield/*`, `wingman/*`, `battle/*`, `pause/*`, `modes/*` | AI-generated (OpenAI GPT) | OpenAI commercial terms | ✅ |
| `ui_assets/nav_*.png`, `classic_art.png`, `ace_art.png`, `endless_art.png` | AI-generated (OpenAI GPT) | OpenAI commercial terms | ✅ |
| `ui_assets/bg_landscape.jpg` | AI-generated (OpenAI GPT) | OpenAI commercial terms | ✅ |

**Note:** No assets are copied from other commercial games, and no third-party trademarks or characters are reproduced. The fighter, enemy, and UI designs are original prompts and do not depict any existing game IP.

## 2. Audio

All audio is from free asset libraries under the **CC0 (public domain)** dedication — free for commercial use with no attribution required.

| Asset | Source | License | Status |
|---|---|---|---|
| `audio/bgm_8bit.mp3` | HydroGene — "8-bit Epic Space Shooter Music" (OpenGameArt) | CC0 | ✅ |
| `audio/bgm_menu.mp3` | wipics — "Outer Space Loop" (OpenGameArt) | CC0 (Public Domain) | ✅ |
| `audio/sfx_kenney/*` (all 19 SFX, including `gameover.mp3` and `win_goodresult.mp3`) | Kenney — "Digital Audio" SFX pack (kenney.nl) | CC0 | ✅ |

All files in `audio/sfx_kenney/` belong to Kenney's sound pack and are CC0. There are no files from freesound or of unverified origin.

## 3. Fonts

| Asset | Source | License | Status |
|---|---|---|---|
| UI font stack (Orbitron / Segoe UI / Inter / Arial) | System / web-safe fonts | System fonts, no bundled font files | ✅ |

## 4. Code

| Asset | Source | License | Status |
|---|---|---|---|
| Game code (HTML/JS) | Project-internal | Internal | ✅ |
| CrazyGames SDK V3 | CrazyGames (official) | SDK license | ✅ |

## 5. Third-Party Trademarks

- No commercial game characters, logos, UI, or levels are copied.
- "STARWING RAID" is an original title; no trademark conflict identified (company to confirm final naming).

## 6. Summary

All assets are cleared for commercial use:

- **Art**: AI-generated via OpenAI GPT under OpenAI's commercial terms (user owns generated content).
- **Audio**: 100% CC0 (Kenney, HydroGene, wipics) — free commercial use, no attribution required.
- **Fonts**: System fonts only, no bundled font files.
- **Code**: Internal + official CrazyGames SDK.

No action items remain.
