import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import { DetailsSkeleton } from "../components/Skeleton";
import { getSimilar } from "../api/tmdb";
import SectionTitle from "../components/SectionTitle";
import Row from "../components/Row";

const KEY = import.meta.env.VITE_TMDB_KEY;

function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [trailer, setTrailer] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState(null);
  const { addItem, removeItem, isInList } = useList();

  useEffect(() => {
    setMovie(null);
    setError(null);
    fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${KEY}`)
      .then((r) => {
        if (!r.ok) throw new Error(`TMDB error ${r.status}`);
        return r.json();
      })
      .then(setMovie)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    setTrailer(null);
    fetch(`https://api.themoviedb.org/3/movie/${id}/videos?api_key=${KEY}`)
      .then((r) => (r.ok ? r.json() : { results: [] }))
      .then((data) => {
        const found = (data.results ?? []).find(
          (v) => v.site === "YouTube" && v.type === "Trailer",
        );
        setTrailer(found ? found.key : null);
      })
      .catch(() => setTrailer(null));
  }, [id]);

  useEffect(() => {
    setSimilar([]);
    getSimilar("movie", id)
      .then(setSimilar)
      .catch(() => setSimilar([]));
  }, [id]);

  if (error)
    return (
      <div className="p-4 md:p-8">
        <BackLink fallback="/movies" />
        <p className="mt-4">Could not load this movie: {error}</p>
      </div>
    );
  if (!movie) return <DetailsSkeleton />;

  return (
    <div className="relative min-h-screen">
      {movie.backdrop_path && (
        <>
          <img
            className="absolute inset-0 h-112 w-full object-cover opacity-30"
            src={`https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`}
            alt=""
          />
          <div className="absolute inset-0 h-112 bg-linear-to-b from-transparent to-[#0a0508]" />
        </>
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback="/movies" />

        <div className="mt-4 flex flex-col gap-6 md:flex-row">
          {movie.poster_path ? (
            <img
              className="w-56 self-start rounded-2xl border border-white/10 shadow-2xl shadow-red-900/40 md:w-72"
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
            />
          ) : (
            <div className="flex aspect-2/3 w-56 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-gray-400 md:w-72">
              No poster
            </div>
          )}

          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold">{movie.title}</h1>
            <p className="mt-2">
              {movie.release_date?.slice(0, 4)}
              {movie.runtime > 0 && ` • ${movie.runtime} min`}
              {movie.vote_average > 0 &&
                ` • ⭐ ${movie.vote_average.toFixed(1)}`}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {movie.genres?.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs"
                >
                  {g.name}
                </span>
              ))}
            </div>

            <p className="mt-4">
              {movie.overview || "No description available."}
            </p>

            {isInList(movie.id, "movie") ? (
              <button
                className="mt-4 rounded-full border px-6 py-2"
                onClick={() => removeItem(movie.id, "movie")}
              >
                ✓ In your list (Remove)
              </button>
            ) : (
              <button
                className={`mt-4 rounded-full px-6 py-2 text-white ${accent.movie}`}
                onClick={() =>
                  addItem({
                    id: movie.id,
                    title: movie.title,
                    poster: movie.poster_path,
                    type: "movie",
                    rating: movie.vote_average,
                  })
                }
              >
                + Add to List
              </button>
            )}

            {trailer && (
              <div className="mt-8">
                <SectionTitle>Trailer</SectionTitle>
                <iframe
                  className="aspect-video w-full rounded-2xl border border-white/10"
                  src={`https://www.youtube.com/embed/${trailer}`}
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
              title="Similar movies"
              seeAllTo="/movies"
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

export default MovieDetails;
