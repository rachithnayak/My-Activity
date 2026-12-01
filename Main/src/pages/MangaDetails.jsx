import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getMangaById, getSimilarKitsu } from "../api/jikan";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import DetailsLayout from "../components/DetailsLayout";
import { DetailsSkeleton } from "../components/Skeleton";
import ExpandableText from "../components/ExpandableText";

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
    <DetailsLayout
      back="/manga"
      backdrop={manga.poster}
      blur
      poster={manga.poster}
      posterAlt={manga.title}
      glow="shadow-purple-900/40"
      bar="bg-purple-600"
      link="text-purple-400"
      similar={similar}
      similarTitle="Similar manga"
      similarTo="/manga"
    >
      <h1 className="text-4xl font-bold md:text-5xl">{manga.title}</h1>
      <p className="mt-3 text-gray-300">
        {manga.year}
        {manga.chapters && ` • ${manga.chapters} chapters`}
        {manga.rating && ` • ⭐ ${manga.rating}`}
      </p>

      <ExpandableText>
        {manga.synopsis || "No description available."}
      </ExpandableText>

      <div className="mt-8">
        {isInList(manga.id, "manga") ? (
          <button
            className="rounded-full border px-8 py-3"
            onClick={() => removeItem(manga.id, "manga")}
          >
            ✓ In your list (Remove)
          </button>
        ) : (
          <button
            className={`rounded-full px-8 py-3 text-white ${accent.manga}`}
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
    </DetailsLayout>
  );
}

export default MangaDetails;
