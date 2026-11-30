import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if (type !== "POP") window.scrollTo(0, 0); // new page = start at top
  }, [pathname, type]);

  return null;
}

export default ScrollToTop;
