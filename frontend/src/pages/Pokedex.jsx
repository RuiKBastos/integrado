import PokemonCard from "../components/PokemonCard.jsx";

// Props: list (retorno de usePokemonList), query, favorites (nomes), onToggleFavorite(pokemon)
export default function Pokedex({ list, query, favorites, onToggleFavorite }) {
  const { mons, loading, error, hasMore, loadMore } = list;
  const term = query.trim().toLowerCase();
  const visible = term ? mons.filter((m) => m.name.includes(term)) : mons;

  let buttonLabel = "Carregar mais";
  if (loading) buttonLabel = "Carregando...";
  else if (error) buttonLabel = "Tentar novamente";
  else if (!hasMore) buttonLabel = "Fim da Pokedex";

  return (
    <section className="view on" id="v-pokedex">
      <h1>Pokedex</h1>

      {error && (
        <p className="feedback box" role="alert">
          Não foi possível carregar a lista do backend. Exibindo Pokémon de exemplo.
        </p>
      )}

      <div className="dex">
        {visible.map((pokemon) => (
          <PokemonCard
            key={pokemon.name}
            pokemon={pokemon}
            isFavorite={favorites.includes(pokemon.name)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>

      {visible.length === 0 && <p className="feedback box">Nenhum Pokémon encontrado.</p>}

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
