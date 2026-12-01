import { useState } from "react";

function ExpandableText({ children, color = "text-purple-400" }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-6 max-w-3xl">
      <p
        className={`whitespace-pre-line text-base leading-relaxed text-gray-200 md:text-lg ${
          open ? "" : "line-clamp-5 md:line-clamp-none"
        }`}
      >
        {children}
      </p>
      <button
        onClick={() => setOpen(!open)}
        className={`mt-2 text-sm hover:underline md:hidden ${color}`}
      >
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}

export default ExpandableText;
