import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import MovieDetails from "./pages/MovieDetails";
import SeriesDetails from "./pages/SeriesDetails";
import AnimeDetails from "./pages/AnimeDetails";
import MangaDetails from "./pages/MangaDetails";
import GameDetails from "./pages/GameDetails";
import MyList from "./pages/MyList";
import Browse from "./components/Browse";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Backdrop from "./components/Backdrop";
import ScrollToTop from "./components/ScrollToTop";
import { SECTIONS } from "./sections";

function App() {
  return (
    <>
      <Backdrop />
      <ScrollToTop />
      <Nav />
      <main className="pb-20 md:pb-0 md:pl-28">
        <Routes>
          <Route path="/" element={<Home />} />

          {/* the key makes each section start with its own tabs and filters */}
          <Route
            path="/movies"
            element={<Browse key="movies" config={SECTIONS.movies} />}
          />
          <Route
            path="/series"
            element={<Browse key="series" config={SECTIONS.series} />}
          />
          <Route
            path="/anime"
            element={<Browse key="anime" config={SECTIONS.anime} />}
          />
          <Route
            path="/manga"
            element={<Browse key="manga" config={SECTIONS.manga} />}
          />
          <Route
            path="/manhwa"
            element={<Browse key="manhwa" config={SECTIONS.manhwa} />}
          />
          <Route
            path="/manhua"
            element={<Browse key="manhua" config={SECTIONS.manhua} />}
          />
          <Route
            path="/games"
            element={<Browse key="games" config={SECTIONS.games} />}
          />

          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route path="/series/:id" element={<SeriesDetails />} />
          <Route path="/anime/:id" element={<AnimeDetails />} />
          <Route path="/manga/:id" element={<MangaDetails />} />
          <Route path="/game/:id" element={<GameDetails />} />
          <Route path="/list" element={<MyList />} />
        </Routes>
        <Footer />
      </main>
    </>
  );
}

export default App;
