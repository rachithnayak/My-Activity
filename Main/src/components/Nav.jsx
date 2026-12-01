import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Clapperboard,
  Tv,
  Moon,
  BookOpen,
  Book,
  Library,
  Gamepad2,
  Bookmark,
} from "lucide-react";
import { useList } from "../context/ListContext";

// each color is written out in full so Tailwind can find it
const TONES = {
  white: {
    on: "border-white/20 bg-white/10 text-white",
  },
  red: {
    on: "border-red-500/40 bg-red-600/20 text-red-300 shadow-[0_0_20px_rgba(220,38,38,0.25)]",
  },
  purple: {
    on: "border-purple-500/40 bg-purple-600/20 text-purple-300 shadow-[0_0_20px_rgba(124,58,237,0.3)]",
  },
  teal: {
    on: "border-teal-500/40 bg-teal-600/20 text-teal-300 shadow-[0_0_20px_rgba(20,184,166,0.25)]",
  },
};

const groups = [
  { to: "/", label: "Home", Icon: Home, tone: "white", exact: true },
  {
    to: "/movies",
    label: "Movies",
    Icon: Clapperboard,
    tone: "red",
    group: ["/movies", "/series"],
    children: [{ to: "/series", label: "Series", Icon: Tv }],
  },
  {
    to: "/anime",
    label: "Anime",
    Icon: Moon,
    tone: "purple",
    group: ["/anime", "/manga", "/manhwa", "/manhua"],
    children: [
      { to: "/manga", label: "Manga", Icon: BookOpen },
      { to: "/manhwa", label: "Manhwa", Icon: Book },
      { to: "/manhua", label: "Manhua", Icon: Library },
    ],
  },
  {
    to: "/games",
    label: "Games",
    Icon: Gamepad2,
    tone: "teal",
    group: ["/game"],
  },
  {
    to: "/list",
    label: "My List",
    Icon: Bookmark,
    tone: "white",
    group: ["/list"],
  },
];

function Tile({ to, label, Icon, tone, active, small, badge }) {
  return (
    <Link
      to={to}
      className={`relative flex flex-col items-center gap-1 rounded-2xl text-xs transition md:border ${
        small ? "md:py-2" : "md:py-3"
      } px-2 py-2 ${
        active
          ? TONES[tone].on
          : "border-transparent text-gray-400 hover:border-white/10 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon size={small ? 18 : 22} />
      <span>{label}</span>
      {badge > 0 && (
        <span className="absolute right-1 top-0 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}

function Nav() {
  const { list } = useList();
  const { pathname } = useLocation();
  const is = (p) => pathname === p || pathname.startsWith(p + "/");

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-10 flex justify-around border-t border-white/10 bg-black/60 px-2 py-2 text-white backdrop-blur
                 md:top-0 md:right-auto md:w-28 md:flex-col md:items-stretch md:justify-start md:gap-2 md:overflow-y-auto md:border-r md:border-t-0 md:px-3 md:py-6"
    >
      <div className="mb-4 hidden flex-col items-center gap-1 text-red-500 md:flex">
        <span className="text-3xl leading-none">✦</span>
        <span className="text-[10px] font-semibold tracking-widest text-white">
          MY ACTIVITY
        </span>
      </div>

      {groups.map((g) => {
        const inGroup = g.exact ? pathname === "/" : g.group?.some(is);
        const active = g.exact ? pathname === "/" : is(g.to);

        return (
          <div key={g.to} className="flex flex-col gap-2">
            <Tile
              to={g.to}
              label={g.label}
              Icon={g.Icon}
              tone={g.tone}
              active={active}
              badge={g.to === "/list" ? list.length : 0}
            />

            {/* extra tiles appear under the parent when you are in that section (desktop only) */}
            {inGroup &&
              g.children?.map((c) => (
                <div key={c.to} className="hidden md:block">
                  <Tile
                    to={c.to}
                    label={c.label}
                    Icon={c.Icon}
                    tone={g.tone}
                    active={is(c.to)}
                    small
                  />
                </div>
              ))}
          </div>
        );
      })}
    </nav>
  );
}

export default Nav;
