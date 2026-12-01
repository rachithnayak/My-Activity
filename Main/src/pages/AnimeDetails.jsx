import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getAnimeById, getSimilarKitsu } from "../api/kitsu";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import DetailsLayout from "../components/DetailsLayout";
import { DetailsSkeleton } from "../components/Skeleton";
import ExpandableText from "../components/ExpandableText";

function AnimeDetails() {
  const { id } = useParams();
  const [anime, setAnime] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setAnime(null);
    setError(null);
    getAnimeById(id)
      .then(setAnime)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    setSimilar([]);
    getSimilarKitsu("anime", id)
      .then(setSimilar)
      .catch(() => setSimilar([]));
  }, [id]);

  if (error)
    return (
      <div className="p-4 md:p-8">
        <BackLink fallback="/anime" />
        <p className="mt-4">Could not load this anime: {error}</p>
      </div>
    );
  if (!anime) return <DetailsSkeleton />;

  return (
    <DetailsLayout
      back="/anime"
      backdrop={anime.poster}
      blur
      poster={anime.poster}
      posterAlt={anime.title}
      glow="shadow-purple-900/40"
      bar="bg-purple-600"
      link="text-purple-400"
      trailer={anime.trailer}
      similar={similar}
      similarTitle="Similar anime"
      similarTo="/anime"
    >
      <h1 className="text-4xl font-bold md:text-5xl">{anime.title}</h1>
      <p className="mt-3 text-gray-300">
        {anime.year}
        {anime.episodes && ` • ${anime.episodes} episodes`}
        {anime.rating && ` • ⭐ ${anime.rating}`}
      </p>

      <ExpandableText>
        {anime.synopsis || "No description available."}
      </ExpandableText>

      <div className="mt-8">
        {isInList(anime.id, "anime") ? (
          <button
            className="rounded-full border px-8 py-3"
            onClick={() => removeItem(anime.id, "anime")}
          >
            ✓ In your list (Remove)
          </button>
        ) : (
          <button
            className={`rounded-full px-8 py-3 text-white ${accent.anime}`}
            onClick={() =>
              addItem({
                id: anime.id,
                title: anime.title,
                poster: anime.poster,
                type: "anime",
                rating: anime.rating,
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

export default AnimeDetails;
