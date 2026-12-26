import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Cover } from "./art.tsx";
import { catalog, englishCatalog } from "./catalog.ts";
import { download, Editor, Exchange } from "./editor.tsx";
import { type Language, type Messages, messages } from "./i18n.ts";
import { Icon, Mark } from "./icons.tsx";
import s from "./manager.module.css";
import {
	cap,
	dark,
	entries,
	freshName,
	type Item,
	isTheme,
	keys,
	type Library,
	nameFree,
	remove,
	repair,
	safe,
	sameName,
	save,
	type Theme,
	validName,
	variables,
} from "./theme.ts";

type Filter = keyof Messages["filters"];
type Mode = "gallery" | "edit" | "import" | "export";
const searchKey = (s: string) =>
	s.toLocaleLowerCase("pl").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").trim();

const builtins: Record<Language, Item[]> = { en: englishCatalog, pl: catalog };
const presets = [...catalog, ...englishCatalog];
/** Search both languages, so switching never changes the results or the selection. */
const terms = (item: Item) =>
	(item.kind === "personal"
		? [item.theme.name, messages.pl.yourTheme, messages.en.yourTheme]
		: presets.filter((x) => x.id === item.id).flatMap((x) => [x.theme.name, x.note])
	).join(" ");

type Props = {
	lang: Language;
	changeLanguage: (lang: Language) => void;
	/** Another window changed the collection. Nothing may be saved over it. */
	stale: boolean;
	lib: Library;
	/** true: persisted, false: kept only on this page, null: refused, keep the draft. */
	persist: (next: Library) => boolean | null;
	unsaved: boolean;
	close: () => void;
	preview: (t: Theme) => void;
};

function Card({
	t,
	item,
	title,
	current,
	active,
	loved,
	locked,
	pick,
	star,
}: {
	t: Messages;
	item: Item;
	title: string;
	current: boolean;
	active: boolean;
	loved: boolean;
	locked: boolean;
	pick: () => void;
	star: () => void;
}) {
	const { theme } = item;
	return (
		<div className={s.card} data-current={current}>
			<button type="button" className={s.tile} aria-pressed={current} aria-label={title} onClick={pick}>
				<span className={s.cover}>
					<Cover theme={theme} />
					{active && (
						<span className={s.applied}>
							<Icon name="check" /> {t.active}
						</span>
					)}
				</span>
				<span className={s.name}>{title}</span>
				<span className={s.chips}>
					<Icon name={dark(theme.colors) ? "moon" : "sun"} />
					{[theme.colors.ink, theme.colors.accent, theme.colors.link, theme.colors.string].map((c, i) => (
						<i key={`${i}:${c}`} style={{ backgroundColor: c }} />
					))}
				</span>
			</button>
			<button
				type="button"
				className={s.heart}
				aria-label={t.favorite(title)}
				aria-pressed={loved}
				title={loved ? t.removeFavorite : t.addFavorite}
				disabled={locked}
				onClick={star}
			>
				<Icon name="heart" solid={loved} />
			</button>
		</div>
	);
}
function Sample({ t, accent }: { t: Messages["sample"]; accent: string }) {
	return (
		<div className={s.sample} aria-hidden="true">
			<div className={s.sampleTop}>
				<i />
				<i />
				<i />
				<span>Pi Roam</span>
			</div>
			<div className={s.chat}>
				<div className={s.prompt}>{t.prompt}</div>
				<div className={s.reply}>
					<b>π</b> {t.reply}
				</div>
				<div className={s.code}>
					<span>const</span> {t.palette} = <em>{"{"}</em>
					<br />
					{"  "}
					{t.accent}:{" "}
					<strong>
						"{accent.toUpperCase()}"<br />
					</strong>
					<em>{"}"}</em>
				</div>
				<div className={s.composer}>
					<Icon name="plus" />
					{t.composer}
					<b>
						<Icon name="up" />
					</b>
				</div>
			</div>
		</div>
	);
}

