# Verification notes · 1.1.0

## Scope

**Pi Roam 1.12.0 only**, on macOS, with Node.js 26.15.1. The declared peer range is restricted to 1.12.x, not a claim that every patch was tested. The public package keeps the same `local.prism` ID and v1 library. Runtime TypeScript, TSX, CSS, plugin manifest and tests are unchanged from the verified 1.1.0 build.

## Release checks

| Check | Result |
| --- | --- |
| Clean development install | `npm ci --legacy-peer-deps --ignore-scripts` with the supplied lockfile, then `npm run check` and `npm test`: TypeScript, Biome and Pi’s plugin checker passed; 13 tests passed. |
| Folder source | A fresh, isolated Pi with no copy of `local.prism` installed the folder through `pi-roam plugin install`. Chromium opened the command, found 24 themes, previewed and canceled, changed languages mid-edit, saved a custom theme, reloaded, exported and imported JSON, and restored the original appearance while retaining the custom theme. |
| Git | Pi’s parser recognized the proposed HTTPS, tag and full-commit forms. A **local Git fixture** redirected a test-only source to a local repository. A full-SHA fetch, dependency preparation and activation passed with Git and local npm available. Without a lockfile, offline resolution of development metadata had failed. No live GitHub installation, tag or remote update was tested. |
| npm | Pi recognized the versioned source syntax. Local `npm pack --ignore-scripts` produced an archive for inspection. This Pi distribution refused npm sources because its bundled Node runtime had no npm. The package is private for npm and is not published. |
| Media | Captured from isolated Pi with a scripted fictional exchange. The walkthrough is 36 seconds, H.264, 1920 × 1080 at 30 fps, with no audio stream. |

## Earlier checks on the same runtime files

- Chromium desktop and emulated touch, including a 320 px viewport; functional flows in WebKit. An additional run checked interaction with Studio 1.1.1. This was not a physical-device test.
- An isolated 1.0 → 1.1 update kept the active custom theme named “Baltic”, both favorites and a byte-identical JSON export. A custom name can match an English preset without being renamed.
- The 1.0 stale-window overwrite was reproduced. In 1.1, after the other window’s notification, saving was blocked and a valid draft was downloadable. This is **not** a simultaneous-write guarantee.
- With a Polish browser locale and Studio enabled, the host reported missing built-in Polish translations. The same reports appeared with Studio alone. Theme Manager alone did not trigger them.

## Limits

- Edit in **one window at a time**. No cross-device sync, merge or locking. Simultaneous writes or missed storage events can still lose changes. A malformed stored collection may be rejected as a whole. Export important themes separately.
- The overlay targets Pi’s tokens and selected 1.12 UI elements. Terminals, embedded pages or other plugins may retain their own styling. Forced colors take precedence. Fonts depend on the device.
- Contrast checks cover selected palette combinations, not every rendered state. Keyboard and accessible names were spot-checked; **no full screen-reader test or accessibility certification** was performed.

## Repeat the source checks

Use the Node version above in a disposable checkout, not in the live plugin folder. These development tools are unnecessary for normal folder installation.

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm run check
npm test
```

The unit tests do not start a Pi server. To smoke-test the UI separately, follow [INSTALL.md](INSTALL.md) in a fresh Pi, save a new named palette, reload, and confirm **Restore Pi** removes the overlay while **Mine** retains the palette.
