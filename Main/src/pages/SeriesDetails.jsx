import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getSeriesById, getSimilar } from "../api/tmdb";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import DetailsLayout from "../components/DetailsLayout";
import { DetailsSkeleton } from "../components/Skeleton";
import ExpandableText from "../components/ExpandableText";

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
    <DetailsLayout
      back="/series"
      backdrop={
        show.backdrop
          ? `https://image.tmdb.org/t/p/w1280${show.backdrop}`
          : null
      }
      poster={
        show.poster ? `https://image.tmdb.org/t/p/w500${show.poster}` : null
      }
      posterAlt={show.title}
      trailer={show.trailer}
      similar={similar}
      similarTitle="Similar series"
      similarTo="/series"
    >
      <h1 className="text-4xl font-bold md:text-5xl">{show.title}</h1>
      <p className="mt-3 text-gray-300">
        {show.year}
        {show.seasons > 0 && ` • ${show.seasons} seasons`}
        {show.episodes > 0 && ` • ${show.episodes} episodes`}
        {show.rating > 0 && ` • ⭐ ${show.rating.toFixed(1)}`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {show.genres.map((g) => (
          <span
            key={g.id}
            className="rounded-full border border-white/20 px-3 py-1 text-xs"
          >
            {g.name}
          </span>
        ))}
      </div>

      <ExpandableText color="text-red-400">
        {show.overview || "No description available."}
      </ExpandableText>

      <div className="mt-8">
        {isInList(show.id, "series") ? (
          <button
            className="rounded-full border px-8 py-3"
            onClick={() => removeItem(show.id, "series")}
          >
            ✓ In your list (Remove)
          </button>
        ) : (
          <button
            className={`rounded-full px-8 py-3 text-white ${accent.series}`}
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
      </div>
    </DetailsLayout>
  );
}

export default SeriesDetails;
