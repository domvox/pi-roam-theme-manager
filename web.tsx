import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import {
	type Command,
	command,
	pageHold,
	ShapesIcon,
	slotOf,
	useCommand,
	useHost,
	useMe,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { catalog } from "./catalog.ts";
import type { Language } from "./i18n.ts";
import { Panel } from "./panel.tsx";
import { manager } from "./plugin.ts";
import skin from "./skin.module.css";
import { initial, type Library, parseLibrary, sameLibraryRecord, type Theme, variables } from "./theme.ts";

const messages = manager.messages({
	en: { open: "Theme Manager…", aliases: "Themes Colors Appearance Motywy Kolory Paleta Wygląd" },
	pl: { open: "Theme Manager…", aliases: "Themes Colors Appearance Motywy Kolory Paleta Wygląd" },
});
const open: Command = {
	id: manager.id("open"),
	title: messages.message("open"),
	searchTerms: [messages.message("aliases")],
	icon: ShapesIcon,
};
const library = manager.pageSlot<Library>("library", {
	initial,
	stored: { version: 1, evict: "last", parse: (value) => parseLibrary(value, catalog) },
});

const language = manager.pageSlot<Language>("language", {
	initial: "en",
	stored: { version: 1, parse: (value) => (value === "pl" || value === "en" ? value : undefined) },
});
// Like the cached library, this flag lives through a plugin reload, not a page reload.
const changedElsewhere = manager.pageSlot<boolean>("changed-elsewhere", { initial: false });

/** Only owned variables. Pi's selected scheme and Studio's class are never modified. */
function Skin({ theme }: { theme?: Theme }) {
	useLayoutEffect(() => {
		if (!theme) return;
		const root = document.documentElement;
		const entries = Object.entries(variables(theme));
		for (const [name, value] of entries) root.style.setProperty(name, value);
		root.classList.add(skin.active);
		return () => {
			root.classList.remove(skin.active);
			for (const [name] of entries) root.style.removeProperty(name);
		};
	}, [theme]);
	return null;
}
function Themes() {
	const host = useHost();
	const me = useMe();
	const person = me?.kind === "person" ? me.person : undefined;
	const handle = slotOf(host, library);
	const locale = slotOf(host, language);
	const warning = slotOf(host, changedElsewhere);
	const [lib] = usePageSlot(library);
	const [lang] = usePageSlot(language);
	const [stale] = usePageSlot(changedElsewhere);
	const ready = useSyncExternalStore(handle.subscribe, handle.ready);
	const localeReady = useSyncExternalStore(locale.subscribe, locale.ready);
	const [temporaryLanguage, setTemporaryLanguage] = useState(false);
	useLayoutEffect(() => {
		if (!person || !ready) return;
		// Pi 1.12 caches page slots per window. Listen only for this person's library;
		// the host still owns all storage and is the only writer. A read refreshes lastUse.
		const key = `pi.page-slot:${person}:${library.name}:`;
		function changed(e: StorageEvent) {
			if (e.key !== key && e.key !== null) return;
			if (e.newValue && sameLibraryRecord(e.newValue, handle.read())) return;
			warning.set(true);
		}
		window.addEventListener("storage", changed);
		return () => window.removeEventListener("storage", changed);
	}, [person, ready, handle, warning]);
	const [show, setShow] = useState(false);
	const [preview, setPreview] = useState<Theme>();
	const [unsaved, setUnsaved] = useState(false);
	const active = lib.custom.find((x) => x.id === lib.active) ?? catalog.find((x) => x.id === lib.active);
	useCommand(open, () => setShow(true));
	function close() {
		setShow(false);
		setPreview(undefined);
	}
	function keep(next: Library) {
		if (!handle.ready() || warning.read() || handle.read() !== lib) return null;
		const result = handle.set(next);
		setUnsaved(!result);
		return result;
	}
	return (
		<>
			<Skin theme={preview ?? active?.theme} />
			{show && ready && localeReady && (
				<Panel
					lang={lang}
					changeLanguage={(next) => setTemporaryLanguage(!locale.set(next))}
					stale={stale}
					lib={lib}
					persist={keep}
					unsaved={unsaved || temporaryLanguage}
					close={close}
					preview={setPreview}
				/>
			)}
		</>
	);
}
export default defineFacet((_host, self) => {
	// Only publish the command's English declaration. Advertising a global Polish
	// locale for two strings would switch ALL of Pi on Polish devices. The declaration
	// still includes our Polish aliases if another plugin already offers that locale.
	self.contribute(
		Translations,
		messages.translations.filter((entry) => entry.locale === "en"),
	);
	command(self, open);
	pageHold(self, Themes);
});
