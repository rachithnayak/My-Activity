import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getMangaById, getSimilarKitsu } from "../api/jikan";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import { DetailsSkeleton } from "../components/Skeleton";
import Row from "../components/Row";

function MangaDetails() {
  const { id } = useParams();
  const [manga, setManga] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setManga(null);
    setError(null);
    getMangaById(id)
      .then(setManga)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    setSimilar([]);
    getSimilarKitsu("manga", id)
      .then(setSimilar)
      .catch(() => setSimilar([]));
  }, [id]);

  if (error)
    return (
      <div className="p-4 md:p-8">
        <BackLink fallback="/manga" />
        <p className="mt-4">Could not load this manga: {error}</p>
      </div>
    );
  if (!manga) return <DetailsSkeleton />;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {manga.poster && (
        <>
          <img
            className="absolute inset-0 h-112 w-full scale-110 object-cover opacity-30 blur-2xl"
            src={manga.poster}
            alt=""
          />
          <div className="absolute inset-0 h-112 bg-linear-to-b from-transparent to-[#0a0508]" />
        </>
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback="/manga" />

        <div className="mt-4 flex flex-col gap-6 md:flex-row">
          {manga.poster && (
            <img
              className="w-56 self-start rounded-2xl border border-white/10 shadow-2xl shadow-purple-900/40 md:w-72"
              src={manga.poster}
              alt={manga.title}
            />
          )}

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{manga.title}</h1>
            <p className="mt-2">
              {manga.year}
              {manga.chapters && ` • ${manga.chapters} chapters`}
              {manga.rating && ` • ⭐ ${manga.rating}`}
            </p>

            <p className="mt-4">
              {manga.synopsis || "No description available."}
            </p>

            {isInList(manga.id, "manga") ? (
              <button
                className="mt-4 rounded-full border px-6 py-2"
                onClick={() => removeItem(manga.id, "manga")}
              >
                ✓ In your list (Remove)
              </button>
            ) : (
              <button
                className={`mt-4 rounded-full px-6 py-2 text-white ${accent.manga}`}
                onClick={() =>
                  addItem({
                    id: manga.id,
                    title: manga.title,
                    poster: manga.poster,
                    type: "manga",
                    rating: manga.rating,
                  })
                }
              >
                + Add to List
              </button>
            )}
          </div>
        </div>

        {similar.length > 0 && (
          <div className="mt-10">
            <Row
              title="Similar manga"
              seeAllTo="/manga"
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

export default MangaDetails;
