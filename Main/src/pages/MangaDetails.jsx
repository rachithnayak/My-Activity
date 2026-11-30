import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getMangaById } from "../api/jikan";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";

function MangaDetails() {
  const { id } = useParams();
  const [manga, setManga] = useState(null);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    getMangaById(id)
      .then(setManga)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="p-4">Could not load manga: {error}</p>;
  if (!manga) return <p className="p-4">Loading...</p>;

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
          <img
            className="w-56 rounded-2xl border border-white/10 shadow-2xl shadow-purple-900/40 md:w-72"
            src={manga.poster}
            alt={manga.title}
          />

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{manga.title}</h1>
            <p className="mt-2">
              {manga.year}
              {manga.chapters && ` • ${manga.chapters} chapters`}
              {manga.rating && ` • ⭐ ${manga.rating}`}
            </p>

            <p className="mt-4">{manga.synopsis}</p>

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
      </div>
    </div>
  );
}

export default MangaDetails;
