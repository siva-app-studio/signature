import { useEffect, useState } from "react";
import { Mark } from "./Mark";

/** Launch: the mark draws itself, fills with IFF blue, then opens into the app. */
export function Splash() {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    document.documentElement.classList.remove("launching");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setShown(false), still ? 400 : 1760);
    return () => clearTimeout(t);
  }, []);
  if (!shown) return null;
  return (
    <div className="splash" aria-hidden="true">
      <Mark size={104} weight={2.6} />
    </div>
  );
}
