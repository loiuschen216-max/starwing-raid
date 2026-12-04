# STARWING RAID — Compliance Checklist (CrazyGames Requirements)

## 1. Technical Requirements

| Requirement | Status | Notes |
|---|---|---|
| HTML5 / WebGL playable | ✅ | Native JS + Canvas |
| Entry file index.html | ✅ | Generated in build |
| First load ≤ 50 MB | ✅ | ~7.4 MB (assets), audio lazy |
| First load ≤ 20 MB (mobile featured) | ✅ | ~7.4 MB |
| Total assets ≤ 250 MB | ✅ | 11.72 MB |
| File count ≤ 1500 | ✅ | 257 files |
| Relative paths only | ✅ | No absolute paths / localhost |
| No local dev server dependency | ✅ | Static files |
| No 404 / JS errors / black screen | ✅ | Verified via automation |

## 2. Device & Display

| Requirement | Status |
|---|---|
| Windows Chrome / Edge | ✅ (desktop container) |
| Chromebook 4GB | ⚠️ 待人工验证 (low-spec perf) |
| Android Chrome | ⚠️ 待人工验证 (touch) |
| iOS Safari | ⚠️ 待人工验证 (touch) |
| 10 required display sizes | ✅ all tested |
| Portrait core preserved on desktop | ✅ |
| Keyboard + mouse + touch | ✅ |
| Frame-rate independent logic | ✅ (delta-time based) |

## 3. English Localization

| Requirement | Status |
|---|---|
| All player-facing text in English | ✅ |
| No Chinese residue / mojibake | ✅ (verified; Chinese only in code comments) |
| No text overflow / button overlap | ✅ |

## 4. UI & Visual

| Requirement | Status |
|---|---|
| Consistent button/font/icon/color | ✅ |
| Hover/active/disabled states | ✅ |
| No element overlap / off-screen | ✅ |
| Pause/resume/restart working | ✅ |
| Fullscreen button removed (platform provides) | ✅ (game has no fullscreen button) |
| Readable text on desktop & mobile | ✅ |

## 5. Gameplay & Function

| Requirement | Status |
|---|---|
| Launch / core loop / mode switch | ✅ |
| Ship switch / shop / coins / skills | ✅ |
| Pause / fail / win / restart / save | ✅ |
| Music & SFX settings | ✅ |
| **Debug features removed (99999 coins, god mode, free unlock)** | ✅ (DEV_COINS removed) |
| New player enters directly (≤1 click) | ✅ |
| No forced ads blocking progress | ✅ |

## 6. SDK & Ads

| Requirement | Status |
|---|---|
| SDK V3 init + error handling | ✅ |
| gameplayStart/Stop, loadingStart/Stop | ✅ |
| Data module (progress save) | ✅ |
| User module | ✅ (reserved, no forced login) |
| Midgame / Rewarded / Banner reserved | ✅ |
| Official callbacks only (no faked success) | ✅ |
| Basic Launch: ads off, ad buttons hidden | ✅ |
| Full Launch: SDK + ads enabled | ✅ (build-full config) |

## 7. Compliance & Copyright

| Requirement | Status |
|---|---|
| PEGI 12 appropriate (no gore/gambling/sexual) | ✅ |
| No unauthorized commercial assets/trademarks | ✅ AI-generated art (OpenAI) + CC0 audio (Kenney/HydroGene/wipics) |
| No forced third-party login | ✅ |
| No test keys / private credentials in code | ✅ |
| Privacy policy for personal data | ✅ (game collects no personal data) |

## 8. Marketing Assets

| Requirement | Status |
|---|---|
| cover_landscape.png (1920×1080) | ✅ |
| cover_portrait.png (800×1200) | ✅ |
| cover_square.png (800×800) | ✅ |
| No "Play Now"/download/store badges on covers | ✅ |
| No black/white borders, watermark, blur | ✅ |
| preview videos (landscape + portrait) | ⚠️ 见交付说明 |

## 9. Basic Launch Data Optimization

| Item | Status |
|---|---|
| Fast load (≤10s target) | ✅ (~7.4MB, lazy audio) |
| Responsive feedback | ✅ |
| Reasonable difficulty | ✅ (existing balance preserved) |
| Save & progression system | ✅ |
| No fake engagement / forced time | ✅ |
