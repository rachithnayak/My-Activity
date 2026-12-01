import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getSeriesById, getSimilar } from "../api/tmdb";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import { DetailsSkeleton } from "../components/Skeleton";
import SectionTitle from "../components/SectionTitle";
import Row from "../components/Row";

function SeriesDetails() {
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setShow(null);
    setError(null);
    getSeriesById(id)
      .then(setShow)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    setSimilar([]);
    getSimilar("tv", id)
      .then(setSimilar)
      .catch(() => setSimilar([]));
  }, [id]);

  if (error)
    return (
      <div className="p-4 md:p-8">
        <BackLink fallback="/series" />
        <p className="mt-4">Could not load this series: {error}</p>
      </div>
    );
  if (!show) return <DetailsSkeleton />;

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
          {show.poster ? (
            <img
              className="w-56 self-start rounded-2xl border border-white/10 shadow-2xl shadow-red-900/40 md:w-72"
              src={`https://image.tmdb.org/t/p/w500${show.poster}`}
              alt={show.title}
            />
          ) : (
            <div className="flex aspect-2/3 w-56 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gray-400 md:w-72">
              No poster
            </div>
          )}

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{show.title}</h1>
            <p className="mt-2">
              {show.year}
              {show.seasons > 0 && ` • ${show.seasons} seasons`}
              {show.episodes > 0 && ` • ${show.episodes} episodes`}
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

            <p className="mt-4">
              {show.overview || "No description available."}
            </p>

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

            {show.trailer && (
              <div className="mt-8">
                <SectionTitle>Trailer</SectionTitle>
                <iframe
                  className="aspect-video w-full rounded-2xl border border-white/10"
                  src={`https://www.youtube.com/embed/${show.trailer}`}
                  title="Trailer"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>

        {similar.length > 0 && (
          <div className="mt-10">
            <Row
              title="Similar series"
              seeAllTo="/series"
              bar="bg-red-600"
              link="text-red-400"
              items={similar}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default SeriesDetails;
