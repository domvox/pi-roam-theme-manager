import { useRef, useState } from "react";
import { Cover } from "./art.tsx";
import type { Messages, Status } from "./i18n.ts";
import { Icon } from "./icons.tsx";
import s from "./manager.module.css";
import {
	decode,
	encode,
	type Key,
	keys,
	maxBytes,
	minimum,
	nameLimit,
	repair,
	safe,
	scenes,
	type Theme,
	ThemeError,
	validHex,
} from "./theme.ts";

function Paint({ t, k, color, onPick }: { t: Messages; k: Key; color: string; onPick: (v: string) => void }) {
	const [entry, setEntry] = useState<string | null>(null);
	return (
		<div className={s.paint}>
			<input
				type="color"
				aria-label={`${t.colors[k]} · ${t.color}`}
				value={color}
				onChange={(e) => {
					setEntry(null);
					onPick(e.target.value);
				}}
			/>
			<label>
				{t.colors[k]}
				<input
					type="text"
					spellCheck={false}
					aria-label={`${t.colors[k]} · HEX`}
					value={entry ?? color.toUpperCase()}
					aria-invalid={entry !== null && !validHex(entry)}
					maxLength={7}
					onFocus={(e) => e.currentTarget.select()}
					onBlur={() => setEntry(null)}
					onChange={(e) => {
						const raw = e.target.value.trim();
						const value = raw.length === 6 && !raw.startsWith("#") ? `#${raw}` : raw;
						setEntry(value);
						if (validHex(value)) onPick(value.toLowerCase());
					}}
				/>
			</label>
		</div>
	);
}
function Font<T extends string>({
	name,
	values,
	value,
	change,
}: {
	name: string;
	values: Record<T, string>;
	value: T;
	change: (k: T) => void;
}) {
	return (
		<label>
			{name}
			<select value={value} onChange={(e) => change(e.target.value as T)}>
				{(Object.keys(values) as T[]).map((k) => (
					<option key={k} value={k}>
						{values[k]}
					</option>
				))}
			</select>
		</label>
	);
}
export function Editor({
	t,
	theme,
	set,
	error,
}: {
	t: Messages;
	theme: Theme;
	set: (next: Theme) => void;
	error: string;
}) {
	const { colors } = theme;
	const patch = (data: Partial<Theme>) => set({ ...theme, ...data });
	const ok = safe(colors);
	return (
		<div className={s.form}>
			<div className={s.pair}>
				<label>
					{t.name}
					<input
						type="text"
						value={theme.name}
						maxLength={nameLimit}
						onChange={(e) => patch({ name: e.target.value })}
					/>
				</label>
				<div className={s.illustration}>
					<Cover theme={theme} />
					<label>
						{t.illustration}
						<select value={theme.scene} onChange={(e) => patch({ scene: e.target.value as Theme["scene"] })}>
							{scenes.map((scene) => (
								<option value={scene} key={scene}>
									{t.scenes[scene]}
								</option>
							))}
						</select>
					</label>
				</div>
			</div>
			{error && (
				<span role="alert" className={s.warning}>
					{error}
				</span>
			)}
			<div className={s.line}>
				<h3>{t.palette}</h3>
				<span data-ok={ok} className={s.score}>
					{ok && <Icon name="check" />} {t.contrast(minimum(colors))}
				</span>
			</div>
			<div className={s.paints}>
				{keys.map((k) => (
					<Paint key={k} t={t} k={k} color={colors[k]} onPick={(v) => patch({ colors: { ...colors, [k]: v } })} />
				))}
			</div>
			{!ok && (
				<div className={s.fix} aria-live="polite">
					<span>{t.lowContrast}</span>
					<button type="button" onClick={() => patch({ colors: repair(colors) })}>
						{t.repair}
					</button>
				</div>
			)}
			<h3>{t.typography}</h3>
			<div className={s.fonts}>
				<Font name={t.interface} values={t.fonts.ui} value={theme.ui} change={(ui) => patch({ ui })} />
				<Font name={t.messages} values={t.fonts.text} value={theme.text} change={(text) => patch({ text })} />
				<Font name={t.code} values={t.fonts.code} value={theme.code} change={(code) => patch({ code })} />
			</div>
			<div className={s.pair}>
				<label>
					<span>
						{t.size} <b>{theme.size} px</b>
					</span>
					<input
						aria-label={t.size}
						type="range"
						min="14"
						max="22"
						value={theme.size}
						onChange={(e) => patch({ size: e.target.valueAsNumber })}
					/>
				</label>
				<label>
					<span>
						{t.radius} <b>{theme.radius} px</b>
					</span>
					<input
						aria-label={t.radius}
						type="range"
						min="0"
						max="20"
						value={theme.radius}
						onChange={(e) => patch({ radius: e.target.valueAsNumber })}
					/>
				</label>
			</div>
		</div>
	);
}

export function download(theme: Theme, json = encode(theme)) {
	const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = `${theme.name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "pi"}-theme.json`;
	a.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export function Exchange({ t, output, load }: { t: Messages; output: Theme | null; load: (theme: Theme) => void }) {
	const [message, setMessage] = useState<Status>();
	const [input, setInput] = useState("");
	const request = useRef(0);
	const json = output ? encode(output) : input;
	function read(data: string) {
		try {
			load(decode(data));
		} catch (e) {
			setMessage(e instanceof ThemeError ? e.code : "readFailed");
		}
	}
	return (
		<div className={s.form}>
			<p>{output ? t.exportHelp : t.importHelp}</p>
			{!output && (
				<input
					type="file"
					accept=".json,application/json"
					aria-label={t.chooseFile}
					onChange={async (e) => {
						const field = e.currentTarget;
						const serial = ++request.current;
						const file = field.files?.[0];
						e.target.value = "";
						if (!file) return;
						if (file.size > maxBytes) {
							setMessage("tooLarge");
							return;
						}
						try {
							const text = await file.text();
							if (field.isConnected && serial === request.current) read(text);
						} catch {
							if (field.isConnected && serial === request.current) setMessage("fileFailed");
						}
					}}
				/>
			)}
			<textarea
				aria-label="JSON"
				placeholder={t.pasteJson}
				readOnly={!!output}
				spellCheck={false}
				value={json}
				onChange={(e) => {
					request.current++;
					setInput(e.target.value);
					setMessage(undefined);
				}}
				onFocus={(e) => {
					if (output) e.target.select();
				}}
			/>
			<div className={s.line}>
				{output ? (
					<>
						<button
							type="button"
							onClick={async () => {
								try {
									await navigator.clipboard.writeText(json);
									setMessage("copied");
								} catch {
									setMessage("copyManually");
								}
							}}
						>
							<Icon name="copy" />
							{t.copyJson}
						</button>
						<button type="button" className={s.primary} onClick={() => download(output, json)}>
							<Icon name="download" />
							{t.download}
						</button>
					</>
				) : (
					<button type="button" className={s.primary} disabled={!input.trim()} onClick={() => read(input)}>
						{t.load}
					</button>
				)}
			</div>
			<output>{message && t.status[message]}</output>
		</div>
	);
}
