import { Link, useLocation } from "react-router-dom";
import { Home, Clapperboard, Moon, Gamepad2, Bookmark } from "lucide-react";
import { useList } from "../context/ListContext";

const groups = [
  { to: "/", label: "Home", Icon: Home, color: "text-white", exact: true },
  {
    to: "/movies",
    label: "Movies",
    Icon: Clapperboard,
    color: "text-red-400",
    pill: "bg-red-600 text-white",
    match: ["/movies", "/series"],
    children: [
      { to: "/movies", label: "Movies" },
      { to: "/series", label: "Series" },
    ],
  },
  {
    to: "/anime",
    label: "Anime",
    Icon: Moon,
    color: "text-purple-400",
    pill: "bg-purple-600 text-white",
    match: ["/anime", "/manga", "/manhwa", "/manhua"],
    children: [
      { to: "/anime", label: "Anime" },
      { to: "/manga", label: "Manga" },
      { to: "/manhwa", label: "Manhwa" },
      { to: "/manhua", label: "Manhua" },
    ],
  },
  {
    to: "/games",
    label: "Games",
    Icon: Gamepad2,
    color: "text-teal-400",
    match: ["/game"],
  },
  {
    to: "/list",
    label: "My List",
    Icon: Bookmark,
    color: "text-white",
    match: ["/list"],
  },
];

function Nav() {
  const { list } = useList();
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-10 flex justify-around border-t border-white/10 bg-black/60 px-2 py-2 text-white backdrop-blur
                 md:top-0 md:right-auto md:w-28 md:flex-col md:items-stretch md:justify-start md:gap-3 md:overflow-y-auto md:border-r md:border-t-0 md:px-3 md:py-6"
    >
      <div className="mb-4 hidden flex-col items-center gap-1 text-red-500 md:flex">
        <span className="text-3xl leading-none">✦</span>
        <span className="text-[10px] font-semibold tracking-widest text-white">
          MY ACTIVITY
        </span>
      </div>

      {groups.map((g) => {
        const active = g.exact
          ? pathname === "/"
          : g.match.some((p) => pathname.startsWith(p));
        const open = active && g.children;

        return (
          <div
            key={g.to}
            className={`flex flex-col ${
              open
                ? "md:rounded-2xl md:border md:border-white/10 md:bg-white/5 md:p-1"
                : ""
            }`}
          >
            <Link
              to={g.to}
              className={`relative flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs transition ${
                active
                  ? `font-semibold ${g.color} ${open ? "bg-white/10 md:bg-transparent" : "bg-white/10"}`
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <g.Icon size={22} />
              <span>{g.label}</span>

              {g.to === "/list" && list.length > 0 && (
                <span className="absolute right-1 top-0 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
                  {list.length}
                </span>
              )}
            </Link>

            {/* sub-links: desktop only, centered pills inside the card */}
            {open && (
              <div className="hidden flex-col gap-1 pb-1 md:flex">
                {g.children.map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className={`rounded-full px-2 py-1.5 text-center text-xs transition ${
                      pathname.startsWith(c.to)
                        ? `font-semibold ${g.pill}`
                        : "text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default Nav;
