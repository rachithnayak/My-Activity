import { useState, useEffect } from "react";
import Card from "../components/Card";
import { getAnimeList, getMangaList } from "../api/jikan";

const KINDS = [
  { id: "anime", label: "Anime" },
  { id: "manga", label: "Manga", subtype: "manga" },
  { id: "manhwa", label: "Manhwa", subtype: "manhwa" },
  { id: "manhua", label: "Manhua", subtype: "manhua" },
];

const TABS = [
  { id: "popular", label: "Popular", sort: "popularityRank" },
  { id: "top", label: "Top Rated", sort: "ratingRank" },
  {
    id: "airing",
    label: "Airing Now",
    sort: "popularityRank",
    status: "current",
  },
];

function Anime() {
  const [kind, setKind] = useState(KINDS[0]);
  const [tab, setTab] = useState(TABS[0]);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const timer = setTimeout(
      () => {
        const request =
          kind.id === "anime"
            ? getAnimeList({
                sort: tab.sort,
                status: tab.status,
                search: query,
                page,
              })
            : getMangaList({
                sort: tab.sort,
                subtype: kind.subtype,
                search: query,
                page,
              });

        request
          .then((result) => {
            setItems((prev) =>
              page === 1 ? result.items : [...prev, ...result.items],
            );
            setHasMore(result.hasMore);
          })
          .catch((err) => setError(err.message))
          .finally(() => setLoading(false));
      },
      query ? 500 : 0,
    );

    return () => clearTimeout(timer);
  }, [kind, tab, query, page]);

  function reset() {
    setPage(1);
    setItems([]);
  }

  function changeKind(k) {
    setKind(k);
    // "Airing Now" only exists for anime
    if (k.id !== "anime" && tab.id === "airing") setTab(TABS[0]);
    reset();
  }

  function changeTab(t) {
    setTab(t);
    reset();
  }

  function changeQuery(text) {
    setQuery(text);
    reset();
  }

  const visibleTabs =
    kind.id === "anime" ? TABS : TABS.filter((t) => t.id !== "airing");

  return (
    <div className="p-4">
      <h1 className="text-4xl font-bold">{kind.label}</h1>
      <p className="mb-4 text-gray-400">
        Discover your next {kind.label.toLowerCase()}.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => changeKind(k)}
            className={`rounded-full border px-5 py-1.5 text-sm ${
              kind.id === k.id
                ? "border-purple-500 bg-purple-600 text-white"
                : "border-white/10 text-gray-300"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      <input
        className="mb-4 w-full rounded-full border border-white/10 bg-white/5 px-4 py-2"
        placeholder={`Search ${kind.label.toLowerCase()}...`}
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
      />

      {query ? (
        <h2 className="mb-4 text-xl font-bold">Results for "{query}"</h2>
      ) : (
        <div className="mb-4 flex flex-wrap gap-2">
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => changeTab(t)}
              className={`rounded-full border px-4 py-1 text-sm ${
                tab.id === t.id ? "bg-purple-600 text-white" : "text-gray-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {error && <p>Could not load: {error}</p>}
      {loading && page === 1 && <p>Loading...</p>}
      {!loading && !error && items.length === 0 && <p>Nothing found</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {items.map((a, i) => (
          <Card key={`${a.type}-${a.id}-${i}`} item={a} />
        ))}
      </div>

      {items.length > 0 && hasMore && (
        <button
          className="mx-auto mt-6 block rounded-full bg-purple-600 px-6 py-2 text-white"
          onClick={() => setPage(page + 1)}
          disabled={loading}
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}

export default Anime;
