import NewsCarousel from "../components/NewsCarousel.jsx";
import { news } from "../data/news.js";
import { titleCase } from "../services/api.js";

// Props: favorites (nomes), mons (Pokédex carregada)
export default function Home({ favorites, mons }) {
  const slots = [0, 1, 2].map((i) => favorites[i]);

  return (
    <section className="view on" id="v-inicio">
      <h1>Notícias do mundo Pokémon</h1>
      <NewsCarousel items={news} />

      <h2>Seus favoritos</h2>
      <div className="fav">
        <div>
          <p>
            Aqui ficam os Pokémon que você favoritar. Abra a Pokedex e use o
            botão Favoritar para montar sua lista.
          </p>
        </div>
        {slots.map((name, i) => {
          const pokemon = name && mons.find((m) => m.name === name);
          return (
            <div className="box slot" key={i}>
              {pokemon ? (
                <>
                  {pokemon.image && <img src={pokemon.image} alt={pokemon.displayName} />}
                  <span>{pokemon.displayName}</span>
                </>
              ) : (
                name && <span>{titleCase(name)}</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
