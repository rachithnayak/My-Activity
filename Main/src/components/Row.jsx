import { Link } from "react-router-dom";
import Card from "./Card";
import ScrollRow from "./ScrollRow";

function Row({
  title,
  subtitle,
  items,
  loading = false,
  error = null,
  seeAllTo,
  bar,
  link,
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`h-6 w-1 rounded ${bar}`} />
          <h2 className="font-serif text-3xl font-bold">{title}</h2>
          <span className="hidden text-sm text-gray-400 md:inline">
            {subtitle}
          </span>
        </div>
        <Link to={seeAllTo} className={`text-sm ${link}`}>
          See all →
        </Link>
      </div>

      {loading && (
        <div className="flex gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-36 shrink-0 animate-pulse md:w-44">
              <div className="aspect-[2/3] rounded-xl bg-white/10" />
              <div className="mt-2 h-3 w-3/4 rounded bg-white/10" />
            </div>
          ))}
        </div>
      )}
      {error && <p className="text-gray-400">Could not load: {error}</p>}

      <ScrollRow>
        {items.map((m) => (
          <div key={`${m.type}-${m.id}`} className="w-36 shrink-0 md:w-44">
            <Card item={m} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

export default Row;
