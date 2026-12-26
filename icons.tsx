const shapes = {
	moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
	sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19",
	heart: "M12 21 3.8 13C-2 7 6.4 0 12 6.3 17.6 0 26 7 20.2 13Z",
	check: "m4 12 5 5L20 6",
	close: "M6 6l12 12M6 18 18 6",
	search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0m-2 5.5 5 5",
	reset: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
	download: "M4 16v4h16v-4M7 10l5 5 5-5m-5 5V3",
	upload: "M4 16v4h16v-4M7 9l5-5 5 5m-5-5v11",
	back: "m10 5-7 7 7 7M3 12h18",
	left: "m15 5-7 7 7 7",
	right: "m9 5 7 7-7 7",
	tune: "M3 6h7m4 0h7M3 12h12m4 0h2M3 18h2m4 0h12M10 4v4h4V4zM15 10v4h4v-4zM5 16v4h4v-4z",
	eye: "M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
	trash: "M3 6h18M6 6l1 15h10l1-15m-9 0V3h6v3m-5 4v7m4-7v7",
	copy: "M9 9h11v12H9zM5 15H4V3h11v2",
	plus: "M5 12h14M12 5v14",
	up: "m6 11 6-6 6 6m-6-6v14",
};
export type Glyph = keyof typeof shapes;
export function Icon({ name, solid = false }: { name: Glyph; solid?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			focusable="false"
			viewBox="0 0 24 24"
			stroke="currentColor"
			fill={solid ? "currentColor" : "none"}
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={shapes[name]} />
		</svg>
	);
}
export function Mark() {
	return (
		<svg aria-hidden="true" focusable="false" viewBox="0 0 32 32">
			<path fill="oklch(73% 0.165 303)" d="M4 22 16 4q2-3 4 0l3 5-12 18q-2 3-4 0z" />
			<path fill="oklch(83% 0.14 167)" d="M4 22 15 7l4 6-9 14q-1 2-3 0z" />
			<path fill="oklch(78% 0.152 48)" d="m18 15 5-7 7 14q1 2-1 4l-3 3z" />
			<path fill="oklch(86% 0.14 87)" d="m18 15 8 14H11z" />
		</svg>
	);
}
