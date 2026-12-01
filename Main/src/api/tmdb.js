const KEY = import.meta.env.VITE_TMDB_KEY;
const BASE = "https://api.themoviedb.org/3";

const iso = (d) => d.toISOString().slice(0, 10);
const today = () => iso(new Date());
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));

const ERAS = {
  "2020s": ["2020-01-01", "2029-12-31"],
  "2010s": ["2010-01-01", "2019-12-31"],
  "2000s": ["2000-01-01", "2009-12-31"],
  older: ["1900-01-01", "1999-12-31"],
};

const backdropUrl = (path) =>
  path ? `https://image.tmdb.org/t/p/w1280${path}` : null;

function movieItem(m) {
  return {
    id: m.id,
    title: m.title,
    poster: m.poster_path,
    type: "movie",
    rating: m.vote_average,
    backdrop: backdropUrl(m.backdrop_path),
    overview: m.overview,
  };
}

function seriesItem(s) {
  return {
    id: s.id,
    title: s.name,
    poster: s.poster_path,
    type: "series",
    rating: s.vote_average,
    backdrop: backdropUrl(s.backdrop_path),
    overview: s.overview,
  };
}

async function discover(kind, { tab, filters = {}, search = "", page = 1 }) {
  const isMovie = kind === "movie";
  const dateField = isMovie ? "primary_release_date" : "first_air_date";
  const p = new URLSearchParams({ api_key: KEY, page, include_adult: "false" });
  let path;

  if (search) {
    path = `/search/${kind}`;
    p.set("query", search);
  } else {
    path = `/discover/${kind}`;

    if (tab.id === "top") {
      p.set("sort_by", "vote_average.desc");
      p.set("vote_count.gte", isMovie ? "500" : "200");
    } else {
      p.set("sort_by", "popularity.desc");
    }

    if (tab.id === "new") {
      p.set(`${dateField}.gte`, daysAgo(isMovie ? 60 : 90));
      p.set(`${dateField}.lte`, today());
    }

    if (filters.era) {
      const [from, to] = ERAS[filters.era];
      p.set(`${dateField}.gte`, from);
      p.set(`${dateField}.lte`, to);
    }

    if (filters.rating) {
      p.set("vote_average.gte", filters.rating);
      if (!p.has("vote_count.gte")) {
        p.set("vote_count.gte", isMovie ? "200" : "100");
      }
    }

    if (filters.genre) p.set("with_genres", filters.genre);
    if (filters.language) p.set("with_original_language", filters.language);

    // age ratings only exist for movies in TMDB
    if (isMovie && filters.age) {
      p.set("certification_country", "US");
      if (filters.age === "under18") p.set("certification.lte", "PG-13");
      if (filters.age === "adult") p.set("certification.gte", "R");
    }
  }

  const res = await fetch(`${BASE}${path}?${p}`);
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  const json = await res.json();
  const map = isMovie ? movieItem : seriesItem;

  return {
    items: (json.results ?? []).slice(0, 18).map(map),
    hasMore: page < Math.min(json.total_pages ?? 1, 500),
  };
}

export const getMovies = (args) => discover("movie", args);
export const getSeries = (args) => discover("tv", args);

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

export async function getSimilar(kind, id) {
  const res = await fetch(
    `${BASE}/${kind}/${id}/similar?api_key=${KEY}&page=1`,
  );
  if (!res.ok) return [];
  const json = await res.json();
  const map = kind === "movie" ? movieItem : seriesItem;
  return (json.results ?? [])
    .filter((x) => x.poster_path)
    .slice(0, 12)
    .map(map);
}
