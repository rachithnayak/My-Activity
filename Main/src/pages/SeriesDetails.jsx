import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getSeriesById } from "../api/tmdb";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";

function SeriesDetails() {
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    getSeriesById(id)
      .then(setShow)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="p-4">Could not load series: {error}</p>;
  if (!show) return <p className="p-4">Loading...</p>;

  return (
    <div className="relative min-h-screen">
      {show.backdrop && (
        <>
          <img
            className="absolute inset-0 h-112 w-full object-cover opacity-30"
            src={`https://image.tmdb.org/t/p/w1280${show.backdrop}`}
            alt=""
          />
          <div className="absolute inset-0 h-112 bg-linear-to-b from-transparent to-[#0a0508]" />
        </>
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback="/series" />

        <div className="mt-4 flex flex-col gap-6 md:flex-row">
          <img
            className="w-56 rounded-2xl border border-white/10 shadow-2xl shadow-red-900/40 md:w-72"
            src={`https://image.tmdb.org/t/p/w500${show.poster}`}
            alt={show.title}
          />

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{show.title}</h1>
            <p className="mt-2">
              {show.year}
              {show.seasons && ` • ${show.seasons} seasons`}
              {show.episodes && ` • ${show.episodes} episodes`}
              {show.rating > 0 && ` • ⭐ ${show.rating.toFixed(1)}`}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {show.genres.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs"
                >
                  {g.name}
                </span>
              ))}
            </div>

            <p className="mt-4">{show.overview}</p>

            {isInList(show.id, "series") ? (
              <button
                className="mt-4 rounded-full border px-6 py-2"
                onClick={() => removeItem(show.id, "series")}
              >
                ✓ In your list (Remove)
              </button>
            ) : (
              <button
                className={`mt-4 rounded-full px-6 py-2 text-white ${accent.series}`}
                onClick={() =>
                  addItem({
                    id: show.id,
                    title: show.title,
                    poster: show.poster,
                    type: "series",
                    rating: show.rating,
                  })
                }
              >
                + Add to List
              </button>
            )}

            {show.trailer ? (
              <iframe
                className="mt-6 aspect-video w-full rounded-lg"
                src={`https://www.youtube.com/embed/${show.trailer}`}
                title="Trailer"
                allowFullScreen
              />
            ) : (
              <p className="mt-6">No trailer available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SeriesDetails;
