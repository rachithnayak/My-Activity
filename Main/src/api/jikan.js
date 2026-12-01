const BASE = "https://kitsu.io/api/edge";
const HEADERS = { Accept: "application/vnd.api+json" };
const THIS_YEAR = new Date().getFullYear();

const YEAR_RANGES = {
  "2020s": "2020..2029",
  "2010s": "2010..2019",
  "2000s": "2000..2009",
  older: "1960..1999",
};

// Kitsu rating is out of 100 as text ("82.5"), we want out of 10
function toRating(r) {
  return r ? Number((parseFloat(r) / 10).toFixed(1)) : null;
}

function toItem(a, type) {
  return {
    id: Number(a.id),
    title: a.attributes.canonicalTitle,
    poster: a.attributes.posterImage?.medium ?? null,
    type,
    rating: toRating(a.attributes.averageRating),
    backdrop:
      a.attributes.coverImage?.large ?? a.attributes.posterImage?.large ?? null,
    overview: a.attributes.synopsis,
  };
}

export async function getKitsuList({
  type = "anime",
  sort = "popularityRank",
  subtype = "",
  status = "",
  recent = false,
  filters = {},
  search = "",
  page = 1,
}) {
  const p = new URLSearchParams();
  p.set("page[limit]", 18);
  p.set("page[offset]", (page - 1) * 18);
  if (subtype) p.set("filter[subtype]", subtype);

  if (search) {
    p.set("filter[text]", search);
  } else {
    p.set("sort", sort);
    if (status) p.set("filter[status]", status);

    if (filters.era) p.set("filter[year]", YEAR_RANGES[filters.era]);
    else if (recent) p.set("filter[year]", `${THIS_YEAR - 1}..${THIS_YEAR}`);

    if (filters.rating) {
      p.set("filter[averageRating]", `${Number(filters.rating) * 10}..100`);
    }
    if (filters.age === "under18") p.set("filter[ageRating]", "G,PG");
    if (filters.age === "adult") p.set("filter[ageRating]", "R18");
    if (filters.genre) p.set("filter[categories]", filters.genre);
  }

  const res = await fetch(`${BASE}/${type}?${p}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`Kitsu error ${res.status}`);
  const json = await res.json();

  return {
    items: json.data.map((a) => toItem(a, type)),
    hasMore: Boolean(json.links?.next),
  };
}

// used by the Home page row
export async function getTopAnime() {
  const { items } = await getKitsuList({ type: "anime" });
  return items;
}

async function getById(type, id) {
  const res = await fetch(`${BASE}/${type}/${id}`, { headers: HEADERS });
  if (!res.ok) throw new Error(`Kitsu error ${res.status}`);
  const json = await res.json();
  const a = json.data.attributes;
  return {
    trailer: a.youtubeVideoId ?? null,
    id: Number(json.data.id),
    title: a.canonicalTitle,
    poster: a.posterImage?.large ?? a.posterImage?.medium ?? null,
    year: a.startDate?.slice(0, 4),
    episodes: a.episodeCount,
    chapters: a.chapterCount,
    rating: toRating(a.averageRating),
    synopsis: a.synopsis,
  };
}

export const getAnimeById = (id) => getById("anime", id);
export const getMangaById = (id) => getById("manga", id);
// at the bottom of the file
export async function getSimilarKitsu(type, id) {
  const cats = await fetch(`${BASE}/${type}/${id}/categories?page[limit]=3`, {
    headers: HEADERS,
  })
    .then((r) => (r.ok ? r.json() : { data: [] }))
    .catch(() => ({ data: [] }));

  const slug = cats.data?.[0]?.attributes?.slug;
  if (!slug) return [];

  const { items } = await getKitsuList({
    type,
    filters: { genre: slug },
  });
  return items.filter((x) => x.id !== Number(id) && x.poster).slice(0, 12);
}
