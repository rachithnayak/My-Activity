import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useList } from "../context/ListContext";

const STYLE = {
  movie: { label: "Movie", btn: "bg-red-600", dot: "bg-red-500", path: "movies" },
  series: { label: "Series", btn: "bg-red-600", dot: "bg-red-500", path: "series" },
  anime: { label: "Anime", btn: "bg-purple-600", dot: "bg-purple-500", path: "anime" },
  manga: { label: "Manga", btn: "bg-purple-600", dot: "bg-purple-500", path: "manga" },
  game: { label: "Game", btn: "bg-teal-600", dot: "bg-teal-500", path: "game" },
};

function Hero({ slides, switcher }) {
  const [i, setI] = useState(0);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  const s = slides[i % slides.length];
  const st = STYLE[s.type];
  const inList = isInList(s.id, s.type);

  return (
    <div className="relative mb-8 h-72 overflow-hidden rounded-3xl border border-white/10 md:h-112">
      <img
        key={`${s.type}-${s.id}`}
        className="absolute inset-0 h-full w-full object-cover"
        src={s.backdrop}
        alt=""
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />

      {switcher && (
        <div className="absolute left-3 right-3 top-3 z-10 md:left-10 md:right-auto md:top-8">
          {switcher}
        </div>
      )}

      <div className="relative flex h-full max-w-xl flex-col justify-end gap-2 p-5 md:gap-3 md:p-10">
        <span className="w-fit rounded-full bg-black/50 px-3 py-1 text-xs">
          ⭐ Top Pick • {st.label}
        </span>
        <h2 className="line-clamp-2 text-2xl font-bold md:text-5xl">{s.title}</h2>
        {s.rating > 0 && (
          <p className="text-sm text-gray-300 md:text-base">
            ⭐ {Number(s.rating).toFixed(1)}
          </p>
        )}
        {s.overview && (
          <p className="line-clamp-3 hidden text-sm text-gray-200 md:block">
            {s.overview}
          </p>
        )}

        <div className="mt-1 flex gap-3 md:mt-2">
          {inList ? (
            <button
              className="rounded-full border px-5 py-2 text-sm md:px-6 md:text-base"
              onClick={() => removeItem(s.id, s.type)}
            >
              ✓ In your list
            </button>
          ) : (
            <button
              className={`rounded-full px-5 py-2 text-sm text-white md:px-6 md:text-base ${st.btn}`}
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
            className="rounded-full border border-white/30 px-5 py-2 text-sm md:px-6 md:text-base"
          >
            Details
          </Link>
        </div>

        {slides.length > 1 && (
          <div className="mt-2 flex gap-2 md:mt-3">
            {slides.map((sl, n) => (
              <button
                key={`${sl.type}-${sl.id}`}
                onClick={() => setI(n)}
                aria-label={`Show ${sl.title}`}
                className={`h-1 rounded-full transition-all ${
                  n === i ? `w-10 ${st.dot}` : "w-6 bg-white/30"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Hero;