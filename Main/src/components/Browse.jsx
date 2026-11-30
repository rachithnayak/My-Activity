import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { NavLink, useNavigate, useNavigationType } from "react-router-dom";
import Card from "./Card";
import { viewCache } from "../viewCache";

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
  } = config;

  const navigate = useNavigate();
  const navType = useNavigationType();
  const saved = viewCache.get(key); // what this page looked like last time

  const [tabId, setTabId] = useState(saved?.tabId ?? tabs[0].id);
  const [values, setValues] = useState(saved?.values ?? {});
  const [query, setQuery] = useState(saved?.query ?? "");
  const [items, setItems] = useState(saved?.items ?? []);
  const [page, setPage] = useState(saved?.page ?? 1);
  const [hasMore, setHasMore] = useState(saved?.hasMore ?? false);
  const [loading, setLoading] = useState(!saved);
  const [error, setError] = useState(null);

  // which request the current items came from, so we don't refetch after coming back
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

  // remember this page for when we come back
  useEffect(() => {
    viewCache.set(key, {
      tabId,
      values,
      query,
      items,
      page,
      hasMore,
      sig: fetchedSig.current,
      scrollY: viewCache.get(key)?.scrollY ?? 0,
    });
  });

  // restore scroll on Back, and save it when we leave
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

  return (
    <div className="p-4 md:p-8">
      {switcher.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2 md:hidden">
          {switcher.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              className={({ isActive }) =>
                `rounded-full border px-4 py-1 text-sm ${
                  isActive ? accent.pill : "border-white/10 text-gray-300"
                }`
              }
            >
              {s.label}
            </NavLink>
          ))}
        </div>
      )}

      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mb-4 text-gray-400">{subtitle}</p>

      <input
        className="mb-4 w-full rounded-full border border-white/10 bg-white/5 px-4 py-2"
        placeholder={`Search ${title.toLowerCase()}...`}
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
      />

      {query ? (
        <h2 className="mb-4 text-xl font-bold">Results for "{query}"</h2>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => changeTab(t.id)}
                className={`rounded-full border px-4 py-1 text-sm ${
                  tabId === t.id ? accent.pill : "border-white/10 text-gray-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {filters.map((f) => (
              <select
                key={f.key}
                value={values[f.key] ?? ""}
                onChange={(e) => changeFilter(f.key, e.target.value)}
                className={`rounded-full border px-4 py-1.5 text-sm ${
                  values[f.key]
                    ? `border-transparent ${accent.pill}`
                    : "border-white/10 bg-black text-gray-300"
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
            ))}

            {activeCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-gray-400 underline"
              >
                Clear filters ({activeCount})
              </button>
            )}
          </div>
        </>
      )}

      {pickOne && (
        <button
          onClick={pickRandom}
          className={`mb-4 rounded-full px-5 py-2 text-sm ${accent.btn}`}
        >
          🎲 Pick one for me
        </button>
      )}

      {error && <p>Could not load: {error}</p>}
      {loading && page === 1 && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && (
        <p>Nothing found{activeCount > 0 && ". Try clearing a filter."}</p>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {items.map((it, i) => (
          <Card key={`${it.type}-${it.id}-${i}`} item={it} />
        ))}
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
