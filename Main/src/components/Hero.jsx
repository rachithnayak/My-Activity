import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useList } from "../context/ListContext";

const STYLE = {
  movie: {
    label: "Movie",
    btn: "bg-red-600",
    dot: "bg-red-500",
    path: "movies",
  },
  series: {
    label: "Series",
    btn: "bg-red-600",
    dot: "bg-red-500",
    path: "series",
  },
  anime: {
    label: "Anime",
    btn: "bg-purple-600",
    dot: "bg-purple-500",
    path: "anime",
  },
  manga: {
    label: "Manga",
    btn: "bg-purple-600",
    dot: "bg-purple-500",
    path: "manga",
  },
  game: { label: "Game", btn: "bg-teal-600", dot: "bg-teal-500", path: "game" },
};

function Hero({ slides, switcher }) {
  const [i, setI] = useState(0);
  const { addItem, removeItem, isInList } = useList();
  const touch = useRef(null);

  const count = slides.length;
  const go = (n) => setI((n + count) % count);

  useEffect(() => {
    if (count < 2) return;
    const t = setTimeout(() => setI((n) => (n + 1) % count), 6000);
    return () => clearTimeout(t);
  }, [i, count]);

  function onTouchStart(e) {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  function onTouchEnd(e) {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? i + 1 : i - 1);
    }
  }

  const s = slides[i % count];
  const st = STYLE[s.type];
  const inList = isInList(s.id, s.type);

  return (
    <div
      className="group relative mb-8 h-80 touch-pan-y overflow-hidden rounded-3xl border border-white/10 md:h-112"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <img
        key={`${s.type}-${s.id}`}
        className="absolute inset-0 h-full w-full object-cover"
        src={s.backdrop}
        alt=""
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />

      {switcher && (
        <div
          className="absolute left-3 right-3 top-3 z-10 md:left-10 md:right-auto md:top-8"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          {switcher}
        </div>
      )}

      {count > 1 && (
        <>
          <button
            onClick={() => go(i - 1)}
            aria-label="Previous"
            className="absolute left-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 opacity-0 transition hover:bg-black/80 group-hover:opacity-100 md:block"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => go(i + 1)}
            aria-label="Next"
            className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 opacity-0 transition hover:bg-black/80 group-hover:opacity-100 md:block"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      <div className="relative flex h-full max-w-xl flex-col justify-end gap-2 p-5 pt-16 md:gap-3 md:p-10">
        <span className="w-fit shrink-0 rounded-full bg-black/50 px-3 py-1 text-xs">
          ⭐ Top Pick • {st.label}
        </span>

        <h2 className="line-clamp-2 shrink-0 pb-1 text-2xl font-bold leading-tight md:text-5xl">
          {s.title}
        </h2>

        {s.rating > 0 && (
          <p className="shrink-0 text-sm text-gray-300 md:text-base">
            ⭐ {Number(s.rating).toFixed(1)}
          </p>
        )}
        {s.overview && (
          <p
            className="hero-desc hidden hidden shrink-0 overflow-hidden text-sm text-gray-200 md:block"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
            }}
          >
            {s.overview}
          </p>
        )}

        <div className="mt-1 flex shrink-0 gap-3 md:mt-2">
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

        {count > 1 && (
          <div className="flex shrink-0 gap-1">
            {slides.map((sl, n) => (
              <button
                key={`${sl.type}-${sl.id}`}
                onClick={() => go(n)}
                aria-label={`Show ${sl.title}`}
                className="py-3"
              >
                <span
                  className={`block h-1 rounded-full transition-all ${
                    n === i ? `w-10 ${st.dot}` : "w-6 bg-white/30"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Hero;
