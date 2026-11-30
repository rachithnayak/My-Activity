import { useState, useEffect } from "react";
import Card from "../components/Card";
import { getSeries } from "../api/tmdb";

const TABS = [
  { id: "popular", label: "Popular" },
  { id: "top_rated", label: "Top Rated" },
  { id: "on_the_air", label: "On Air" },
];

function Series() {
  const [tab, setTab] = useState("popular");
  const [query, setQuery] = useState("");
  const [shows, setShows] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const timer = setTimeout(
      () => {
        getSeries({ list: tab, search: query, page })
          .then(({ items, hasMore }) => {
            setShows((prev) => (page === 1 ? items : [...prev, ...items]));
            setHasMore(hasMore);
          })
          .catch((err) => setError(err.message))
          .finally(() => setLoading(false));
      },
      query ? 500 : 0,
    );

    return () => clearTimeout(timer);
  }, [tab, query, page]);

  function changeTab(id) {
    setTab(id);
    setPage(1);
    setShows([]);
  }

  function changeQuery(text) {
    setQuery(text);
    setPage(1);
    setShows([]);
  }

  return (
    <div className="p-4">
      <h1 className="text-4xl font-bold">Series</h1>
      <p className="mb-4 text-gray-400">Find your next binge.</p>

      <input
        className="mb-4 w-full rounded-full border border-white/10 bg-white/5 px-4 py-2"
        placeholder="Search series..."
        value={query}
        onChange={(e) => changeQuery(e.target.value)}
      />

      {query ? (
        <h2 className="mb-4 text-xl font-bold">Results for "{query}"</h2>
      ) : (
        <div className="mb-4 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => changeTab(t.id)}
              className={`rounded-full border px-4 py-1 text-sm ${
                tab === t.id ? "bg-red-600 text-white" : "text-gray-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {error && <p>Could not load series: {error}</p>}
      {loading && page === 1 && <p>Loading...</p>}
      {!loading && !error && shows.length === 0 && <p>No series found</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
        {shows.map((s, i) => (
          <Card key={`${s.id}-${i}`} item={s} />
        ))}
      </div>

      {shows.length > 0 && hasMore && (
        <button
          className="mx-auto mt-6 block rounded-full bg-red-600 px-6 py-2 text-white"
          onClick={() => setPage(page + 1)}
          disabled={loading}
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}

export default Series;
