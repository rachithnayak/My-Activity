import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useNavigate, useNavigationType } from "react-router-dom";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import Card from "./Card";
import Hero from "./Hero";
import SectionSwitch from "./SectionSwitch";
import { viewCache } from "../viewCache";
import { SkeletonCards } from "./Skeleton";

function Browse({ config }) {
  const {
    key,
    title,
    subtitle,
    accent,
    tabs,
    filters,
    switcher = [],
    fetchPage,
    pickOne,
    hero: showHero,
  } = config;

  const navigate = useNavigate();
  const navType = useNavigationType();
  const saved = viewCache.get(key);

  const [tabId, setTabId] = useState(saved?.tabId ?? tabs[0].id);
  const [values, setValues] = useState(saved?.values ?? {});
  const [query, setQuery] = useState(saved?.query ?? "");
  const [items, setItems] = useState(saved?.items ?? []);
  const [hero, setHero] = useState(saved?.hero ?? []);
  const [page, setPage] = useState(saved?.page ?? 1);
  const [hasMore, setHasMore] = useState(saved?.hasMore ?? false);
  const [loading, setLoading] = useState(!saved);
  const [error, setError] = useState(null);

  const sig = JSON.stringify([tabId, values, query, page]);
  const fetchedSig = useRef(saved?.sig ?? null);

  useEffect(() => {
    if (fetchedSig.current === sig) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    const timer = setTimeout(
      () => {
        const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
        fetchPage({ tab, filters: values, search: query, page })
          .then((result) => {
            if (cancelled) return;
            setItems((prev) =>
              page === 1 ? result.items : [...prev, ...result.items],
            );
            setHasMore(result.hasMore);
            // the banner is picked once, from the first list that loads
            if (showHero && !query) {
              setHero((h) =>
                h.length
                  ? h
                  : result.items.filter((x) => x.backdrop).slice(0, 3),
              );
            }
            fetchedSig.current = sig;
          })
          .catch((err) => {
            if (!cancelled) setError(err.message);
          })
          .finally(() => {
            if (!cancelled) setLoading(false);
          });
      },
      query ? 500 : 0,
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  useEffect(() => {
    viewCache.set(key, {
      tabId,
      values,
      query,
      items,
      hero,
      page,
      hasMore,
      sig: fetchedSig.current,
      scrollY: viewCache.get(key)?.scrollY ?? 0,
    });
  });

  useLayoutEffect(() => {
    if (saved && navType === "POP") window.scrollTo(0, saved.scrollY ?? 0);
    return () => {
      const v = viewCache.get(key);
      if (v) v.scrollY = window.scrollY;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function reset() {
    setPage(1);
    setItems([]);
  }
  function changeTab(id) {
    setTabId(id);
    reset();
  }
  function changeQuery(text) {
    setQuery(text);
    reset();
  }
  function changeFilter(k, v) {
    setValues((prev) => {
      const next = { ...prev, [k]: v };
      if (!v) delete next[k];
      return next;
    });
    reset();
  }
  function clearFilters() {
    setValues({});
    reset();
  }
  function pickRandom() {
    if (items.length === 0) return;
    const pick = items[Math.floor(Math.random() * items.length)];
    navigate(`/${pick.type === "movie" ? "movies" : pick.type}/${pick.id}`);
  }

  const activeCount = Object.keys(values).length;
  const switchEl =
    switcher.length > 0 ? (
      <SectionSwitch items={switcher} accent={accent} />
    ) : null;
  const heroVisible = showHero && !query && hero.length > 0;

  return (
    <div className="p-4 md:p-8">
      {/* search first */}
      <input
        className="mb-4 w-full rounded-full border border-white/10 bg-white/5 px-5 py-2.5 backdrop-blur"
        placeholder={`Search ${title.toLowerCase()}...`}
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
      />

      {/* banner, or the switch + title when there is no banner */}
      {heroVisible ? (
        <Hero slides={hero} switcher={switchEl} />
      ) : (
        <div className="mb-4">
          {switchEl && <div className="mb-4">{switchEl}</div>}
          <h1 className="text-4xl font-bold">{title}</h1>
          <p className="text-gray-400">{subtitle}</p>
        </div>
      )}

      {query ? (
        <h2 className="mb-4 text-xl font-bold">Results for "{query}"</h2>
      ) : (
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur md:p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="no-scrollbar inline-flex max-w-full overflow-x-auto rounded-full border border-white/10 bg-black/30 p-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => changeTab(t.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition md:px-4 md:text-sm ${
                    tabId === t.id
                      ? accent.pill
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {pickOne && (
              <button
                onClick={pickRandom}
                className={`shrink-0 rounded-full px-3 py-2 text-xs md:px-5 md:text-sm ${accent.btn}`}
              >
                🎲 <span className="hidden md:inline">Pick one for me</span>
                <span className="md:hidden">Pick</span>
              </button>
            )}
          </div>

          <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto border-t border-white/10 pt-3 md:flex-wrap md:overflow-visible">
            <span className="mr-1 hidden shrink-0 items-center gap-1.5 text-xs uppercase tracking-wider text-gray-400 md:flex">
              <SlidersHorizontal size={14} />
              Filters
            </span>

            {filters.map((f) => (
              <div key={f.key} className="relative shrink-0">
                <select
                  value={values[f.key] ?? ""}
                  onChange={(e) => changeFilter(f.key, e.target.value)}
                  className={`appearance-none rounded-xl border py-2 pl-3 pr-8 text-sm outline-none transition ${
                    values[f.key]
                      ? `border-transparent ${accent.pill}`
                      : "border-white/10 bg-black/40 text-gray-200 hover:border-white/30"
                  }`}
                >
                  {f.options.map((o) => (
                    <option
                      key={o.value}
                      value={o.value}
                      className="bg-black text-white"
                    >
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-70"
                />
              </div>
            ))}

            {activeCount > 0 && (
              <button
                onClick={clearFilters}
                className="shrink-0 rounded-xl border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/10"
              >
                ✕ Clear ({activeCount})
              </button>
            )}
          </div>
        </div>
      )}

      {error && <p>Could not load: {error}</p>}
      {!loading && !error && items.length === 0 && (
        <p>Nothing found{activeCount > 0 && ". Try clearing a filter."}</p>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {items.map((it, i) => (
          <Card key={`${it.type}-${it.id}-${i}`} item={it} />
        ))}
        {loading && <SkeletonCards count={page === 1 ? 18 : 6} />}
      </div>

      {items.length > 0 && hasMore && (
        <button
          className={`mx-auto mt-6 block rounded-full px-6 py-2 ${accent.btn}`}
          onClick={() => setPage(page + 1)}
          disabled={loading}
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}

export default Browse;
