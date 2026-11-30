import { useNavigate, useLocation } from "react-router-dom";

function BackLink({ fallback = "/" }) {
  const navigate = useNavigate();
  const { key } = useLocation();

  return (
    <button
      onClick={() => (key === "default" ? navigate(fallback) : navigate(-1))}
      className="text-sm"
    >
      ← Back
    </button>
  );
}

export default BackLink;
