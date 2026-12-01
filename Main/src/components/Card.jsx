import { useState } from "react";
import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";

function Card({ item }) {
  const [broken, setBroken] = useState(false);

  const src = !item.poster
    ? null
    : item.poster.startsWith("http")
      ? item.poster
      : `https://image.tmdb.org/t/p/w500${item.poster}`;
  const path = item.type === "movie" ? "movies" : item.type;

  return (
    <Link to={`/${path}/${item.id}`} className="group block">
      <div className="relative overflow-hidden rounded-xl border border-white/10">
        {src && !broken ? (
          <img
            className="aspect-2/3 w-full object-cover transition group-hover:scale-105"
            src={src}
            alt={item.title}
            loading="lazy"
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="flex aspect-2/3 w-full flex-col items-center justify-center gap-2 bg-white/5 p-3 text-center text-xs text-gray-400">
            <ImageOff size={28} />
            <span className="line-clamp-3">{item.title}</span>
          </div>
        )}

        {item.rating > 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs">
            ⭐ {Number(item.rating).toFixed(1)}
          </span>
        )}
      </div>
      <p className="mt-2 truncate text-sm">{item.title}</p>
    </Link>
  );
}

export default Card;