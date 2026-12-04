import { useEffect, useState } from "react";

export const ROUTES = ["inicio", "pokedex", "competitivo", "simulador"];

function readRoute() {
  const hash = window.location.hash.slice(1);
  return ROUTES.includes(hash) ? hash : "inicio";
}

// Navegação entre telas pelo hash da URL (#pokedex, #simulador...)
export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}
