import { useEffect, useState } from "react";
import PokemonCard from "../components/PokemonCard.jsx";
import { fetchPokemonByName } from "../services/api.js";

// Props: list (retorno de usePokemonList), query, onQueryChange, favorites (nomes), onToggleFavorite(pokemon)
export default function Pokedex({ list, query, onQueryChange, favorites, onToggleFavorite }) {
  const { mons, loading, error, hasMore, loadMore } = list;
  const term = query.trim().toLowerCase();
  const visible = term ? mons.filter((m) => m.name.includes(term)) : mons;

  // Resultado vindo do backend quando o Pokémon ainda não foi carregado na lista
  const [remote, setRemote] = useState(null);

  useEffect(() => {
    setRemote(null);
    if (!term || visible.length > 0) return;

    const timer = setTimeout(async () => {
      try {
        setRemote(await fetchPokemonByName(term));
      } catch {
        setRemote(null);
      }
    }, 400); // espera o usuário parar de digitar

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term, visible.length]);

  const results = visible.length > 0 ? visible : remote ? [remote] : [];

  let buttonLabel = "Carregar mais";
  if (loading) buttonLabel = "Carregando...";
  else if (error) buttonLabel = "Tentar novamente";
  else if (!hasMore) buttonLabel = "Fim da Pokedex";

  return (
    <section className="view on" id="v-pokedex">
      <h1>Pokedex</h1>

      <input
        className="dex-search"
        type="search"
        placeholder="Buscar Pokémon pelo nome..."
        aria-label="Buscar Pokémon"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      {error && (
        <p className="feedback box" role="alert">
          Não foi possível carregar a lista do backend. Exibindo Pokémon de exemplo.
        </p>
      )}

      <div className="dex">
        {results.map((pokemon) => (
          <PokemonCard
            key={pokemon.name}
            pokemon={pokemon}
            isFavorite={favorites.includes(pokemon.name)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      {results.length === 0 && <p className="feedback box">Nenhum Pokémon encontrado.</p>}

      <button
        className="load-more"
        type="button"
        onClick={loadMore}
        disabled={loading || (!error && !hasMore)}
      >
        {buttonLabel}
      </button>
    </section>
  );
}