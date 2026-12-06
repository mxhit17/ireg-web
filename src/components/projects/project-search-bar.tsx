"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";

import { ProjectThumb } from "@/components/projects/project-card";
import { useProjectSuggestions } from "@/hooks/use-projects";
import { cn } from "@/lib/utils";
import type { ProjectSuggestion } from "@/types/project";

const DEBOUNCE_MS = 200;

/** Bold the first case-insensitive match of `term` inside `text`. */
function Highlight({ text, term }: { text: string; term: string }) {
  const i = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-extrabold text-foreground">{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
}

const where = (s: ProjectSuggestion) => [s.locality, s.city].filter(Boolean).join(", ");

/**
 * Figma "search-btn": 52px tall, 18px radius, slate-200 border, icon on the right — plus a
 * type-ahead dropdown (GET projects/suggestions) that updates as the user types. Picking a
 * project opens it; Enter on the text (or the last row) runs the full search as before.
 * Keyboard: ↑/↓ to move, Enter to choose, Esc to close.
 */
export function ProjectSearchBar({
  value,
  onSearch,
  className,
}: {
  value: string;
  onSearch: (q: string) => void;
  className?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(value);
  const [debounced, setDebounced] = useState(value.trim());
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // The URL's query changed (search ran, cleared, back button): show it, close the list.
  useEffect(() => {
    setDraft(value);
    setDebounced(value.trim());
    setOpen(false);
  }, [value]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(draft.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [draft]);

  const term = draft.trim();
  const suggestions = useProjectSuggestions(debounced, open);
  const items = term ? (suggestions.data ?? []) : [];
  const waiting = term !== debounced || (suggestions.isFetching && !suggestions.data);
  const showList = open && term.length > 0;
  // Options: each suggestion, then "Search for …" as the last row.
  const searchAllIndex = items.length;
  const optionId = (i: number) => `${listId}-opt-${i}`;

  // New results → nothing pre-selected, so Enter still means "search for what I typed".
  useEffect(() => setActive(-1), [suggestions.data, term]);

  function runSearch() {
    setOpen(false);
    inputRef.current?.blur();
    onSearch(term);
  }

  function choose(s: ProjectSuggestion) {
    setOpen(false);
    inputRef.current?.blur();
    router.push(`/projects/${s.id}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      if (showList) {
        e.preventDefault();
        setOpen(false);
      }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!term) return;
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const count = items.length + 1;
      setActive((i) => (e.key === "ArrowDown" ? (i + 1) % count : i <= 0 ? count - 1 : i - 1));
      return;
    }
    if (e.key === "Enter" && showList && active >= 0 && active < items.length) {
      e.preventDefault();
      choose(items[active]);
    }
  }

  // Keep the highlighted row in view while arrowing through a long list.
  useEffect(() => {
    if (active >= 0) document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const status = !showList
    ? ""
    : waiting
      ? "Looking for projects…"
      : items.length
        ? `${items.length} project${items.length === 1 ? "" : "s"} found. Use up and down arrows to choose.`
        : `No projects named like ${term}.`;

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        runSearch();
      }}
      onBlur={(e) => {
        // Close when focus leaves the whole search (input, buttons and list).
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <label htmlFor="project-search" className="sr-only">
        Search projects
      </label>
      <input
        ref={inputRef}
        id="project-search"
        type="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Explore more exciting projects"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        className={cn(
          "h-[52px] w-full rounded-[18px] border border-border bg-white pr-24 pl-5 text-base font-semibold text-foreground shadow-[0_4px_12px_rgba(15,23,42,0.03)] transition-[border-color,box-shadow] outline-none placeholder:font-semibold placeholder:text-black/25 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/15 [&::-webkit-search-cancel-button]:hidden",
        )}
      />
      <div className="absolute top-0 right-2 flex h-[52px] items-center gap-1">
        {draft && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              setDebounced("");
              if (value) onSearch("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full text-subtle-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground outline-none hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          <Search className="size-[18px]" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Project suggestions"
          // Keep focus in the input while clicking a row.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(26rem,60vh)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-white py-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
        >
          {items.map((s, i) => {
            const sub = [s.builderName, where(s)].filter(Boolean).join(" · ");
            return (
              <li
                key={s.id}
                id={optionId(i)}
                role="option"
                aria-selected={active === i}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(s)}
                className={cn(
                  "mx-1.5 flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2",
                  active === i && "bg-secondary",
                )}
              >
                <ProjectThumb src={s.imageUrl} className="size-10 rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-slate-700">
                    <Highlight text={s.name} term={term} />
                  </span>
                  {sub && <span className="block truncate text-[13px] text-muted-foreground">{sub}</span>}
                </span>
              </li>
            );
          })}

          {!waiting && items.length === 0 && !suggestions.isError && (
            <li role="presentation" className="px-4 py-3 text-sm text-muted-foreground">
              No project names match &ldquo;{term}&rdquo;. Search to look in localities and cities too.
            </li>
          )}
          {waiting && items.length === 0 && (
            <li role="presentation" className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Looking for projects…
            </li>
          )}

          <li
            id={optionId(searchAllIndex)}
            role="option"
            aria-selected={active === searchAllIndex}
            onMouseEnter={() => setActive(searchAllIndex)}
            onClick={runSearch}
            className={cn(
              "mx-1.5 mt-1 flex cursor-pointer items-center gap-3 rounded-xl border-t border-border px-2.5 py-2.5 text-sm font-semibold text-primary",
              items.length === 0 && "border-t-0",
              active === searchAllIndex && "bg-secondary",
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft">
              <Search className="size-4" />
            </span>
            <span className="min-w-0 truncate">
              Search all results for &ldquo;{term}&rdquo;
            </span>
          </li>
        </ul>
      )}
    </form>
  );
}
