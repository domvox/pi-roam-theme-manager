import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog } from "../catalog.ts";
import {
	cap,
	contrast,
	dark,
	decode,
	encode,
	entries,
	freshName,
	initial,
	isTheme,
	keys,
	maxBytes,
	minimum,
	parseLibrary,
	remove,
	repair,
	safe,
	save,
	variables,
} from "../theme.ts";

const sample = catalog[0].theme;
test("24 different palettes, personal artwork, recognisable inspirations and both modes", () => {
	assert.equal(catalog.length, 24);
	for (const field of [
		catalog.map((x) => x.id),
		catalog.map((x) => x.theme.name),
		catalog.map((x) => JSON.stringify(x.theme.colors)),
	])
		assert.equal(new Set(field).size, catalog.length);
	for (const kind of ["original", "classic"]) {
		const list = catalog.filter((i) => i.kind === kind);
		assert.equal(list.length, 12);
		assert.ok(list.some((i) => dark(i.theme.colors)));
		assert.ok(list.some((i) => !dark(i.theme.colors)));
	}
	for (const wanted of ["Catppuccin Mocha", "Tokyo Night", "Dracula", "Nord", "Bałtyk", "Len", "Neon 02"])
		assert.ok(catalog.some((i) => i.theme.name === wanted));
	assert.equal(new Set(catalog.map((x) => x.theme.scene)).size, 6);
});
test("known WCAG references, every surface/foreground pair, and status colors", () => {
	assert.equal(contrast("#ffffff", "#000000"), 21);
	assert.equal(contrast("#191932", "#191932"), 1);
	assert.ok(contrast("#777777", "#ffffff") < 4.5);
	assert.ok(contrast("#767676", "#ffffff") > 4.5);
	for (const { theme } of catalog) {
		const { colors: p } = theme;
		assert.equal(isTheme(theme), true);
		assert.ok(minimum(p) >= 4.5);
		const v = variables(theme);
		assert.ok(contrast(p.accent, v["--prism-on"]) >= 4.5);
		for (const bg of [p.base, p.side, p.panel, v["--prism-well"]]) {
			for (const role of ["accent", "string", "link", "muted", "ink", "red", "green", "gold"])
				assert.ok(contrast(bg, v[`--prism-${role}`]) >= 4.5, theme.name + role);
		}
	}
});
test("repair handles mixed surfaces and values near the light/dark boundary, is idempotent and preserves input", () => {
	for (let i = 0; i < 256; i++) {
		const base = `#${i.toString(16).padStart(2, "0").repeat(3)}`;
		const p = { ...sample.colors, base, side: "#ffffff", panel: "#000000", accent: base, ink: base };
		assert.ok(!safe(p));
		const corrected = repair(p);
		assert.ok(safe(corrected));
		assert.ok(minimum(corrected) >= 4.5);
		assert.equal(corrected.base, base);
		assert.equal(p.accent, base);
		assert.deepEqual(corrected, repair(corrected));
	}
});
test("lossless v1 JSON, all presets including Polish names", () => {
	for (const { theme } of catalog) assert.deepEqual(decode(encode(theme)), theme);
});
test("reject malformed / oversized JSON and extra fields before data reaches CSS", () => {
	const doc = JSON.parse(encode(sample));
	for (const bad of [
		"[1,2]",
		"null",
		'{"not"',
		" ".repeat(maxBytes) + JSON.stringify(doc),
		JSON.stringify({ ...doc, version: 2 }),
		JSON.stringify({ ...doc, format: "other" }),
		JSON.stringify({ ...doc, css: "body{}" }),
	])
		assert.throws(() => decode(bad));
	for (const changes of [
		{ name: "" },
		{ name: "\u202edemo" },
		{ name: "\t" },
		{ name: "A".repeat(37) },
		{ size: 400 },
		{ radius: -1 },
		{ radius: 0.1 },
		{ scene: "other" },
		{ code: "toString" },
		{ ui: "constructor" },
		{ text: "__proto__" },
		{ colors: null },
		{ colors: [] },
		{ colors: { ...sample.colors, accent: sample.colors.base } },
		{ colors: { ...sample.colors, extra: "#ffffff" } },
	])
		assert.throws(() => decode(JSON.stringify({ ...doc, theme: { ...sample, ...changes } })));
	for (const k of keys)
		for (const value of [0, null, "#fff", "rgb(0,0,0)", "var(--ink)", "url(test)", "red;}", "transparent"])
			assert.throws(() =>
				decode(JSON.stringify({ ...doc, theme: { ...sample, colors: { ...sample.colors, [k]: value } } })),
			);
});
test("edits keep identity, favourites survive, removing active restores Pi", () => {
	const c = { ...sample, name: "Mgła" };
	const first = save(initial, catalog, c);
	const id = first.custom[0].id;
	const second = save({ ...first, favorites: [id, "nord"] }, catalog, { ...c, name: "Sztorm", radius: 18 }, id);
	assert.equal(first.custom[0].theme.radius, sample.radius);
	assert.equal(second.active, id);
	assert.equal(second.custom.length, 1);
	assert.equal(second.custom[0].theme.radius, 18);
	assert.deepEqual(parseLibrary(JSON.parse(JSON.stringify(second)), catalog), second);
	assert.deepEqual(remove(second, "nord"), second);
	assert.deepEqual(remove(second, id), { ...initial, favorites: ["nord"] });
});
test("no overwrites through imports, names or invalid IDs", () => {
	const c = { ...sample, name: "Fala" };
	assert.throws(() => save(initial, catalog, c, "baltic"));
	assert.throws(() => save(initial, catalog, sample));
	let lib = save(initial, catalog, c);
	assert.throws(() => save(lib, catalog, { ...c, name: "FALA" }));
	for (let i = 1; i < cap; i++) lib = save(lib, catalog, { ...c, name: freshName("Fala", entries(lib, catalog)) });
	assert.equal(lib.custom.length, cap);
	assert.throws(() => save(lib, catalog, { ...c, name: "Pełna" }));
	assert.equal(parseLibrary(lib, catalog)?.custom.length, cap);
});
test("untrusted stored data gets the same checks; stale choices are pruned", () => {
	const lib = save(initial, catalog, { ...sample, name: "Mój motyw" });
	assert.deepEqual(parseLibrary({ ...lib, active: "gone", favorites: ["nord", "nord", "gone"] }, catalog), {
		...lib,
		active: null,
		favorites: ["nord"],
	});
	for (const custom of [
		null,
		[...lib.custom, ...lib.custom],
		[{ id: "nord", theme: sample }],
		[{ id: "custom-1", theme: { ...sample, ui: "nope" } }],
	])
		assert.equal(parseLibrary({ ...lib, custom }, catalog), undefined);
});

test("copy names never cut a surrogate pair and unexpected control characters are rejected", () => {
	const name = `${"Z".repeat(31)}🌙`;
	const lib = save(initial, catalog, { ...sample, name });
	const copy = freshName(name, entries(lib, catalog));
	assert.ok(isTheme({ ...sample, name: copy }));
	assert.ok(!isTheme({ ...sample, name: "hi\ud800" }));
	assert.ok(!isTheme({ ...sample, name: "\u202eabc" }));
});
