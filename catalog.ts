import type { Language } from "./i18n.ts";
import { type Item, keys, type Palette, repair, type Theme } from "./theme.ts";

type Localized = Record<Language, string>;
// base, sidebar, raised, text, secondary text, primary, links/keywords, strings
function make(kind: Item["kind"]) {
	return (
		id: string,
		name: string | Localized,
		note: Localized,
		scene: Theme["scene"],
		palette: string,
		options: Partial<Pick<Theme, "text" | "ui" | "code" | "radius" | "size">> = {},
	): Record<Language, Item> => {
		const list = palette.split(" ");
		const colors = repair(Object.fromEntries(keys.map((k, i) => [k, `#${list[i]}`])) as Palette);
		const item = (lang: Language): Item => ({
			id,
			kind,
			note: note[lang],
			theme: {
				name: typeof name === "string" ? name : name[lang],
				colors,
				scene,
				ui: "system",
				text: "system",
				code: "system",
				radius: 10,
				size: 16,
				...options,
			},
		});
		return { pl: item("pl"), en: item("en") };
	};
}
const original = make("original");
const classic = make("classic");
const presets = [
	original(
		"baltic",
		{ pl: "Bałtyk", en: "Baltic" },
		{ pl: "Morski granat, piana i koral", en: "Deep navy, sea foam and coral" },
		"coast",
		"0c1c25 09151c 142e38 e3f5f2 96b5bd 62e2ce 8bc7fd ffa889",
		{ ui: "pi", text: "pi", radius: 12 },
	),
	classic(
		"mocha",
		"Catppuccin Mocha",
		{ pl: "Fiolet i pastelowe akcenty", en: "Violet and pastel accents" },
		"valley",
		"1e1e2e 181825 303042 cdd6f4 a6adc8 cba6f7 89dceb f5c2e7",
		{ radius: 14 },
	),
	original(
		"linen",
		{ pl: "Len", en: "Linen" },
		{ pl: "Ciepły papier i atrament", en: "Warm paper and ink" },
		"dunes",
		"faf5eb eee7da fffbf2 3a3028 726356 96502c 286866 8c3949",
		{ text: "georgia", radius: 6 },
	),
	classic(
		"tokyo",
		"Tokyo Night",
		{ pl: "Nocne miasto w odcieniach indygo", en: "A night city in shades of indigo" },
		"city",
		"1a1b26 141520 23253a c0caf5 9aa5ce 7aa2f7 bb9af7 9ece6a",
		{ code: "menlo", radius: 7 },
	),
	original(
		"ember",
		{ pl: "Miedź", en: "Copper" },
		{ pl: "Rdzawe skały i złote światło", en: "Rust-red rocks and golden light" },
		"peaks",
		"241a19 191211 302221 f7e4d3 c5a89a ff9867 f6cd83 a2d1bd",
		{ ui: "avenir", text: "serif", radius: 8 },
	),
	classic(
		"nord",
		"Nord",
		{ pl: "Polarny błękit i chłodne szarości", en: "Polar blue and cool grays" },
		"peaks",
		"2e3440 242933 383f4e eceff4 bac5d6 88c0d0 81a1c1 a3be8c",
		{ radius: 6 },
	),
	original(
		"sakura",
		"Sakura",
		{ pl: "Kwiat wiśni i śliwkowy tusz", en: "Cherry blossom and plum ink" },
		"valley",
		"fff5f6 f9e8ed fffbfc 492c3b 806071 a33964 754395 9e4034",
		{ ui: "rounded", text: "serif", radius: 16 },
	),
	classic(
		"dracula",
		"Dracula",
		{ pl: "Ametyst, róż i świetlista zieleń", en: "Amethyst, pink and luminous green" },
		"city",
		"282a36 20212c 333444 f8f8f2 a3adcf bd93f9 ff79c6 50fa7b",
		{ radius: 10 },
	),
	original(
		"lofoten",
		{ pl: "Lofoty", en: "Lofoten" },
		{ pl: "Zorza nad ciemnym lasem", en: "Aurora over a dark forest" },
		"forest",
		"0c211f 071815 15302d e2faec 9ebeba 7eebb0 7fdbec edd084",
		{ text: "pi", code: "pi", radius: 9 },
	),
	classic(
		"git-light",
		"GitHub Light",
		{ pl: "Czysta biel i wyrazisty błękit", en: "Crisp white and vivid blue" },
		"city",
		"ffffff f6f8fa f1f4f8 1f2328 59636e 0969da 8250df 0550ae",
		{ radius: 6 },
	),
	original(
		"obsidian",
		{ pl: "Obsydian", en: "Obsidian" },
		{ pl: "Czerń OLED i platynowe detale", en: "OLED black and platinum details" },
		"peaks",
		"020303 000000 141518 ebedef a0a5ae e0e5ee 99bbfe efba7b",
		{ radius: 4, code: "menlo" },
	),
	classic(
		"gruv",
		"Gruvbox",
		{ pl: "Oliwka, musztarda i ciepły grafit", en: "Olive, mustard and warm graphite" },
		"dunes",
		"282828 1d2021 353331 ebdbb2 bdae93 fabd2f 83a598 b8bb26",
		{ radius: 4 },
	),
	original(
		"cobalt",
		{ pl: "Kobalt", en: "Cobalt" },
		{ pl: "Głęboki błękit i iskra cytryny", en: "Deep blue with a spark of lemon" },
		"coast",
		"0c1b42 071333 14295a eaf1ff a4b6dd 9cbfff ffe684 81ead4",
		{ ui: "avenir", radius: 12 },
	),
	classic(
		"rose",
		"Rosé Pine",
		{ pl: "Przygaszony róż nad fioletem", en: "Muted rose over violet" },
		"forest",
		"191724 141221 262339 e0def4 a29fba eb6f92 9ccfd8 f6c177",
		{ text: "serif", radius: 13 },
	),
	original(
		"laguna",
		{ pl: "Laguna", en: "Lagoon" },
		{ pl: "Biel soli, lazur i morska zieleń", en: "Salt white, azure and sea green" },
		"coast",
		"effbf8 e0f1ee f8fffc 123b40 476c70 006e69 155e99 975209",
		{ ui: "rounded", radius: 15 },
	),
	classic(
		"one",
		"One Dark",
		{ pl: "Stal, błękit i szałwia", en: "Steel, blue and sage" },
		"valley",
		"282c34 21252b 323743 d7dae0 abb2bf 61afef c678dd 98c379",
		{ radius: 5 },
	),
	original(
		"wasabi",
		"Wasabi",
		{ pl: "Limonka na wulkanicznym popiele", en: "Lime on volcanic ash" },
		"forest",
		"191c19 111410 262b24 f1f4e8 b6bfae c0f464 79e5c4 f8bd7d",
		{ radius: 11, code: "pi" },
	),
	classic(
		"solar",
		"Solarized Light",
		{ pl: "Kremowy piasek i niebieski atrament", en: "Creamy sand and blue ink" },
		"dunes",
		"fdf6e3 eee8d5 fff9e9 415963 587079 086caa 9e3b62 437348",
		{ text: "serif", radius: 7 },
	),
	original(
		"neon",
		"Neon 02",
		{ pl: "Malinowy neon i elektryczny błękit", en: "Raspberry neon and electric blue" },
		"city",
		"140e22 100a19 241834 f9efff c3a8df ff70b4 63dbfa f7df7b",
		{ radius: 3, code: "menlo" },
	),
	classic(
		"mono",
		"Monokai",
		{ pl: "Intensywny róż i kwaśna zieleń", en: "Vivid pink and acid green" },
		"forest",
		"272822 1e1f1b 34352e f8f8f2 b8b6a7 a6e22e ff638f e6db74",
		{ radius: 4 },
	),
	original(
		"iris",
		{ pl: "Irys", en: "Iris" },
		{ pl: "Jasna lawenda i ciemny fiolet", en: "Pale lavender and deep violet" },
		"peaks",
		"f7f5ff ece9fb fefdff 302854 665e83 6543b6 2f589b 963574",
		{ ui: "avenir", radius: 14 },
	),
	classic(
		"latte",
		"Catppuccin Latte",
		{ pl: "Mleczne tło z nutą lawendy", en: "Milky white with a hint of lavender" },
		"valley",
		"eff1f5 e6e9ef f8f9fb 4c4f69 60647a 8839ef 1e66d5 b12f60",
		{ radius: 14 },
	),
	original(
		"terra",
		{ pl: "Terakota", en: "Terracotta" },
		{ pl: "Spalona siena i oliwne wzgórza", en: "Burnt sienna and olive hills" },
		"dunes",
		"fff6e9 f3e4d3 fffaf4 40251e 795a50 9d371c 4d6726 754178",
		{ text: "georgia", ui: "avenir", radius: 10 },
	),
	classic(
		"ever",
		"Everforest Light",
		{ pl: "Zgaszona zieleń i lniana biel", en: "Muted green and flaxen white" },
		"forest",
		"fdf6e3 f2efdf fffaf0 374846 56695e 48652f 256967 a14338",
		{ radius: 8 },
	),
];
/** Canonical names. Saved libraries are always checked against these, whatever the interface language. */
export const catalog = presets.map((x) => x.pl);
export const englishCatalog = presets.map((x) => x.en);
