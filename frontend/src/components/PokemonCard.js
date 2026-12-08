// Props: pokemon, isFavorite (boolean), onToggleFavorite(pokemon)
export default function PokemonCard({ pokemon, isFavorite, onToggleFavorite }) {
  const { displayName, types, image, description } = pokemon;

  return (
    <article className="row">
      <div className="img">
        {image ? <img src={image} alt={displayName} loading="lazy" /> : <span>IMG</span>}
      </div>
      <div>
        <h3>{displayName}</h3>
        <small>{types.join(" / ")}</small>
        <p>{description}</p>
      </div>
      <div className="acts">
        <a className="mini link" href="#competitivo">Ficha competitiva</a>
        <button
          className={`mini${isFavorite ? " on" : ""}`}
          type="button"
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite(pokemon)}
        >
          {isFavorite ? "Favorito" : "Favoritar"}
        </button>
      </div>
    </article>
  );
}
