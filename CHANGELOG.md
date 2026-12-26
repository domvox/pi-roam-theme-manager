# Changelog

## [1.1.0] - 2026-12-27

- English by default, with a Polish switch that keeps the current draft. Search matches both languages.
- Existing `local.prism` collections, favorite IDs, custom names and v1 JSON remain compatible. A custom name that matches an English preset gets a display-only “(Mine)” label.
- Wait for local records before editing. When another window reports a changed collection, block stale writes and offer to download a valid draft. This is not a simultaneous-write guarantee.
- Keep pasted JSON when the file picker is canceled. Improve keyboard focus on deletion and the visibility of editable hex values.
- First open-source candidate: MIT license, English documentation and a silent walkthrough.

## [1.0.0] - 2026-12-26

- Initial local version: 24 illustrated presets, live preview, favorites, a visual editor, JSON exchange and a reversible theme overlay.
