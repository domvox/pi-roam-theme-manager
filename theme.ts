import { type Language, messages, type Status } from "./i18n.ts";

/** Only data from these small vocabularies ever reaches a style declaration. */
export const sans = {
	system: "system-ui, sans-serif",
	pi: "var(--primitive-font-family-sans-serif)",
	avenir: '"Avenir Next", Avenir, system-ui, sans-serif',
	rounded: 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif',
};
export const prose = {
	...sans,
	serif: "var(--primitive-font-family-serif)",
	georgia: 'Georgia, "Times New Roman", serif',
};
export const mono = {
	pi: "var(--primitive-font-family-mono)",
	system: 'ui-monospace, "SFMono-Regular", Menlo, monospace',
	menlo: "Menlo, Monaco, Consolas, monospace",
	courier: '"Courier New", Courier, monospace',
};
export const scenes = ["coast", "peaks", "dunes", "forest", "city", "valley"] as const;
export const keys = ["base", "side", "panel", "ink", "muted", "accent", "link", "string"] as const;
export type Key = (typeof keys)[number];
export type Palette = Record<Key, string>;
export type Theme = {
	name: string;
	colors: Palette;
	ui: keyof typeof sans;
	text: keyof typeof prose;
	code: keyof typeof mono;
	radius: number;
	size: number;
	scene: (typeof scenes)[number];
};
export type Item = { id: string; kind: "original" | "classic" | "personal"; theme: Theme; note: string };
export type Library = { active: string | null; custom: { id: string; theme: Theme }[]; favorites: string[] };
export const initial: Library = { active: null, custom: [], favorites: [] };
export const cap = 80;
export const maxBytes = 16_384;
export const nameLimit = 36;
export const validHex = (value: unknown): value is string => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
const channels = (color: string) => [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16));
function luminance(color: string) {
	const [r, g, b] = channels(color).map((x) => (x <= 10 ? x / 3294.6 : ((x / 255 + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const dark = (colors: Palette) => luminance(colors.base) < 0.179;
export function contrast(a: string, b: string) {
	const x = luminance(a) + 0.05,
		y = luminance(b) + 0.05;
	return Math.max(x, y) / Math.min(x, y);
}
const surfaces = ["base", "side", "panel"] as const;
const foreground = ["ink", "muted", "accent", "link", "string"] as const;
export function minimum(p: Palette) {
	return Math.min(...surfaces.flatMap((s) => foreground.map((f) => contrast(p[s], p[f]))));
}
function blend(a: string, b: string, amount: number) {
	const target = channels(b);
	return (
		"#" +
		channels(a)
			.map((value, i) =>
				Math.round(value + (target[i] - value) * amount)
					.toString(16)
					.padStart(2, "0"),
			)
			.join("")
	);
}
/** Stay on the same side of all three surfaces. Change as little as possible along an sRGB line. */
function legible(color: string, over: string[], toward: string, threshold = 4.5) {
	const fits = (value: string) =>
		over.every(
			(bg) => contrast(value, bg) >= threshold && luminance(value) > luminance(bg) === (toward === "#ffffff"),
		);
	if (fits(color)) return color;
	let lo = 0,
		hi = 1;
	for (let i = 0; i < 10; i++) {
		const mid = (lo + hi) / 2;
		if (fits(blend(color, toward, mid))) hi = mid;
		else lo = mid;
	}
	return blend(color, toward, hi);
}
export function repair(colors: Palette): Palette {
	const next = { ...colors };
	const fg = dark(colors) ? "#ffffff" : "#000000";
	for (const key of surfaces) {
		if (contrast(fg, colors[key]) < 4.5) next[key] = colors.base;
	}
	for (const key of foreground)
		next[key] = legible(
			colors[key],
			surfaces.map((s) => next[s]),
			fg,
		);
	return next;
}
export function safe(p: Palette) {
	const corrected = repair(p);
	return keys.every((k) => corrected[k] === p[k]);
}
export function variables(t: Theme) {
	const p = t.colors;
	const night = dark(p);
	const toward = night ? "#ffffff" : "#000000";
	const readable = (color: string) =>
		legible(
			color,
			surfaces.map((s) => p[s]),
			toward,
		);
	const code = blend(p.side, night ? "#000000" : "#ffffff", 0.18);
	const entries = {
		...p,
		well: code,
		scheme: night ? "dark" : "light",
		on: p.base,
		red: readable(night ? "#ff9298" : "#af284e"),
		green: readable(night ? "#77dcaf" : "#177146"),
		gold: readable(night ? "#efc378" : "#945b00"),
		ui: sans[t.ui],
		text: prose[t.text],
		mono: mono[t.code],
		radius: `${t.radius / 16}rem`,
		size: `${t.size / 16}rem`,
	};
	return Object.fromEntries(Object.entries(entries).map(([k, v]) => [`--prism-${k}`, v]));
}
function exact(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
	return (
		value !== null &&
		typeof value === "object" &&
		!Array.isArray(value) &&
		Object.keys(value).length === keys.length &&
		keys.every((k) => Object.hasOwn(value, k))
	);
}
function member<T extends object>(dict: T, k: unknown): k is keyof T & string {
	return typeof k === "string" && Object.hasOwn(dict, k);
}
export const validName = (s: unknown): s is string =>
	typeof s === "string" && !!s.trim() && s.length <= nameLimit && !/[\p{Cc}\p{Cs}\p{Cf}\p{Zl}\p{Zp}]/u.test(s);
export function isTheme(x: unknown): x is Theme {
	if (!exact(x, ["name", "colors", "ui", "text", "code", "radius", "size", "scene"])) return false;
	const { name, colors, ui, text, code, radius, size, scene } = x;
	return (
		validName(name) &&
		name === name.trim() &&
		exact(colors, keys) &&
		Object.values(colors).every(validHex) &&
		safe(colors as Palette) &&
		member(sans, ui) &&
		member(prose, text) &&
		member(mono, code) &&
		typeof radius === "number" &&
		Number.isInteger(radius) &&
		radius >= 0 &&
		radius <= 20 &&
		typeof size === "number" &&
		Number.isInteger(size) &&
		size >= 14 &&
		size <= 22 &&
		scenes.some((item) => item === scene)
	);
}
/** The code lets the interface translate a failure. The message stays the canonical Polish text. */
export class ThemeError extends Error {
	readonly code: Status;
	constructor(code: Status) {
		super(messages.pl.status[code]);
		this.code = code;
	}
}
export function encode(theme: Theme) {
	if (!isTheme(theme)) throw new ThemeError("invalidTheme");
	return JSON.stringify({ format: "pi-theme-manager", version: 1, theme }, null, 2);
}
export function decode(input: string): Theme {
	if (new TextEncoder().encode(input).byteLength > maxBytes) throw new ThemeError("tooLarge");
	let value: unknown;
	try {
		value = JSON.parse(input);
	} catch {
		throw new ThemeError("invalidJson");
	}
	if (!exact(value, ["format", "version", "theme"]) || value.format !== "pi-theme-manager" || value.version !== 1)
		throw new ThemeError("wrongFormat");
	if (!isTheme(value.theme)) throw new ThemeError("invalidContents");
	return value.theme;
}
export const sameName = (a: string, b: string) => fold(a) === fold(b);
const fold = (name: string) => name.trim().normalize("NFC").toLocaleLowerCase("pl");
export function entries(lib: Library, builtins: Item[], lang: Language = "pl"): Item[] {
	return [
		...lib.custom.map(({ id, theme }): Item => ({ id, theme, kind: "personal", note: messages[lang].yourTheme })),
		...builtins,
	];
}
export function available(name: string, all: Item[], except?: string) {
	return !all.some((x) => x.id !== except && sameName(x.theme.name, name));
}
/** Reserves translated preset names too. A theme saved under one before it was translated may keep it. */
export function nameFree(name: string, lib: Library, builtins: Item[], translated: Item[], update?: string) {
	const saved = lib.custom.find((x) => x.id === update);
	return (
		available(name, entries(lib, builtins), update) &&
		(available(name, translated) || (!!saved && sameName(saved.theme.name, name)))
	);
}
export function freshName(name: string, all: Item[]) {
	let result = name;
	for (let i = 2; !available(result, all); i++) {
		const suffix = ` · ${i}`;
		result =
			name
				.slice(0, nameLimit - suffix.length)
				.replace(/\p{Cs}$/u, "")
				.trimEnd() + suffix;
	}
	return result;
}
export function save(lib: Library, builtins: Item[], theme: Theme, update?: string): Library {
	if (!isTheme(theme) || !available(theme.name, entries(lib, builtins), update)) throw new ThemeError("invalidSave");
	if (update) {
		if (!lib.custom.some((x) => x.id === update)) throw new ThemeError("missing");
		return { ...lib, active: update, custom: lib.custom.map((x) => (x.id === update ? { id: update, theme } : x)) };
	}
	if (lib.custom.length >= cap) throw new ThemeError("noSpace");
	let n = 1;
	while (lib.custom.some((x) => x.id === `custom-${n}`)) n++;
	const id = `custom-${n}`;
	return { ...lib, active: id, custom: [{ id, theme }, ...lib.custom] };
}
export function remove(lib: Library, id: string): Library {
	if (!lib.custom.some((x) => x.id === id)) return lib;
	return {
		active: lib.active === id ? null : lib.active,
		favorites: lib.favorites.filter((x) => x !== id),
		custom: lib.custom.filter((x) => x.id !== id),
	};
}
export function parseLibrary(x: unknown, builtins: Item[]): Library | undefined {
	if (
		!exact(x, ["custom", "active", "favorites"]) ||
		!Array.isArray(x.custom) ||
		x.custom.length > cap ||
		!Array.isArray(x.favorites) ||
		x.favorites.length > builtins.length + cap
	)
		return;
	const ids = new Set(builtins.map((x) => x.id));
	const names = new Set(builtins.map((x) => fold(x.theme.name)));
	const custom: Library["custom"] = [];
	for (const row of x.custom) {
		if (
			!exact(row, ["id", "theme"]) ||
			typeof row.id !== "string" ||
			!/^custom-[1-9]\d?$/.test(row.id) ||
			ids.has(row.id) ||
			!isTheme(row.theme) ||
			names.has(fold(row.theme.name))
		)
			return;
		ids.add(row.id);
		names.add(fold(row.theme.name));
		custom.push({ id: row.id, theme: row.theme });
	}
	return {
		active: typeof x.active === "string" && ids.has(x.active) ? x.active : null,
		custom,
		favorites: [...new Set(x.favorites.filter((id): id is string => typeof id === "string" && ids.has(id)))],
	};
}

/** Compare only the owned value, never Pi's last-use metadata. Ignore field order in the library container. */
export function sameLibraryRecord(raw: string, current: Library): boolean {
	try {
		const record = JSON.parse(raw);
		if (record?.version !== 1) return false;
		const next = record.value;
		return (
			next?.active === current.active &&
			JSON.stringify(next.custom) === JSON.stringify(current.custom) &&
			JSON.stringify(next.favorites) === JSON.stringify(current.favorites)
		);
	} catch {
		// If a notification cannot be interpreted, require a fresh read rather than overwriting unknown data.
		return false;
	}
}
