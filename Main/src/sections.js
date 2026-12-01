import { getMovies, getSeries } from "./api/tmdb";
import { getKitsuList } from "./api/kitsu";
import { getGames } from "./api/rawg";

const RED = { pill: "bg-red-600 text-white", btn: "bg-red-600 text-white" };
const PURPLE = {
  pill: "bg-purple-600 text-white",
  btn: "bg-purple-600 text-white",
};
const TEAL = { pill: "bg-teal-600 text-white", btn: "bg-teal-600 text-white" };

const any = (label) => ({ value: "", label });
const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const genre = (pairs) => ({
  key: "genre",
  options: [any("Any genre"), ...opts(pairs)],
});

const RATING = {
  key: "rating",
  options: [
    any("Any rating"),
    ...opts([
      ["8", "Rating 8+"],
      ["7", "Rating 7+"],
      ["6", "Rating 6+"],
    ]),
  ],
};
const AGE = {
  key: "age",
  options: [
    any("Any age"),
    ...opts([
      ["under18", "Under 18"],
      ["adult", "18+ only"],
    ]),
  ],
};
const ERA = {
  key: "era",
  options: [
    any("Any year"),
    ...opts([
      ["2020s", "2020s"],
      ["2010s", "2010s"],
      ["2000s", "2000s"],
      ["older", "Before 2000"],
    ]),
  ],
};
const LANGUAGE = {
  key: "language",
  options: [
    any("Any language"),
    ...opts([
      ["en", "English"],
      ["hi", "Hindi"],
      ["kn", "Kannada"],
      ["ta", "Tamil"],
      ["te", "Telugu"],
      ["ko", "Korean"],
      ["ja", "Japanese"],
    ]),
  ],
};
const PLATFORM = {
  key: "platform",
  options: [
    any("Any platform"),
    ...opts([
      ["1", "PC"],
      ["2", "PlayStation"],
      ["3", "Xbox"],
      ["7", "Switch"],
    ]),
  ],
};
const MODE = {
  key: "mode",
  options: [
    any("Any mode"),
    ...opts([
      ["free-to-play", "Free to play"],
      ["co-op", "Co-op"],
      ["singleplayer", "Singleplayer"],
      ["multiplayer", "Multiplayer"],
    ]),
  ],
};

const MOVIE_GENRES = [
  ["28", "Action"],
  ["12", "Adventure"],
  ["16", "Animation"],
  ["35", "Comedy"],
  ["80", "Crime"],
  ["18", "Drama"],
  ["14", "Fantasy"],
  ["27", "Horror"],
  ["9648", "Mystery"],
  ["10749", "Romance"],
  ["878", "Sci-Fi"],
  ["53", "Thriller"],
];
const TV_GENRES = [
  ["10759", "Action & Adventure"],
  ["16", "Animation"],
  ["35", "Comedy"],
  ["80", "Crime"],
  ["18", "Drama"],
  ["9648", "Mystery"],
  ["10765", "Sci-Fi & Fantasy"],
];
const KITSU_GENRES = [
  ["action", "Action"],
  ["adventure", "Adventure"],
  ["comedy", "Comedy"],
  ["drama", "Drama"],
  ["fantasy", "Fantasy"],
  ["horror", "Horror"],
  ["romance", "Romance"],
  ["science-fiction", "Sci-Fi"],
];
const GAME_GENRES = [
  ["action", "Action"],
  ["adventure", "Adventure"],
  ["role-playing-games-rpg", "RPG"],
  ["shooter", "Shooter"],
  ["strategy", "Strategy"],
  ["puzzle", "Puzzle"],
  ["racing", "Racing"],
  ["sports", "Sports"],
  ["indie", "Indie"],
];

