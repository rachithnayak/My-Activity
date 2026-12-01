const KEY = import.meta.env.VITE_RAWG_KEY;
const BASE = "https://api.rawg.io/api";

const iso = (d) => d.toISOString().slice(0, 10);
const today = () => iso(new Date());
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));

const ERAS = {
  "2020s": "2020-01-01,2029-12-31",
  "2010s": "2010-01-01,2019-12-31",
  "2000s": "2000-01-01,2009-12-31",
  older: "1970-01-01,1999-12-31",
};

const toTen = (r) => (r ? Number((r * 2).toFixed(1)) : null);

function toItem(g) {
  return {
    id: g.id,
    title: g.name,
    poster: g.background_image,
    type: "game",
    rating: toTen(g.rating),
    backdrop: g.background_image,
    overview: "",
  };
}

export async function getGames({
  tab = {},
  filters = {},
  search = "",
  page = 1,
}) {
  const p = new URLSearchParams({ key: KEY, page, page_size: 18 });

  if (search) {
    p.set("search", search);
  } else {
    p.set("ordering", tab.ordering ?? "-added");

    if (filters.era) p.set("dates", ERAS[filters.era]);
    else if (tab.recent) p.set("dates", `${daysAgo(365)},${today()}`);

    // "Rating 8+" = Metacritic 80+
    if (filters.rating)
      p.set("metacritic", `${Number(filters.rating) * 10},100`);
    if (filters.genre) p.set("genres", filters.genre);
    if (filters.platform) p.set("parent_platforms", filters.platform);

    const tags = [];
    if (filters.mode) tags.push(filters.mode);
    if (filters.age === "under18") tags.push("family-friendly");
    if (filters.age === "adult") tags.push("mature");
    if (tags.length) p.set("tags", tags.join(","));
  }

  const res = await fetch(`${BASE}/games?${p}`);
  if (!res.ok) throw new Error(`RAWG error ${res.status}`);
  const json = await res.json();

  return {
    items: json.results.map(toItem),
    hasMore: Boolean(json.next),
  };
}

// used by the Home page row
export async function getPopularGames() {
  const { items } = await getGames({ tab: { ordering: "-added" } });
  return items;
}

export async function getGameById(id) {
  const res = await fetch(`${BASE}/games/${id}?key=${KEY}`);
  if (!res.ok) throw new Error(`RAWG error ${res.status}`);
  const g = await res.json();

  // RAWG puts English first, then "Español" and other languages
  const english = (g.description_raw ?? "").split(/\n\s*Español/)[0].trim();

  return {
    id: g.id,
    title: g.name,
    poster: g.background_image,
    released: g.released,
    playtime: g.playtime,
    rating: toTen(g.rating),
    description: english,
    genres: (g.genres ?? []).map((x) => x.name),
    platforms: (g.parent_platforms ?? []).map((p) => p.platform.name),
    website: g.website,
  };
}

export async function getSimilarGames(id) {
  // 1) same series (DLCs, sequels)
  const series = await fetch(`${BASE}/games/${id}/game-series?key=${KEY}`)
    .then((r) => (r.ok ? r.json() : { results: [] }))
    .catch(() => ({ results: [] }));

  let items = (series.results ?? []).map(toItem);

  // 2) not enough? fall back to popular games in the same genre
  if (items.length < 6) {
    const game = await fetch(`${BASE}/games/${id}?key=${KEY}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    const slug = game?.genres?.[0]?.slug;
    if (slug) {
      const more = await getGames({
        tab: { ordering: "-added" },
        filters: { genre: slug },
      });
      items = [...items, ...more.items];
    }
  }

  const seen = new Set();
  return items
    .filter(
      (g) =>
        g.poster && g.id !== Number(id) && !seen.has(g.id) && seen.add(g.id),
    )
    .slice(0, 12);
}

export async function getScreenshots(id) {
  const res = await fetch(`${BASE}/games/${id}/screenshots?key=${KEY}`);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.results ?? []).map((s) => s.image).slice(0, 8);
}
