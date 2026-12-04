# STARWING RAID — Release Package

Local run and CrazyGames upload instructions.

## Directory Layout

```
crazygames-release/
├── build-basic/          # Basic Launch build (ads disabled)
├── build-full/           # Full Launch build (ads enabled)
├── marketing/            # Covers + preview videos
│   ├── cover_landscape.png
│   ├── cover_portrait.png
│   └── cover_square.png
├── game-basic.zip        # Basic Launch submission package
├── game-full.zip         # Full Launch backup package
├── submission-info.md    # English listing copy
├── QA-report.md          # Quality test results
├── compliance-checklist.md
├── asset-license-report.md
├── changelog.md
└── README.md             # This file
```

## Local Run

The game is a static HTML5 app. Serve the build directory with any static file server, then open `index.html`.

Example (Python):
```
cd build-basic
python -m http.server 8000
# open http://localhost:8000
```

The CrazyGames SDK is loaded asynchronously and degrades gracefully — the game runs normally without a CrazyGames environment (SDK is simply inactive).

## Uploading to CrazyGames

1. Go to CrazyGames Developer Portal → submit a new game.
2. Upload `game-basic.zip` for Basic Launch (ads stay disabled during this phase).
3. Fill in the listing fields from `submission-info.md`.
4. Upload the three covers from `marketing/`.
5. Upload the preview videos (see marketing folder).
6. In the submission flow, enable **"Yes, using the Data Module from the CrazyGames SDK"** (Progress Save) — required for the Data module to function.
7. After Basic Launch approval, switch to `game-full.zip` for Full Launch (enables ads).

## Build Configuration

The two builds differ only in the `BUILD` flag inside `crazygames-sdk.js`:

| Build | BUILD flag | Ads |
|---|---|---|
| build-basic | `basic` | Disabled (ad buttons hidden) |
| build-full | `full` | Enabled (midgame + rewarded + banner reserved) |

Rebuild anytime with:
```
node crazygames-release/build.js
```

## Notes

- The entry file is `index.html` (the source file is `starwing.html`).
- All game paths are relative; there are no absolute paths or localhost dependencies.
- Progress is saved to localStorage and synced to the CrazyGames Data module for logged-in users.
- The game collects no personal data, so no additional privacy policy is required beyond CrazyGames' standard terms.
