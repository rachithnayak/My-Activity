import BackLink from "./BackLink";
import SectionTitle from "./SectionTitle";
import Row from "./Row";

function DetailsLayout({
  back,
  backdrop,
  blur = false,
  poster,
  posterAlt = "",
  wide = false, // ADD THIS
  glow = "shadow-red-900/40",
  bar = "bg-red-600",
  link = "text-red-400",
  trailer,
  gallery,
  similar = [],
  similarTitle,
  similarTo,
  children,
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* backdrop fades out smoothly, so there is no hard line */}
      {backdrop && (
        <img
          className={`absolute inset-x-0 top-0 h-136 w-full object-cover opacity-30 mask-[linear-gradient(to_bottom,black_30%,transparent)] ${
            blur ? "scale-110 blur-2xl" : ""
          }`}
          src={backdrop}
          alt=""
        />
      )}

      <div className="relative p-4 md:p-8">
        <BackLink fallback={back} />

        {/* top: poster + info */}
        <div className="mt-6 flex flex-col gap-8 md:flex-row">
          {poster && (
            <img
              className={`self-start rounded-2xl border border-white/10 object-cover shadow-2xl ${glow} ${
                wide ? "aspect-video w-full md:w-md" : "w-60 md:w-80"
              }`}
              src={poster}
              alt={posterAlt}
            />
          )}
          <div className="min-w-0 flex-1">{children}</div>
        </div>

        {/* full-width trailer */}
        {trailer && (
          <section className="mt-12">
            <SectionTitle bar={bar}>Trailer</SectionTitle>
            <iframe
              className="aspect-video w-full max-w-4xl rounded-2xl border border-white/10"
              src={`https://www.youtube.com/embed/${trailer}`}
              title="Trailer"
              allowFullScreen
            />
          </section>
        )}

        {gallery && (
          <section className="mt-12">
            <SectionTitle bar={bar}>Gallery</SectionTitle>
            {gallery}
          </section>
        )}

        {similar.length > 0 && (
          <section className="mt-12">
            <Row
              title={similarTitle}
              seeAllTo={similarTo}
              bar={bar}
              link={link}
              items={similar}
            />
          </section>
        )}
      </div>
    </div>
  );
}

export default DetailsLayout;
