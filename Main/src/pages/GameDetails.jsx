import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getGameById, getSimilarGames } from "../api/rawg";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import { DetailsSkeleton } from "../components/Skeleton";
import SectionTitle from "../components/SectionTitle";
import Row from "../components/Row";

function GameDetails() {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setGame(null);
    setError(null);
    getGameById(id)
      .then(setGame)
      .catch((err) => setError(err.message));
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

  return (
    <div className="relative min-h-screen">
      {game.poster && (
        <>
          <img
            className="absolute inset-0 h-112 w-full object-cover opacity-30"
            src={game.poster}
            alt=""
          />
          <div className="absolute inset-0 h-112 bg-linear-to-b from-transparent to-[#0a0508]" />
        </>
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback="/games" />

        <div className="mt-4 max-w-3xl">
          <h1 className="text-4xl font-bold">{game.title}</h1>
          <p className="mt-2">
            {game.released}
            {game.playtime > 0 && ` • ~${game.playtime} hrs`}
            {game.rating > 0 && ` • ⭐ ${game.rating}`}
          </p>

          <p className="mt-4 whitespace-pre-line">
            {game.description || "No description available."}
          </p>

          {isInList(game.id, "game") ? (
            <button
              className="mt-4 rounded-full border px-6 py-2"
              onClick={() => removeItem(game.id, "game")}
            >
              ✓ In your list (Remove)
            </button>
          ) : (
            <button
              className={`mt-4 rounded-full px-6 py-2 text-white ${accent.game}`}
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

          {game.poster && (
            <div className="mt-8">
              <SectionTitle bar="bg-teal-600">Gallery</SectionTitle>
              <img
                className="w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl shadow-teal-900/40"
                src={game.poster}
                alt={game.title}
              />
            </div>
          )}
        </div>

        {similar.length > 0 && (
          <div className="mt-10">
            <Row
              title="Similar games"
              seeAllTo="/games"
              bar="bg-teal-600"
              link="text-teal-400"
              items={similar}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default GameDetails;
