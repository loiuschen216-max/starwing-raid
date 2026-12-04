# STARWING RAID — QA Report

Generated: 2026-11-28 (automated headless-Chrome testing + manual review)

## 1. Build Statistics

| Metric | Value | Requirement | Status |
|---|---|---|---|
| Total package size | 11.72 MB | < 50 MB (no SDK) | ✅ PASS |
| First-load size (HTML+JS+assets, audio lazy-loaded) | ~7.4 MB | < 20 MB | ✅ PASS |
| Total file count | 257 | < 1500 | ✅ PASS |
| Entry file | index.html | required | ✅ PASS |
| Absolute paths / localhost | none | forbidden | ✅ PASS |

## 2. Automated Tests (headless Chrome, 420x900)

| Test | Result |
|---|---|
| First launch (menu renders) | ✅ PASS |
| Assets loaded | ✅ 164/164 |
| Enter gameplay (play state) | ✅ PASS |
| Pause / Resume | ✅ PASS |
| Game over (lost state) + settle | ✅ PASS |
| Restart x20 (no crash/leak) | ✅ PASS |
| Hangar opens, 5 ships listed | ✅ PASS |
| Ship purchase + save | ✅ PASS |
| Settings toggles (SFX/Music) | ✅ PASS |
| JS console errors | ✅ none |

## 3. Screen Size Compatibility

Tested all 10 required sizes. All passed (no horizontal overflow, menu renders, portrait container maintained).

| Size | Result |
|---|---|
| 907×510 | ✅ PASS |
| 1216×684 | ✅ PASS |
| 1077×606 | ✅ PASS |
| 821×462 | ✅ PASS |
| 1366×768 | ✅ PASS |
| 1920×1080 | ✅ PASS |
| 1536×864 | ✅ PASS |
| 1280×720 | ✅ PASS |
| 800×450 | ✅ PASS |
| 1080×607 | ✅ PASS |

## 4. SDK Integration

| Item | Status |
|---|---|
| SDK V3 script loaded (async, non-blocking) | ✅ |
| SDK init with error handling | ✅ |
| gameplayStart / gameplayStop | ✅ (state-transition driven, no duplicate events) |
| loadingStart / loadingStop | ✅ |
| Data module save/load + localStorage fallback | ✅ |
| SDK failure does not block game | ✅ (verified: game runs without SDK) |

## 5. Ad Integration (reserved)

| Item | Status |
|---|---|
| Midgame ad (post-settlement interval) | ✅ reserved, disabled in Basic Launch |
| Rewarded ad (revive, player-initiated) | ✅ reserved, button hidden in Basic Launch |
| Banner ad (reserved, not shown) | ✅ reserved |
| Official callbacks (adStarted/adFinished/adError) | ✅ |
| Ad failure does not freeze game | ✅ (adError handled, fallback to normal flow) |

## 6. Pending Manual Verification (待人工验证)

The following require a real CrazyGames preview / device and cannot be fully verified locally:

- **Chrome / Edge real-device** playback and input feel.
- **Chromebook 4GB RAM** performance (memory pressure).
- **Android Chrome / iOS Safari** touch controls on real devices.
- **CrazyGames preview environment** SDK events (gameplay/loading) and Data sync with a logged-in account.
- **Ad playback** (midgame / rewarded / banner) in Full Launch — requires a live CrazyGames ad slot.
- **Cover CTR / retention** — requires live traffic (post-submission metric).

## 7. Summary

The game is fully functional in the local build, passes all automated checks, and is ready for Basic Launch submission. SDK events and Data module are integrated; ads are correctly reserved and disabled during Basic Launch. Items marked for manual verification are device/platform-specific and expected to be validated in the CrazyGames preview environment.
