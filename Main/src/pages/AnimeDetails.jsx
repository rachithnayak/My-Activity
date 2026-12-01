import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getAnimeById, getSimilarKitsu } from "../api/jikan";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import { DetailsSkeleton } from "../components/Skeleton";
import SectionTitle from "../components/SectionTitle";
import Row from "../components/Row";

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
    <div className="relative min-h-screen overflow-hidden">
      {anime.poster && (
        <>
          <img
            className="absolute inset-0 h-112 w-full scale-110 object-cover opacity-30 blur-2xl"
            src={anime.poster}
            alt=""
          />
          <div className="absolute inset-0 h-112 bg-linear-to-b from-transparent to-[#0a0508]" />
        </>
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback="/anime" />

        <div className="mt-4 flex flex-col gap-6 md:flex-row">
          {anime.poster && (
            <img
              className="w-56 self-start rounded-2xl border border-white/10 shadow-2xl shadow-purple-900/40 md:w-72"
              src={anime.poster}
              alt={anime.title}
            />
          )}

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{anime.title}</h1>
            <p className="mt-2">
              {anime.year}
              {anime.episodes && ` • ${anime.episodes} episodes`}
              {anime.rating && ` • ⭐ ${anime.rating}`}
            </p>

            <p className="mt-4">
              {anime.synopsis || "No description available."}
            </p>

            {isInList(anime.id, "anime") ? (
              <button
                className="mt-4 rounded-full border px-6 py-2"
                onClick={() => removeItem(anime.id, "anime")}
              >
                ✓ In your list (Remove)
              </button>
            ) : (
              <button
                className={`mt-4 rounded-full px-6 py-2 text-white ${accent.anime}`}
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

            {anime.trailer && (
              <div className="mt-8">
                <SectionTitle bar="bg-purple-600">Trailer</SectionTitle>
                <iframe
                  className="aspect-video w-full rounded-2xl border border-white/10"
                  src={`https://www.youtube.com/embed/${anime.trailer}`}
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
              title="Similar anime"
              seeAllTo="/anime"
              bar="bg-purple-600"
              link="text-purple-400"
              items={similar}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default AnimeDetails;
