import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPokemonPage } from "../services/api.js";
import { fallbackMons } from "../data/fallback.js";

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
