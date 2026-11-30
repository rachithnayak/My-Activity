const KEY = import.meta.env.VITE_TMDB_KEY;
const BASE = "https://api.themoviedb.org/3";

function toItem(s) {
  return {
    id: s.id,
    title: s.name, // TV shows use "name", movies use "title"
    poster: s.poster_path,
    type: "series",
    rating: s.vote_average,
    backdrop: s.backdrop_path
      ? `https://image.tmdb.org/t/p/w1280${s.backdrop_path}`
      : null,
    overview: s.overview,
  };
}

export async function getSeries({ list = "popular", search = "", page = 1 }) {
  const url = search
    ? `${BASE}/search/tv?api_key=${KEY}&query=${encodeURIComponent(search)}&page=${page}`
    : `${BASE}/tv/${list}?api_key=${KEY}&page=${page}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  const json = await res.json();

  return {
    items: (json.results ?? []).map(toItem),
    hasMore: page < (json.total_pages ?? 1),
  };
}

export async function getSeriesById(id) {
  const res = await fetch(`${BASE}/tv/${id}?api_key=${KEY}`);
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  const s = await res.json();

  const vids = await fetch(`${BASE}/tv/${id}/videos?api_key=${KEY}`)
    .then((r) => r.json())
    .catch(() => ({ results: [] }));
  const trailer = (vids.results ?? []).find(
    (v) => v.site === "YouTube" && v.type === "Trailer",
  );

  return {
    id: s.id,
    title: s.name,
    poster: s.poster_path,
    backdrop: s.backdrop_path,
    year: s.first_air_date?.slice(0, 4),
    seasons: s.number_of_seasons,
    episodes: s.number_of_episodes,
    rating: s.vote_average,
    genres: s.genres ?? [],
    overview: s.overview,
    trailer: trailer ? trailer.key : null,
  };
}
