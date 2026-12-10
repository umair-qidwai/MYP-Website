import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  AlignLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileDown,
  FileText,
  HeartHandshake,
  LoaderCircle,
  Newspaper,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { escapeRe, normalize, prepareIndex, queryTerms, searchIndex, stem, type PreparedIndex, type SearchKind, type SearchResult } from "@shared/search";
import { loadSearchIndex } from "../../lib/api";
import { SmartLink, isExternal } from "./SmartLink";

const ICONS: Record<SearchKind, LucideIcon> = {
  page: FileText,
  section: AlignLeft,
  program: HeartHandshake,
  event: CalendarDays,
  article: BookOpen,
  news: Newspaper,
  report: FileDown,
  file: FileDown,
};

const SUGGESTIONS = ["food", "clinic", "jobs", "youth", "volunteer", "donate"];

/** Sets the typed words in bold wherever a word of `text` starts with one of them. */
function Marked({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`\\b(${terms.map(escapeRe).join("|")})`, "gi");
  const flat = text
    .split("")
    .map((ch) => ch.normalize("NFKD").replace(/[̀-ͯ]/g, "").charAt(0) || ch)
    .join("");
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of flat.matchAll(re)) {
    const at = m.index ?? 0;
    parts.push(text.slice(last, at), <mark key={at}>{text.slice(at, at + m[0].length)}</mark>);
    last = at + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/**
 * Search box for the whole site: pages, sections, programs, events, blog posts and reports. Results appear as
 * the visitor types; arrow keys move through them and Enter opens the highlighted one (the best match by default).
 */
export function SiteSearch({ className = "" }: { className?: string }) {
  const id = useId();
  const navigate = useNavigate();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<PreparedIndex | null>(null);
  const [failed, setFailed] = useState(false);

  const load = () => {
    if (index) return;
    setFailed(false);
    loadSearchIndex()
      .then((items) => setIndex(prepareIndex(items)))
      .catch(() => setFailed(true));
  };

  const trimmed = query.trim();
  const ready = normalize(trimmed).length >= 2;
  const results: SearchResult[] = useMemo(() => (index && ready ? searchIndex(index, trimmed, 7) : []), [index, ready, trimmed]);
  const terms = useMemo(() => [...new Set(queryTerms(trimmed).map(stem))], [trimmed]);
  const showPanel = open && ready;

  useEffect(() => setActive(0), [trimmed]);

  // Close when the visitor clicks or taps anywhere else
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted result in view while moving with the arrow keys
  useEffect(() => {
    if (showPanel) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, id, showPanel]);

  const go = (r: SearchResult) => {
    setOpen(false);
    input.current?.blur();
    const url = r.item.u;
    if (isExternal(url)) window.open(url, "_blank", "noopener,noreferrer");
    else if (url.startsWith("/") && !url.startsWith("/media/")) navigate(url);
    else window.location.assign(url);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (!results.length) return;
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : results.length - 1)) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showPanel && results[active]) go(results[active]);
    } else if (e.key === "Escape") {
      if (open && trimmed) setOpen(false);
      else setQuery("");
    }
  };

  const pick = (word: string) => {
    load();
    setQuery(word);
    setOpen(true);
    input.current?.focus();
  };

  const listId = `${id}-list`;
  return (
    <div ref={box} className={`site-search relative z-20 max-w-xl ${className}`} onFocus={load} onPointerEnter={load}>
      <label htmlFor={`${id}-input`} className="mb-2.5 block text-[0.9375rem] font-medium text-ink">
        Find what you need
      </label>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" strokeWidth={2} />
        <input
          ref={input}
          id={`${id}-input`}
          type="search"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && results[active] ? `${id}-opt-${active}` : undefined}
          value={query}
          placeholder="Search programs, events, pages and more"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={`h-14 w-full rounded-2xl border bg-white pl-12 pr-12 text-base text-ink shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(40_20_70/0.18)] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus:border-brand focus:shadow-[0_0_0_4px_rgb(91_45_142/0.12)] [&::-webkit-search-cancel-button]:hidden ${showPanel ? "border-brand" : "border-hairline hover:border-[#b9b9c0]"}`}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}

        {showPanel && (
          <div
            className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_24px_60px_-20px_rgb(40_20_70/0.35)]"
            style={{ animation: "fade-up .25s var(--ease-out-expo) both" }}
          >
            {results.length > 0 ? (
              <ul id={listId} role="listbox" aria-label="Search results" className="max-h-[min(26rem,60vh)] overflow-y-auto overscroll-contain p-1.5">
                {results.map((r, i) => {
                  const Icon = ICONS[r.item.k];
                  const on = i === active;
                  return (
                    <li key={`${r.item.u}|${r.item.t}`} role="presentation">
                      <SmartLink
                        href={r.item.u}
                        id={`${id}-opt-${i}`}
                        role="option"
                        aria-selected={on}
                        tabIndex={-1}
                        onPointerMove={() => setActive(i)}
                        onClick={() => setOpen(false)}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${on ? "bg-brand-soft" : ""}`}
                      >
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${on ? "bg-white text-brand" : "bg-mist text-ink-2"}`}
                        >
                          <Icon className="size-[1.05rem]" aria-hidden strokeWidth={1.9} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[0.9375rem] font-medium text-ink [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-brand">
                            <Marked text={r.item.t} terms={terms} />
                          </span>
                          <span className="block truncate text-[0.8125rem] text-muted [&_mark]:bg-transparent [&_mark]:font-medium [&_mark]:text-ink-2">
                            {r.item.c}
                            {r.snippet && (
                              <>
                                <span aria-hidden> · </span>
                                <Marked text={r.snippet} terms={terms} />
                              </>
                            )}
                          </span>
                        </span>
                        <ArrowRight
                          aria-hidden
                          className={`size-4 shrink-0 transition-[opacity,transform,color] duration-200 rtl:rotate-180 ${on ? "translate-x-0 text-brand opacity-100" : "-translate-x-1 opacity-0"}`}
                        />
                      </SmartLink>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div id={listId} className="px-5 py-5 text-[0.9375rem]">
                {!index && !failed ? (
                  <p className="flex items-center gap-2 text-muted">
                    <LoaderCircle className="size-4 animate-spin" aria-hidden /> Searching…
                  </p>
                ) : failed ? (
                  <p className="text-ink-2">
                    Search isn&rsquo;t available right now.{" "}
                    <button type="button" onClick={load} className="font-medium text-brand underline underline-offset-4">
                      Try again
                    </button>
                  </p>
                ) : (
                  <>
                    <p className="font-medium text-ink">No results for &ldquo;{trimmed}&rdquo;</p>
                    <p className="mt-1 text-ink-2">
                      Try a shorter word, or{" "}
                      <SmartLink href="/contacts" onClick={() => setOpen(false)} className="font-medium text-brand underline underline-offset-4">
                        ask our team
                      </SmartLink>
                      .
                    </p>
                  </>
                )}
              </div>
            )}
            {results.length > 0 && (
              <p className="hidden items-center justify-between border-t border-line px-4 py-2 text-[0.75rem] text-muted sm:flex" aria-hidden>
                <span>
                  {results.length} {results.length === 1 ? "result" : "results"}
                </span>
                <span className="flex items-center gap-3">
                  <span>
                    <kbd className="rounded border border-hairline px-1 font-sans">↑</kbd>{" "}
                    <kbd className="rounded border border-hairline px-1 font-sans">↓</kbd> to move
                  </span>
                  <span>
                    <kbd className="rounded border border-hairline px-1 font-sans">Enter</kbd> to open
                  </span>
                </span>
              </p>
            )}
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {showPanel && index ? (results.length ? `${results.length} results. Use the arrow keys to choose one.` : "No results.") : ""}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.8125rem]">
        <span className="text-muted">Try:</span>
        {SUGGESTIONS.map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => pick(word)}
            className="rounded-full border border-hairline bg-white px-3 py-1 font-medium text-ink-2 transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
}
