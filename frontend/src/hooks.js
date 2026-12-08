import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPokemonPage } from "./api.js";
import { fallbackMons } from "./data.js";

// useState que se mantém salvo no localStorage (persistência após atualizar a página)
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* localStorage indisponível: segue só em memória */
    }
  }, [key, value]);

  return [value, setValue];
}


export function useTheme() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [theme, setTheme] = useLocalStorage("pb-theme", prefersDark ? "dark" : "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return [theme, toggleTheme];
}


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


const PAGE_SIZE = 20;

// Carrega a Pokédex em páginas a partir do backend
export function usePokemonList() {
  const [mons, setMons] = useState(fallbackMons);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    try {
      const data = await fetchPokemonPage(PAGE_SIZE, nextOffset);
      const offsetAfter = nextOffset + data.results.length;
      setMons((current) => {
        const base = nextOffset === 0 ? [] : current;
        const known = new Set(base.map((m) => m.name));
        return [...base, ...data.results.filter((m) => !known.has(m.name))];
      });
      setNextOffset(offsetAfter);
      setHasMore(data.results.length > 0 && offsetAfter < data.count);
    } catch (err) {
      console.error("Falha ao carregar Pokémon:", err);
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [nextOffset]);

  useEffect(() => {
    loadMore();
    // carrega a primeira página uma única vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { mons, loading, error, hasMore, loadMore };
}
