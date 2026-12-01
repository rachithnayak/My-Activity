import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getGameById, getSimilarGames, getScreenshots } from "../api/rawg";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import DetailsLayout from "../components/DetailsLayout";
import { DetailsSkeleton } from "../components/Skeleton";

function GameDetails() {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [shots, setShots] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setGame(null);
    setError(null);
    setExpanded(false);
    getGameById(id)
      .then(setGame)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    setShots([]);
    getScreenshots(id)
      .then(setShots)
      .catch(() => setShots([]));
  }, [id]);

  useEffect(() => {
    setSimilar([]);
    getSimilarGames(id)
      .then(setSimilar)
      .catch(() => setSimilar([]));
  }, [id]);

  if (error)
    return (
      <div className="p-4 md:p-8">
        <BackLink fallback="/games" />
        <p className="mt-4">Could not load this game: {error}</p>
      </div>
    );
  if (!game) return <DetailsSkeleton />;

  const long = game.description.length > 450;
  const text =
    long && !expanded
      ? game.description.slice(0, 450).trimEnd() + "…"
      : game.description;

  return (
    <DetailsLayout
      back="/games"
      backdrop={game.poster}
      poster={game.poster}
      posterAlt={game.title}
      wide
      glow="shadow-teal-900/40"
      bar="bg-teal-600"
      link="text-teal-400"
      similar={similar}
      similarTitle="Similar games"
      similarTo="/games"
      gallery={
        shots.length > 0 && (
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
            {shots.map((s) => (
              <img
                key={s}
                src={s}
                alt=""
                loading="lazy"
                className="h-48 shrink-0 rounded-2xl border border-white/10 object-cover md:h-60"
              />
            ))}
          </div>
        )
      }
    >
      <h1 className="text-4xl font-bold md:text-5xl">{game.title}</h1>

      <p className="mt-3 text-gray-300">
        {game.released}
        {game.playtime > 0 && ` • ~${game.playtime} hrs`}
        {game.rating > 0 && ` • ⭐ ${game.rating}`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {[...game.genres, ...game.platforms].map((t) => (
          <span
            key={t}
            className="rounded-full border border-white/20 px-3 py-1 text-xs"
          >
            {t}
          </span>
        ))}
      </div>

      <p className="mt-6 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-gray-200">
        {text || "No description available."}
      </p>
      {long && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 text-sm text-teal-400 hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      <div className="mt-8">
        {isInList(game.id, "game") ? (
          <button
            className="rounded-full border px-8 py-3"
            onClick={() => removeItem(game.id, "game")}
          >
            ✓ In your list (Remove)
          </button>
        ) : (
          <button
            className={`rounded-full px-8 py-3 text-white ${accent.game}`}
            onClick={() =>
              addItem({
                id: game.id,
                title: game.title,
                poster: game.poster,
                type: "game",
                rating: game.rating,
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

export default GameDetails;
