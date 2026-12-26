import { useId } from "react";
import { dark, type Theme } from "./theme.ts";

// Six small landscape prints. No remote images, canvas, animation or filters.
const sun = {
	coast: [86, 48, 21],
	peaks: [165, 40, 23],
	dunes: [145, 47, 26],
	forest: [96, 40, 20],
	city: [172, 43, 24],
	valley: [82, 45, 24],
};
const stars = [
	[23, 21],
	[59, 32],
	[114, 18],
	[156, 23],
	[203, 43],
	[85, 14],
	[136, 41],
	[15, 45],
	[216, 16],
	[66, 51],
	[99, 26],
	[195, 34],
	[42, 13],
	[184, 9],
	[239, 34],
];
function landscape(t: Theme) {
	const { side, accent, base, link, string } = t.colors;
	switch (t.scene) {
		case "coast":
			return (
				<>
					<path fill={link} opacity=".38" d="M0 56 26 52 41 59 65 64H0zm240 10-53-5-27 5z" />
					<path fill={side} opacity=".65" d="M0 63h240v55H0z" />
					<path
						stroke={accent}
						opacity=".64"
						d="M0 63h240M13 68h46m8 0h44m15 0h27M1 82h33m16-6h60M6 97h54m7-5h51M16 87h78m19-8h57"
					/>
					<path
						stroke={string}
						strokeWidth="1.7"
						d="M65 65h41M71 69h28M80 73h22M62 78h34M77 82h21M60 86h21M68 92h29"
					/>
					<path fill={base} d="M240 54 220 65 209 66 190 73 160 69 143 78 128 81 110 93 86 98 72 112h168z" />
					<path
						fill={side}
						d="M240 75 213 87 190 85 168 90 143 103 110 112h130zM170 72l4-34h9l5 34zM170 37l9-7 9 7z"
					/>
					<path fill={accent} d="M174 43h8l2 14h-12zM171 62h14l1 7h-16z" />
					<path fill={string} d="M175 37h7v5h-7zM139 46l34-9v5z" />
					<path
						fill="none"
						stroke={side}
						strokeWidth="1.6"
						d="M117 28q4 0 6 3 2-4 7-5M132 20q4-1 6 2 2-4 6-4M57 37q4 0 6 2 1-3 5-4"
					/>
				</>
			);
		case "peaks":
			return (
				<>
					<path fill={link} opacity=".58" d="M0 80 54 35 92 70 127 48 164 83 214 31 240 64V112H0z" />
					<path fill={base} d="M0 92 32 60 49 69 99 19 123 49 133 50 176 95 212 66 240 80V112H0z" />
					<path
						fill={accent}
						d="M99 19 80 62 79 48 47 88 58 76 41 82zM99 19l24 30 10 1 43 45-38-27-12-10-10 2zM54 35 40 56 31 54zM214 31l-7 28-4-10-20 15z"
					/>
					<path fill={side} d="M0 72 42 98 94 76 121 97 158 90 240 53V112H0z" />
					<path fill="none" stroke={accent} opacity=".44" d="m94 90 16-23 42 31m-21 6 31-8 42-19 35-12" />
				</>
			);
		case "dunes":
			return (
				<>
					<path fill={string} opacity=".57" d="M0 57Q41 38 86 57T186 58T254 47v65H0z" />
					<path fill={accent} d="M0 80C70 84 78 38 127 63S207 73 240 71V112H0z" />
					<path fill={side} d="M0 61Q48 63 82 88T164 112H0zM105 112Q153 62 240 59v53z" />
					<path fill={link} opacity=".85" d="M0 68Q30 69 88 92T240 76v36H0z" />
					<path fill={side} d="M0 108Q65 83 129 97T242 90v22H0z" />
					<path
						stroke={base}
						fill="none"
						opacity=".57"
						d="M-5 80Q28 78 86 100M39 80Q70 91 89 98m52 3q42-1 100-20m-70 25q44-7 75-20"
					/>
				</>
			);
		case "forest":
			return (
				<>
					<path fill={accent} opacity=".36" d="M0 65 42 38 92 65 160 35 190 51 215 27 245 64v50H0z" />
					<path fill={side} opacity=".52" d="M0 39Q117 91 240 51V112H0z" />
					{Array.from({ length: 29 }, (_, i) => {
						const x = i * 9 - 6;
						const h = 18 + Math.abs(i - 13) * 2 + ((i * 17) % 21);
						return (
							<path
								fill={i % 3 === 0 ? base : side}
								opacity={i % 2 === 0 ? 1 : 0.73}
								key={x}
								transform={`translate(${x} 105) scale(${h / 40})`}
								d="M0-40l6 18-3-1 6 13-4-1L12 3h-24l8-14-5 1 6-13-3 1z"
							/>
						);
					})}
					<path fill={side} d="M0 82Q120 129 240 76v36H0z" />
				</>
			);
		case "city":
			return (
				<>
					<path fill={link} opacity=".48" d="m0 73 52-28 48 22 34-12 43 16 63-26v67H0z" />
					<path
						fill={base}
						d="M0 66h27V45h16v16h26V34h4V21h2v13h6v5h5v40h14V50h12v13h21v19h20V70h45V40h22v18h25v54H0z"
					/>
					<path fill={side} d="M0 41h15v32h36V52h12v33h45V70h16v22h31V81h25V57h14v11h39V28h10v84H0z" />
					<path
						stroke={accent}
						strokeWidth="2.5"
						strokeDasharray="4 3"
						d="M30 50h12m-12 6h12m30-13h12m-12 6h12m-12 8h12m119-7h14m-14-6h14m-14 12h14M101 56h9M4 49h10m-10 6h10m40 2h7m-7 7h7m-7 7h7"
					/>
					<path fill="none" stroke={string} strokeWidth="2" d="M0 90q130 30 240-17M0 100q130 29 240-21" />
				</>
			);
		case "valley":
			return (
				<>
					<path fill={link} opacity=".55" d="M0 70Q42 29 85 62T160 53T240 25v87H0z" />
					<path fill={base} opacity=".6" d="M0 33Q59 54 94 71T174 64T240 47v65H0z" />
					<path fill={side} d="M0 57Q60 64 102 84T240 62V112H0z" />
					<path fill={accent} d="M110 112q-38-10 6-16t-8-12q-23-4 17-8-26 5-9 7 70 8 13 16-34 5 41 13z" />
					<path fill={link} opacity=".7" d="M0 77Q56 74 105 112H0zm240-1q-31 6-72 36h72z" />
					<path fill="none" stroke={string} strokeWidth="1.6" d="M135 35q4-2 7 3 2-6 7-6M156 27q3-1 5 2 3-4 7-4" />
				</>
			);
	}
}
export function Cover({ theme }: { theme: Theme }) {
	const id = useId();
	const { base, accent, string, link, side } = theme.colors;
	const [x, y, r] = sun[theme.scene];
	const night = dark(theme.colors);
	return (
		<svg viewBox="0 0 240 112" preserveAspectRatio="none" aria-hidden="true" focusable="false">
			<defs>
				<linearGradient id={id} x2="0" y2="1">
					<stop stopColor={night ? base : link} />
					<stop offset=".74" stopColor={night ? accent : base} />
				</linearGradient>
			</defs>
			<path fill={`url(#${id})`} d="M0 0h240v112H0z" />
			{night ? (
				stars.map(([cx, cy], i) => (
					<circle key={cx} cx={cx} cy={cy} r={i % 4 === 0 ? 1.15 : 0.7} fill={string} opacity=".82" />
				))
			) : (
				<path d="M0 40h45m94-4h54m-22-6h50M5 45h62" stroke={base} strokeWidth="2" opacity=".5" />
			)}
			<circle cx={x} cy={y} r={r + 6} fill="none" stroke={night ? string : side} opacity=".38" />
			<circle cx={x} cy={y} r={r} fill={night ? string : side} />
			{landscape(theme)}
		</svg>
	);
}
