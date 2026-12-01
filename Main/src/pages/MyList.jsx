import { useState } from "react";
import { Link } from "react-router-dom";
import { useList } from "../context/ListContext";

const TABS = [
  { id: "all", label: "All", active: "bg-white text-black" },
  { id: "movie", label: "Movies", active: "bg-red-600 text-white" },
  { id: "series", label: "Series", active: "bg-red-600 text-white" },
  { id: "anime", label: "Anime", active: "bg-purple-600 text-white" },
  { id: "manga", label: "Manga", active: "bg-purple-600 text-white" },
  { id: "game", label: "Games", active: "bg-teal-600 text-white" },
];

function MyList() {
  const { list, removeItem } = useList();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recent");

  const filtered =
    filter === "all" ? list : list.filter((item) => item.type === filter);

  const shown =
    sort === "recent"
      ? [...filtered].reverse()
      : [...filtered].sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className="p-4 md:p-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">My List</h1>
          <p className="text-gray-400">{list.length} titles</p>
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-full border border-white/10 bg-black px-3 py-1.5 text-xs md:text-sm"
        >
          <option value="recent">Recently added</option>
          <option value="az">A-Z</option>
        </select>
      </div>

      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {TABS.map((t) => {
          const count =
            t.id === "all"
              ? list.length
              : list.filter((i) => i.type === t.id).length;
          return (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${
                filter === t.id ? t.active : "border-white/10 text-gray-300"
              }`}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {list.length === 0 && (
        <div className="mt-10 text-center">
          <p className="mb-4 text-xl">
            Your list is empty. Find something to add.
          </p>
          <Link to="/" className="rounded-full bg-red-600 px-6 py-2 text-white">
            Go to Discover
          </Link>
        </div>
      )}
      {list.length > 0 && shown.length === 0 && (
        <p>Nothing here yet in this category.</p>
      )}

      <div className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
        {shown.map((item) => {
          const src = !item.poster
            ? null
            : item.poster.startsWith("http")
              ? item.poster
              : `https://image.tmdb.org/t/p/w500${item.poster}`;
          const path = item.type === "movie" ? "movies" : item.type;

          return (
            <div key={`${item.type}-${item.id}`} className="relative">
              <Link to={`/${path}/${item.id}`}>
                {src ? (
                  <img
                    className="aspect-[2/3] w-full rounded-xl border border-white/10 object-cover"
                    src={src}
                    alt={item.title}
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-center text-xs text-gray-400">
                    {item.title}
                  </div>
                )}
                <p className="mt-2 truncate text-sm">{item.title}</p>
              </Link>
              <button
                onClick={() => removeItem(item.id, item.type)}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-sm hover:bg-red-600"
                aria-label={`Remove ${item.title}`}
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MyList;
