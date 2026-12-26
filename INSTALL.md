# Installing Theme Manager 1.1.0

Use Pi Roam **1.12.x**. This release was tested on **1.12.0**. Only the owner can install plugins. A plugin runs with access to Pi, so review the source first. Theme Manager has a web facet only. It requires the built-in `pi.chrome` and `pi.commands` plugins.

## Recommended: install the folder

1. Extract the ZIP or check out this repository. Keep the folder in a permanent location **on the computer running Pi**. The folder you select must directly contain `plugin.json`, `package.json` and `web.tsx`. Do not select the ZIP, a parent folder or `media`.
2. In Pi, open the command palette with **⌘K** (macOS) or **Ctrl+K**, then choose **Plugins → Add and update → Add plugin**. Enter the folder’s absolute path.
3. Choose **Look up**. Check **Theme Manager**, ID `local.prism`, version `1.1.0`, then choose **Install**. No separate `npm install` is needed for this route.
4. Open **Theme Manager** from the command palette. First install leaves your existing appearance in place. Opening the gallery starts a temporary preview. Choose **Apply** to keep it or **×** to discard it.

Alternatively, from the extracted repository root with the correct Pi running and `pi-roam` on your PATH:

```sh
pi-roam plugin check .
pi-roam plugin install .
```

Review and confirm the prompt. Pi uses the folder in place. Do not move or delete it while it is installed.

## Existing installations

Install **one source only** for `local.prism`. If it is already installed from a folder, export important custom themes, close any active editor and back up the old source. Update the contents of the same folder, then use **Apply** on the Plugins page or `pi-roam apply` after reviewing pending changes. Reload other open tabs. Avoid installing the same plugin again from Git or another folder.

The 1.0 collection and JSON format are retained. The language switch is independent of Pi’s language preference. If two windows were editing, save any available **Download draft** before reloading the stale one.

## Git and npm status

The public repository and tag were not tested before publication. **After the repository exists**, a Pi server with Git and npm available can use the HTTPS URL as a plugin source. An unpinned URL follows the remote default branch. For repeatability, prefer a reviewed full commit ID:

```text
https://github.com/domvox/pi-roam-theme-manager.git
git:github.com/domvox/pi-roam-theme-manager@<40-character-commit>
```

Replace the placeholder with the full Git SHA. A tag such as `@v1.1.0` works only if the maintainer actually publishes that tag. See [what was tested](TESTED.md). If Git dependency preparation fails, use the folder route.

**No npm release.** This project deliberately sets `private: true` to prevent publishing to the registry. Do not install a similarly named package. A working `npm` in a shell does not mean Pi’s own runtime supports npm sources.

## Restore or remove

**Restore Pi** removes the overlay without deleting custom themes. It does not change System, Light or Dark or disable a separate theme plugin. To disable Theme Manager, use its switch on the Plugins page. To remove an added source, open its **Source** section and choose **Remove**. Export anything important first. Browser data is not a backup.