export function Panel({ lang, changeLanguage, stale, lib, persist, unsaved, close, preview }: Props) {
	const t = messages[lang];
	const ref = useRef<HTMLDialogElement>(null);
	const [mode, setMode] = useState<Mode>("gallery");
	const [peek, setPeek] = useState(false);
	const [id, select] = useState(lib.active ?? catalog[0].id);
	const [draft, setDraft] = useState<Theme | null>(null);
	const [source, setSource] = useState<string>();
	const [filter, setFilter] = useState<Filter>("all");
	const [scheme, setScheme] = useState("both");
	const [query, setQuery] = useState("");
	const cancelRemoval = useRef<HTMLButtonElement>(null);
	const [pendingRemoval, askRemoval] = useState<string | null>(null);
	const all = useMemo(() => entries(lib, builtins[lang], lang), [lib, lang]);

	const editing = mode === "edit";
	const browse = mode === "gallery";
	const shown = all.filter(
		(x) =>
			(filter === "all" || filter === x.kind || (filter === "star" && lib.favorites.includes(x.id))) &&
			(scheme === "both" || dark(x.theme.colors) === (scheme === "dark")) &&
			searchKey(terms(x)).includes(searchKey(query)),
	);
	const selected = shown.find((x) => x.id === id) ?? shown[0] ?? all.find((x) => x.id === id) ?? all[0];
	const current = useMemo(
		() => (draft ? { ...draft, colors: repair(draft.colors) } : selected.theme),
		[draft, selected.theme],
	);
	const pos = shown.indexOf(selected);
	const updating = source !== undefined;
	const isPersonal = selected.kind === "personal";
	const error = !draft
		? ""
		: !draft.name.trim()
			? t.nameRequired
			: !validName(draft.name)
				? t.nameInvalid
				: !nameFree(draft.name, lib, catalog, englishCatalog, source)
					? t.nameTaken
					: !updating && lib.custom.length >= cap
						? t.full
						: "";
	const blocked = stale || (!!draft && (!!error || !safe(draft.colors)));
	const backup = stale && draft ? { ...draft, name: draft.name.trim() } : null;
	const active = !draft && lib.active === selected.id;
	/** An older custom theme can share its name with a translated preset. Keep the name, mark the row. */
	const title = (item: Item) =>
		item.kind === "personal" && builtins[lang].some((x) => sameName(x.theme.name, item.theme.name))
			? t.mine(item.theme.name)
			: item.theme.name;
	const currentTitle = draft ? draft.name.trim() : title(selected);
	useLayoutEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		dialog.showModal();
		return () => dialog.close();
	}, []);
	useLayoutEffect(() => {
		preview(current);
	}, [current, preview]);
	useLayoutEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		const focus = dialog.querySelector<HTMLElement>("[data-first]");
		if (focus?.tagName === "INPUT" && window.matchMedia("(pointer: coarse)").matches) dialog.focus();
		else focus?.focus({ preventScroll: true });
		if (mode === "gallery" && !peek)
			dialog.querySelector('[data-current="true"]')?.scrollIntoView({ block: "nearest" });
	}, [mode, peek]);
	useLayoutEffect(() => {
		if (pendingRemoval !== null) cancelRemoval.current?.focus();
		else if (document.activeElement === document.body && ref.current?.open) {
			const active =
				ref.current.querySelector<HTMLElement>('[data-current="true"] button') ??
				ref.current.querySelector<HTMLElement>("[data-first]");
			active?.focus();
		}
	}, [pendingRemoval]);
	function back() {
		if (peek) {
			setPeek(false);
			return;
		}
		if (pendingRemoval !== null) {
			askRemoval(null);
			return;
		}
		if (!browse) {
			setMode("gallery");
			setDraft(null);
			setSource(undefined);
			return;
		}
		close();
	}
	function pick(next: string) {
		select(next);
		askRemoval(null);
	}
	function step(offset: number) {
		if (browse && pos >= 0 && shown.length > 1) pick(shown[(pos + offset + shown.length) % shown.length].id);
	}
	function star(target: string) {
		if (stale) return;
		// A favorite can disappear from the filtered list. Never transfer deletion to its neighbour.
		askRemoval(null);
		persist({
			...lib,
			favorites: lib.favorites.includes(target)
				? lib.favorites.filter((x) => x !== target)
				: [...lib.favorites, target],
		});
	}
	function edit(theme: Theme, update = false) {
		askRemoval(null);
		setSource(update ? selected.id : undefined);
		setDraft(
			update ? theme : { ...theme, name: freshName(theme.name, [...entries(lib, catalog), ...englishCatalog]) },
		);
		setMode("edit");
	}
	function apply() {
		if (blocked) return;
		const next = draft
			? save(lib, catalog, { ...draft, name: draft.name.trim() }, source)
			: { ...lib, active: selected.id };
		const saved = persist(next);
		if (saved === null) return;
		if (saved) close();
		else {
			setPeek(false);
			setMode("gallery");
			select(next.active ?? catalog[0].id);
			setDraft(null);
			setSource(undefined);
		}
	}
	const button = (
		<button
			type="button"
			className={s.primary}
			disabled={blocked}
			title={stale ? t.stale : undefined}
			onClick={apply}
		>
			{active && <Icon name="check" />}
			{active ? t.done : editing ? t.saveApply : t.apply}
		</button>
	);
	const vars = variables(current) as CSSProperties;
	return (
		<dialog
			aria-label="Theme Manager"
			lang={lang}
			className={s.dialog}
			data-prism=""
			data-peek={peek}
			ref={ref}
			style={vars}
			onKeyDown={(e) => {
				if (
					peek &&
					browse &&
					!e.shiftKey &&
					!e.metaKey &&
					!e.ctrlKey &&
					!e.altKey &&
					(e.key === "ArrowLeft" || e.key === "ArrowRight")
				) {
					e.preventDefault();
					step(e.key === "ArrowLeft" ? -1 : 1);
				}
			}}
			onCancel={(e) => {
				// A dismissed file picker sends its own cancel event up through the dialog.
				if (e.target !== e.currentTarget || !e.cancelable) return;
				e.preventDefault();
				back();
			}}
			onClose={(e) => {
				// Browsers may force a close without a cancelable event. Treat it as the same step back.
				const dialog = e.currentTarget;
				if (e.target !== dialog || !dialog.isConnected || dialog.open) return;
				if (peek || !browse || pendingRemoval !== null) dialog.showModal();
				back();
			}}
		>
			{peek ? (
				<div className={s.peek}>
					<button type="button" data-first="" onClick={back} aria-label={t.backToPanel}>
						<Icon name="back" />
						<span>{t.back}</span>
					</button>
					{browse && pos >= 0 && shown.length > 1 && (
						<button type="button" title={t.previous} aria-label={t.previous} onClick={() => step(-1)}>
							<Icon name="left" />
						</button>
					)}
					<strong aria-live="polite">{currentTitle || t.theme}</strong>
					{browse && pos >= 0 && shown.length > 1 && (
						<button type="button" title={t.next} aria-label={t.next} onClick={() => step(1)}>
							<Icon name="right" />
						</button>
					)}
					{button}
				</div>
			) : (
				<>
					<header className={s.header}>
						{browse ? (
							<span className={s.mark}>
								<Mark />
							</span>
						) : (
							<button
								type="button"
								className={s.icon}
								onClick={back}
								title={t.back}
								data-first=""
								aria-label={t.back}
							>
								<Icon name="back" />
							</button>
						)}
						<h2>{t.heading[mode]}</h2>
						{browse && (
							<>
								{lib.active && (
									<button
										type="button"
										className={s.reset}
										aria-label={t.restore}
										title={t.restore}
										disabled={stale}
										onClick={() => {
											if (persist({ ...lib, active: null })) close();
										}}
									>
										<Icon name="reset" />
										<span>{t.restoreShort}</span>
									</button>
								)}
								<button
									type="button"
									className={s.import}
									onClick={() => {
										askRemoval(null);
										setMode("import");
									}}
									title={t.heading.import}
									aria-label={t.heading.import}
								>
									<Icon name="upload" />
									<span>{t.import}</span>
								</button>
							</>
						)}
						<button
							type="button"
							className={s.language}
							data-language=""
							aria-label={t.switchLanguage}
							title={t.switchLanguage}
							onClick={() => changeLanguage(lang === "en" ? "pl" : "en")}
						>
							{t.switchCode}
						</button>
						<button type="button" className={s.icon} aria-label={t.close} title={t.close} onClick={close}>
							<Icon name="close" />
						</button>
					</header>
					{stale && (
						<div className={s.warning} role="alert">
							{t.stale}
							{backup && isTheme(backup) && (
								<button type="button" onClick={() => download(backup)}>
									{t.downloadDraft}
								</button>
							)}
						</div>
					)}
					{unsaved && (
						<div className={s.warning} role="alert">
							{t.unsaved}
						</div>
					)}
					<div className={s.workspace}>
						{browse ? (
							<div className={s.gallery}>
								<div className={s.tools}>
									<div className={s.search}>
										<Icon name="search" />
										<input
											data-first=""
											type="search"
											aria-label={t.search}
											placeholder={t.searchHint}
											value={query}
											onChange={(e) => {
												setQuery(e.target.value);
												askRemoval(null);
											}}
										/>
									</div>
									<select
										aria-label={t.scheme}
										value={scheme}
										onChange={(e) => {
											setScheme(e.target.value);
											askRemoval(null);
										}}
									>
										<option value="both">{t.schemes.both}</option>
										<option value="dark">{t.schemes.dark}</option>
										<option value="light">{t.schemes.light}</option>
									</select>
								</div>
								<div className={s.filters}>
									{(Object.keys(t.filters) as Filter[]).map((k) => (
										<button
											type="button"
											key={k}
											aria-label={t.filters[k]}
											aria-pressed={filter === k}
											title={t.filters[k]}
											onClick={() => {
												setFilter(k);
												askRemoval(null);
											}}
										>
											{k === "star" ? <Icon name="heart" solid={filter === k} /> : t.filters[k]}
										</button>
									))}
									<span aria-live="polite">
										{shown.length} / {all.length}
									</span>
								</div>
								<div className={s.scroller} key={`${filter}/${scheme}/${query}`}>
									{shown.length ? (
										<div className={s.grid}>
											{shown.map((item) => (
												<Card
													key={item.id}
													t={t}
													title={title(item)}
													locked={stale}
													item={item}
													current={item.id === selected.id}
													active={item.id === lib.active}
													loved={lib.favorites.includes(item.id)}
													pick={() => pick(item.id)}
													star={() => star(item.id)}
												/>
											))}
										</div>
									) : (
										<div className={s.blank}>
											<Icon name={filter === "star" ? "heart" : filter === "personal" ? "tune" : "search"} />
											<p>
												{query || scheme !== "both"
													? t.noMatches
													: filter === "personal"
														? t.noCustom
														: t.noFavorites}
											</p>
											<button
												type="button"
												onClick={() => {
													setScheme("both");
													setFilter("all");
													setQuery("");
												}}
											>
												{t.showAll}
											</button>
										</div>
									)}
								</div>
							</div>
						) : (
							<div className={s.scroller} key={mode}>
								{draft ? (
									<Editor t={t} theme={draft} set={setDraft} error={error} />
								) : (
									<Exchange
										key={mode}
										t={t}
										output={mode === "export" ? selected.theme : null}
										load={(theme) => edit(theme)}
									/>
								)}
							</div>
						)}
						<aside className={s.inspector}>
							<div className={s.details}>
								<div className={s.heading}>
									<span aria-live="polite">
										<Icon name={dark(current.colors) ? "moon" : "sun"} />
										{draft ? t.yourTheme : t.kinds[selected.kind]}
										{active ? ` · ${t.active}` : ""}
									</span>
									{browse && isPersonal && (
										<button
											type="button"
											className={s.icon}
											title={t.remove}
											aria-label={t.remove}
											disabled={stale}
											onClick={() => askRemoval(selected.id)}
										>
											<Icon name="trash" />
										</button>
									)}
								</div>
								<h3>{currentTitle || t.untitled}</h3>
								<p>{draft ? t.livePreview : selected.note}</p>
								<Sample t={t.sample} accent={current.colors.accent} />
								<div className={s.swatches}>
									{keys.map((k) => (
										<span
											key={k}
											title={`${t.colors[k]} · ${current.colors[k]}`}
											style={{ backgroundColor: current.colors[k] }}
										/>
									))}
								</div>
							</div>
							{pendingRemoval === selected.id && isPersonal ? (
								<div className={s.actions}>
									<p role="alert">
										{t.confirmRemoval(selected.theme.name)}
										{active ? ` ${t.revertsToPi}` : ""}
									</p>
									<button ref={cancelRemoval} type="button" onClick={back}>
										{t.cancel}
									</button>
									<button
										type="button"
										className={s.danger}
										disabled={stale}
										onClick={() => {
											const remaining = remove(lib, pendingRemoval);
											if (persist(remaining) === null) return;
											pick(remaining.active ?? catalog[0].id);
										}}
									>
										{t.removeShort}
									</button>
								</div>
							) : (
								<div className={s.actions}>
									<div className={s.compact}>
										<span>{currentTitle || t.untitled}</span>
										{browse && isPersonal && (
											<button
												type="button"
												className={s.icon}
												aria-label={t.remove}
												disabled={stale}
												onClick={() => askRemoval(selected.id)}
											>
												<Icon name="trash" />
											</button>
										)}
									</div>
									{browse || editing ? (
										<>
											<button
												type="button"
												title={t.preview}
												aria-label={t.preview}
												onClick={() => setPeek(true)}
											>
												<Icon name="eye" />
												<span>{t.preview}</span>
											</button>
											{browse ? (
												<>
													<button
														type="button"
														title={t.customize}
														aria-label={t.customize}
														onClick={() => edit(selected.theme, isPersonal)}
													>
														<Icon name="tune" />
														<span>{t.customize}</span>
													</button>
													<button
														type="button"
														title={t.heading.export}
														aria-label={t.heading.export}
														onClick={() => setMode("export")}
													>
														<Icon name="download" />
													</button>
												</>
											) : (
												<>
													<button type="button" onClick={back}>
														{t.cancel}
													</button>
													{updating && (
														<button
															type="button"
															title={t.editCopy}
															aria-label={t.editCopy}
															onClick={() => edit(draft ?? current)}
														>
															<Icon name="copy" />
														</button>
													)}
												</>
											)}
											{button}
										</>
									) : (
										<button type="button" onClick={back}>
											{t.backToCollection}
										</button>
									)}
								</div>
							)}
						</aside>
					</div>
				</>
			)}
		</dialog>
	);
}
