import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useList } from "../context/ListContext";
import { accent } from "../theme";
import BackLink from "../components/BackLink";
import DetailsLayout from "../components/DetailsLayout";
import { DetailsSkeleton } from "../components/Skeleton";
import { getSimilar } from "../api/tmdb";
import ExpandableText from "../components/ExpandableText";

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
    <DetailsLayout
      back="/movies"
      backdrop={
        movie.backdrop_path
          ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
          : null
      }
      poster={
        movie.poster_path
          ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
          : null
      }
      posterAlt={movie.title}
      trailer={trailer}
      similar={similar}
      similarTitle="Similar movies"
      similarTo="/movies"
    >
      <h1 className="text-4xl font-bold md:text-5xl">{movie.title}</h1>

      <p className="mt-3 text-gray-300">
        {movie.release_date?.slice(0, 4)}
        {movie.runtime > 0 && ` • ${movie.runtime} min`}
        {movie.vote_average > 0 && ` • ⭐ ${movie.vote_average.toFixed(1)}`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {movie.genres?.map((g) => (
          <span
            key={g.id}
            className="rounded-full border border-white/20 px-3 py-1 text-xs"
          >
            {g.name}
          </span>
        ))}
      </div>

      <ExpandableText color="text-red-400">
        {movie.overview || "No description available."}
      </ExpandableText>

      <div className="mt-8">
        {isInList(movie.id, "movie") ? (
          <button
            className="rounded-full border px-8 py-3"
            onClick={() => removeItem(movie.id, "movie")}
          >
            ✓ In your list (Remove)
          </button>
        ) : (
          <button
            className={`rounded-full px-8 py-3 text-white ${accent.movie}`}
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
      </div>
    </DetailsLayout>
  );
}

export default MovieDetails;
