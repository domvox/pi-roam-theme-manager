import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog, englishCatalog } from "../catalog.ts";
import { messages } from "../i18n.ts";
import {
	decode,
	encode,
	entries,
	freshName,
	initial,
	keys,
	nameFree,
	parseLibrary,
	sameLibraryRecord,
	save,
	scenes,
	ThemeError,
} from "../theme.ts";

test("all localized entries preserve the same IDs and artwork, palette and typography; English presets round-trip as v1", () => {
	assert.equal(englishCatalog.length, catalog.length);
	assert.equal(new Set(englishCatalog.map((x) => x.theme.name)).size, 24);
	for (const [i, en] of englishCatalog.entries()) {
		const pl = catalog[i];
		assert.notEqual(en.note, pl.note);
		assert.ok(en.note.trim());
		assert.deepEqual(en, { ...pl, note: en.note, theme: { ...pl.theme, name: en.theme.name } });
		assert.deepEqual(decode(encode(en.theme)), en.theme);
	}
	assert.deepEqual(
		englishCatalog.filter((x) => x.kind === "original").map((x) => x.theme.name),
		[
			"Baltic",
			"Linen",
			"Copper",
			"Sakura",
			"Lofoten",
			"Obsidian",
			"Cobalt",
			"Lagoon",
			"Wasabi",
			"Neon 02",
			"Iris",
			"Terracotta",
		],
	);
	for (const bundle of Object.values(messages)) {
		for (const key of keys) assert.ok(bundle.colors[key]);
		for (const scene of scenes) assert.ok(bundle.scenes[scene]);
	}
	assert.match(messages.en.contrast(4.5), /4\.50:1/);
	assert.match(messages.pl.contrast(4.5), /4,50:1/);
});
test("language switches preserve custom themes named like a translated preset, without opening new name collisions", () => {
	const custom = { ...catalog[2].theme, name: "Baltic" };
	const old = save({ ...initial, favorites: ["baltic"] }, catalog, custom);
	const id = old.custom[0].id;
	assert.deepEqual(parseLibrary(old, catalog), old);
	assert.deepEqual(entries(old, englishCatalog, "en")[0].theme, custom);
	assert.equal(nameFree("Baltic", old, catalog, englishCatalog, id), true);
	assert.equal(nameFree("Baltic", initial, catalog, englishCatalog), false);
	assert.equal(nameFree("Bałtyk", old, catalog, englishCatalog, id), false);
	assert.equal(nameFree("  COPPER  ", old, catalog, englishCatalog, id), false);
	assert.equal(nameFree("Słona woda", old, catalog, englishCatalog), true);
	assert.equal(freshName("Linen", [...entries(old, catalog), ...englishCatalog]), "Linen · 2");
	assert.deepEqual(save(old, catalog, custom, id), old);
});
test("error codes render in both languages and imports still validate format", () => {
	assert.throws(
		() => decode("not JSON"),
		(e) =>
			e instanceof ThemeError &&
			e.code === "invalidJson" &&
			messages.en.status[e.code].startsWith("Could not read") &&
			messages.pl.status[e.code].startsWith("Nie udało"),
	);
	assert.throws(
		() => decode('{"format":"pi-theme-manager","version":2,"theme":null}'),
		(e) => e instanceof ThemeError && e.code === "wrongFormat",
	);
});
test("only matching library values are safe to ignore when another page refreshes its Pi slot", () => {
	const lib = save(initial, catalog, { ...catalog[2].theme, name: "Łąka" });
	const wrap = (value: unknown, version = 1) => JSON.stringify({ version, lastUse: 888, value, evict: "last" });
	assert.equal(sameLibraryRecord(wrap(lib), lib), true);
	assert.equal(sameLibraryRecord(wrap({ favorites: [], custom: lib.custom, active: lib.active }), lib), true);
	for (const event of [
		"invalid",
		"{}",
		"null",
		wrap(null),
		wrap(lib, 2),
		wrap({ ...lib, active: "nord" }),
		wrap({ ...lib, custom: [] }),
		wrap({ ...lib, favorites: ["nord"] }),
		wrap(save(lib, catalog, { ...lib.custom[0].theme, name: "Łąka 2" }, lib.custom[0].id)),
	])
		assert.equal(sameLibraryRecord(event, lib), false);
});
