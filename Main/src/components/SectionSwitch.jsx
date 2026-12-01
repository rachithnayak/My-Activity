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
    <div className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur">
      {items.map((s) => {
        const Icon = ICONS[s.label];
        return (
          <NavLink
            key={s.to}
            to={s.to}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition ${
                isActive ? accent.pill : "text-gray-300 hover:text-white"
              }`
            }
          >
            {Icon && <Icon size={16} />}
            {s.label}
          </NavLink>
        );
      })}
    </div>
  );
}

export default SectionSwitch;
