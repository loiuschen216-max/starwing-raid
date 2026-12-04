# STARWING RAID — Changelog (CrazyGames Release Adaptation)

## 2026-11-28 — CrazyGames release preparation

### Removed (debug / unused)
- Deleted `DEV_COINS` debug flag and the 99999-coins initialization in `meta.js`. New players now start with 0 coins (normal progression).
- Deleted unused reference/design assets: `space_assets_v3/concept_preview.png`, `preview.png`, `manifest.json`, all `.svg` design source files (114 files).
- Deleted unused UI art: `ui_assets/menu_reference.png`, `alternate_icon_cn.png`, `hangar_background.png`, `mode_*.png`, `play_button.png`, `title_logo.png`, `bottom_nav.png`, `settings_top.png`, `starfighter.png`, `game_icon.png`.
- Deleted unused EMP assets: `emp_reference_atlas.png`, `emp_button_25/50/75.png`, `emp_platform_wave.png`, `emp_button_pressed.png`, `emp_target_ring.png`.
- Deleted orphan audio: `highUp.mp3`.

### Changed
- `balance.js`: translated a Chinese runtime error string to English ("Pool capacity must be a positive integer").

### Added
- `crazygames-sdk.js`: a robust SDK V3 bridge layer (environment detection, async init with failure tolerance, gameplay/loading events, Data-module save/load with localStorage fallback, reserved midgame/rewarded/banner ad APIs).
- `index.html` entry point (generated in build; `starwing.html` retained as source).
- Revive button (rewarded-ad placeholder) added to the game-over overlay — hidden during Basic Launch.
- `runtime.js`: wired `gameplayStart`/`gameplayStop` to state transitions; wired `loadingStart`/`loadingStop` and SDK init to the asset-loading lifecycle; added midgame-ad trigger on settlement with a 3-minute cooldown.
- `meta.js`: dual-write save (localStorage + CrazyGames Data module) and one-time cross-device progress sync.

### Packaging
- Established `crazygames-release/` with `build-basic/`, `build-full/`, `marketing/`, and the `build.js` packager.
- Generated `game-basic.zip` (Basic Launch, ads disabled) and `game-full.zip` (Full Launch, ads enabled).

### Stats
- Package size: 11.72 MB (was ~38 MB) · Files: 257 (was 411).

## 2026-11-29 — Manual & audio list consolidation

### Changed
- Merged the Chinese `星翼突袭玩家手册.xlsx` (player manual) and `星翼突袭_音效与音乐清单.xlsx` (audio list) into a single English document: `manual-and-audio.md`.
- Translated all player-facing manual content and the audio asset list into English.

### Fixed (stale info corrected in the merged doc)
- Removed the outdated "99999 debug coins" note (the `DEV_COINS` flag was already removed on 2026-11-28).
- Corrected outdated SFX filenames to match the actual code: `shoot` → `alienshoot1/2/3.wav`, `pulse` → `laser_gun.mp3`, `win` → `win_goodresult.mp3`, `lose` → `gameover.mp3`.
- Aligned ship stats and mode rules with the current `meta.js` ship definitions.

### Removed
- Deleted the two obsolete Chinese `.xlsx` source files from the project root (safe — retained in the 2026-11-28 backup).
