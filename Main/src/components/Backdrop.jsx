import { useLocation } from "react-router-dom";

const GLOWS = {
  movies: "rgba(220, 38, 38, 0.28)",
  anime: "rgba(124, 58, 237, 0.30)",
  games: "rgba(20, 184, 166, 0.25)",
};

const section =
  pathname.startsWith("/anime") || pathname.startsWith("/manga")
    ? "anime"
    : pathname.startsWith("/game")
      ? "games"
      : "movies";

function Backdrop() {
  const { pathname } = useLocation();
  const section = pathname.startsWith("/anime")
    ? "anime"
    : pathname.startsWith("/game")
      ? "games"
      : "movies";

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 transition-colors duration-500"
      style={{
        background: `radial-gradient(ellipse at top right, ${GLOWS[section]}, transparent 55%), radial-gradient(ellipse at bottom left, ${GLOWS[section]}, transparent 60%), #0a0508`,
      }}
    />
  );
}

export default Backdrop;
