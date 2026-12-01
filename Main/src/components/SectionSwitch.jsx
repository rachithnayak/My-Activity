import { NavLink } from "react-router-dom";
import { Clapperboard, Tv, Moon, BookOpen, Book, Library } from "lucide-react";

const ICONS = {
  Movies: Clapperboard,
  Series: Tv,
  Anime: Moon,
  Manga: BookOpen,
  Manhwa: Book,
  Manhua: Library,
};

function SectionSwitch({ items, accent }) {
  return (
    <div className="no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur">
      {items.map((s) => {
        const Icon = ICONS[s.label];
        return (
          <NavLink
            key={s.to}
            to={s.to}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs transition md:px-4 md:text-sm ${
                isActive ? accent.pill : "text-gray-300 hover:text-white"
              }`
            }
          >
            {Icon && <Icon size={16} className="hidden md:block" />}
            {s.label}
          </NavLink>
        );
      })}
    </div>
  );
}

export default SectionSwitch;
