# MyActivity

A media discovery and tracking app for **movies, series, anime, manga and games**. Browse live data, search and filter it, watch trailers, and save titles to a personal list.

**Live demo:** https://my-activity-gules.vercel.app/

![Home]<img width="1912" height="875" alt="image" src="https://github.com/user-attachments/assets/9df61bfc-b1b7-4db1-ae6b-d298b2102449" />



## Features

- **Seven sections** in one app: Movies, Series, Anime, Manga, Manhwa, Manhua and Games
- **Search, tabs and filters:** rating, age, genre, year, language, platform and mode
- **Load more** pagination with skeleton loaders
- **Details pages** with trailers, genres, screenshots and similar titles
- **My List:** add and remove titles, filter by type, sort by recent or A-Z
- **Back button restores** your tab, filters, loaded items and scroll position
- **Responsive:** sidebar on desktop, bottom bar on phone
- **A colour theme per section:** red for movies and series, purple for anime and manga, teal for games

## Tech stack

- React (Vite)
- Tailwind CSS
- React Router
- Context API + localStorage
- lucide-react icons
- Deployed on Vercel

## Data sources

| Section | API |
|---|---|
| Movies, Series | [TMDB](https://www.themoviedb.org) |
| Anime, Manga, Manhwa, Manhua | [Kitsu](https://kitsu.io) |
| Games | [RAWG](https://rawg.io) |

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Run it locally

```bash
git clone [your repo link]
cd [repo name]/Main
npm install
```

Create a `.env` file in `Main/` with your own free keys:

```
VITE_TMDB_KEY=your_tmdb_key
VITE_RAWG_KEY=your_rawg_key
```

Then start it:

```bash
npm run dev
```

Kitsu needs no key.

## How it's organised

```
src/
├── api/          one file per API, each converts data into the same small shape
├── components/   Card, Browse (the shared page), Hero, Nav, DetailsLayout...
├── pages/        Home, details pages, My List
├── context/      My List state + localStorage
└── sections.js   one config per section (tabs, filters, fetch function)
```

Every API file converts its data into `{ id, title, poster, type, rating }`. Because of that, one `Browse` page serves all seven sections, and an API can be swapped by editing a single file.

## Known limitations

- Your list is stored in **localStorage**, so it lives in one browser only and has no login.
- API keys are visible in the browser, because there is no backend yet. They are free keys and can be regenerated.
- Age filters depend on what each API provides, so results vary by section.

## Roadmap

- Backend with login, so lists sync across devices
- Hide API keys behind a server
- More "similar titles" data for manhwa and manhua

## Author

[Rachith Nayak] · [www.linkedin.com/in/rachith-nayak] · [[GitHub link](https://github.com/rachithnayak)]
