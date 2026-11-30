import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useList } from "../context/ListContext";

const STYLE = {
  movie: {
    label: "Movie",
    btn: "bg-red-600",
    dot: "bg-red-500",
    path: "movies",
  },
  anime: {
    label: "Anime",
    btn: "bg-purple-600",
    dot: "bg-purple-500",
    path: "anime",
  },
  game: { label: "Game", btn: "bg-teal-600", dot: "bg-teal-500", path: "game" },
};

function Hero({ slides }) {
  const [i, setI] = useState(0);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  const s = slides[i];
  const st = STYLE[s.type];
  const inList = isInList(s.id, s.type);

  return (
    <div className="relative mb-10 h-104 overflow-hidden rounded-3xl border border-white/10 md:h-120">
      <img
        key={s.type}
        className="absolute inset-0 h-full w-full object-cover"
        src={s.backdrop}
        alt=""
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />

      <div className="relative flex h-full max-w-xl flex-col justify-end gap-3 p-6 md:p-10">
        <span className="w-fit rounded-full bg-black/50 px-3 py-1 text-xs">
          ⭐ Top Pick • {st.label}
        </span>
        <h1 className="text-4xl font-bold md:text-6xl">{s.title}</h1>
        {s.rating > 0 && (
          <p className="text-gray-300">⭐ {Number(s.rating).toFixed(1)}</p>
        )}
        {s.overview && (
          <p className="line-clamp-3 text-sm text-gray-200">{s.overview}</p>
        )}

        <div className="mt-2 flex gap-3">
          {inList ? (
            <button
              className="rounded-full border px-6 py-2"
              onClick={() => removeItem(s.id, s.type)}
            >
              ✓ In your list
            </button>
          ) : (
            <button
              className={`rounded-full px-6 py-2 text-white ${st.btn}`}
              onClick={() =>
                addItem({
                  id: s.id,
                  title: s.title,
                  poster: s.poster,
                  type: s.type,
                  rating: s.rating,
                })
              }
            >
              + Add to List
            </button>
          )}
          <Link
            to={`/${st.path}/${s.id}`}
            className="rounded-full border border-white/30 px-6 py-2"
          >
            Details
          </Link>
        </div>

        <div className="mt-3 flex gap-2">
          {slides.map((sl, n) => (
            <button
              key={sl.type}
              onClick={() => setI(n)}
              aria-label={`Show ${sl.title}`}
              className={`h-1 rounded-full transition-all ${
                n === i ? `w-10 ${st.dot}` : "w-6 bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Hero;
