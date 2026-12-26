# Theme Manager

Try 24 illustrated themes on a real Pi Roam conversation, then turn one into your own. Preview colors, edit typography and switch back to Pi’s usual appearance without changing its theme preference.

**[Install on Pi Roam 1.12](INSTALL.md)** · [Watch the 36-second silent demo](media/theme-manager.mp4) · [See all 24 themes](media/collection.png)

![Theme Manager with Baltic selected, nine illustrated cards and a live conversation preview](media/gallery.png)

## Try it in a minute

1. Press **⌘K** on macOS or **Ctrl+K** elsewhere. Search for **Theme Manager**.
2. Select a card. Choose **Preview in Pi** and press **←** or **→** to compare the filtered themes against the same chat. Press **Esc** to return to the panel.
3. Choose **Apply** to keep a theme, or **Customize** to make a copy. Hearts save favorites right away.
4. Open the panel again and choose **Restore Pi** to remove the overlay. Your collection stays put.

The panel starts in English. **PL** switches to Polish; **EN** switches back. Search understands both names, such as **Baltic** and **Bałtyk**. Switching language does not rename your work or change Pi’s language.

![Linen applied temporarily to a fictional coding conversation, with the preview controls at the bottom](media/preview.png)

## Make it yours

Start with a preset or edit a theme from **Mine**. Pick a cover, eight colors, interface, message and code fonts, chat size and corner radius. If a palette has mixed backgrounds or insufficient contrast, the preview shows a suggested correction. Use **Fix palette** or adjust the colors before saving. The 4.5:1 check covers five foreground colors on three main backgrounds, not every UI state.

**Save and apply** keeps up to 80 custom themes in this browser. When editing one of your own themes, use **Edit as copy** to keep the original. Closing the editor discards unsaved edits.

![Blue Hour, a custom Tokyo Night variation with a peach accent and mountain cover](media/editor.png)

**Export theme** downloads or copies one theme as JSON. **Import** opens a file or pasted JSON as an editable copy. The format is `pi-theme-manager` v1, up to 16 KB. It accepts theme data, not CSS, scripts or VS Code themes.

## The collection

**Originals** · Baltic, Linen, Copper, Sakura, Lofoten, Obsidian, Cobalt, Lagoon, Wasabi, Neon 02, Iris and Terracotta.

**Classics** · Independent interpretations of Catppuccin Mocha, Catppuccin Latte, Tokyo Night, Nord, Dracula, GitHub Light, Gruvbox, Rosé Pine, One Dark, Solarized Light, Monokai and Everforest Light. These are not official ports.

[![The illustrated collection: 12 originals and 12 classics](media/collection.png)](media/collection.png)

## Storage and compatibility

Page-only plugin. No theme service, remote assets, telemetry or font downloads. Pi stores the collection per user in the current browser. **Edit in one window at a time.** A notified stale window blocks writes, but simultaneous saves are not synchronized. Export important themes before clearing browser data or changing devices.

Built for **Pi Roam 1.12.x**; verified on **1.12.0**. [Test results and limits](TESTED.md) · [Changes](CHANGELOG.md) · [Credits and notices](NOTICES.md)

Independent community plugin. [MIT](LICENSE) © 2026 domvox.