const BASIC_TABS = [
  { id: "popular", label: "Popular" },
  { id: "top", label: "Top Rated" },
  { id: "new", label: "New" },
];
const ANIME_TABS = [
  { id: "popular", label: "Popular", sort: "popularityRank" },
  { id: "top", label: "Top Rated", sort: "ratingRank" },
  {
    id: "airing",
    label: "Airing Now",
    sort: "popularityRank",
    status: "current",
  },
];
const MANGA_TABS = [
  { id: "popular", label: "Popular", sort: "popularityRank" },
  { id: "top", label: "Top Rated", sort: "ratingRank" },
  {
    id: "new",
    label: "New Arrivals",
    sort: "-startDate",
    status: "current,finished",
    recent: true,
  },
];
const GAME_TABS = [
  { id: "popular", label: "Popular", ordering: "-added" },
  { id: "top", label: "Top Rated", ordering: "-rating" },
  { id: "new", label: "New", ordering: "-released", recent: true },
];

const MOVIE_SWITCH = [
  { to: "/movies", label: "Movies" },
  { to: "/series", label: "Series" },
];
const ANIME_SWITCH = [
  { to: "/anime", label: "Anime" },
  { to: "/manga", label: "Manga" },
  { to: "/manhwa", label: "Manhwa" },
  { to: "/manhua", label: "Manhua" },
];

const kitsu =
  (type, subtype = "") =>
  ({ tab, filters, search, page }) =>
    getKitsuList({
      type,
      subtype,
      sort: tab.sort,
      status: tab.status,
      recent: tab.recent,
      filters,
      search,
      page,
    });

const ANIME_FILTERS = [RATING, AGE, genre(KITSU_GENRES), ERA];
const MANGA_FILTERS = [RATING, genre(KITSU_GENRES), ERA];

export const SECTIONS = {
  movies: {
    key: "movies",
    path: "/movies",
    title: "Movies",
    subtitle: "Find your next favourite.",
    accent: RED,
    switcher: MOVIE_SWITCH,
    tabs: BASIC_TABS,
    filters: [RATING, AGE, genre(MOVIE_GENRES), ERA, LANGUAGE],
    fetchPage: getMovies,
    hero: true,
    heroTab: BASIC_TABS[2],
  },
  series: {
    key: "series",
    path: "/series",
    title: "Series",
    subtitle: "Find your next binge.",
    accent: RED,
    switcher: MOVIE_SWITCH,
    tabs: BASIC_TABS,
    filters: [RATING, genre(TV_GENRES), ERA, LANGUAGE],
    fetchPage: getSeries,
    hero: true,
    heroTab: BASIC_TABS[2],
  },
  anime: {
    key: "anime",
    path: "/anime",
    title: "Anime",
    subtitle: "Discover your next anime.",
    accent: PURPLE,
    switcher: ANIME_SWITCH,
    tabs: ANIME_TABS,
    filters: ANIME_FILTERS,
    fetchPage: kitsu("anime"),
    hero: true,
    heroTab: BASIC_TABS[2],
  },
  manga: {
    key: "manga",
    path: "/manga",
    title: "Manga",
    subtitle: "Discover your next manga.",
    accent: PURPLE,
    switcher: ANIME_SWITCH,
    tabs: MANGA_TABS,
    filters: MANGA_FILTERS,
    fetchPage: kitsu("manga", "manga"),
  },
  manhwa: {
    key: "manhwa",
    path: "/manhwa",
    title: "Manhwa",
    subtitle: "Korean comics worth reading.",
    accent: PURPLE,
    switcher: ANIME_SWITCH,
    tabs: MANGA_TABS,
    filters: MANGA_FILTERS,
    fetchPage: kitsu("manga", "manhwa"),
  },
  manhua: {
    key: "manhua",
    path: "/manhua",
    title: "Manhua",
    subtitle: "Chinese comics worth reading.",
    accent: PURPLE,
    switcher: ANIME_SWITCH,
    tabs: MANGA_TABS,
    filters: MANGA_FILTERS,
    fetchPage: kitsu("manga", "manhua"),
  },
  games: {
    key: "games",
    path: "/games",
    title: "Games",
    subtitle: "Find something worth playing.",
    accent: TEAL,
    switcher: [],
    tabs: GAME_TABS,
    filters: [RATING, AGE, genre(GAME_GENRES), ERA, PLATFORM, MODE],
    fetchPage: getGames,
    pickOne: true,
    hero: true,
    heroTab: BASIC_TABS[2],
  },
};
