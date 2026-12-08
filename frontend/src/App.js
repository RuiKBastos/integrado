import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.js";
import NavBar from "./components/NavBar.js";
import Intro from "./components/Intro.js";
import SpriteBackground from "./components/SpriteBackground.js";
import { GradientDefs } from "./components/LogoPaths.js";
import Home from "./pages/Home.js";
import Pokedex from "./pages/Pokedex.js";
import Competitivo from "./pages/Competitivo.js";
import Simulador from "./pages/Simulador.js";
import { useHashRoute, useTheme, useLocalStorage, usePokemonList } from "./hooks.js";

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const endIntro = useCallback(() => setIntroDone(true), []);

  const route = useHashRoute();
  const [theme, toggleTheme] = useTheme();
  const [query, setQuery] = useState("");
  const [savedFavs, setFavs] = useLocalStorage("pb-favs", []);
  const [savedTeams, setTeams] = useLocalStorage("pb-teams", []);
  const list = usePokemonList();

  // Protege contra dados salvos em formato inválido
  const favorites = Array.isArray(savedFavs) ? savedFavs : [];
  const teams = Array.isArray(savedTeams) ? savedTeams : [];

  useEffect(() => {
    document.body.classList.toggle("intro", !introDone);
  }, [introDone]);

  function toggleFavorite(pokemon) {
    setFavs((current) => {
      const atual = Array.isArray(current) ? current : [];
      return atual.includes(pokemon.name)
        ? atual.filter((n) => n !== pokemon.name)
        : [...atual, pokemon.name];
    });
  }

  return (
    <>
      <GradientDefs />
      {!introDone && <Intro onEnd={endIntro} />}
      <Header />
      <NavBar
        route={route}
        theme={theme}
        onToggleTheme={toggleTheme}
        query={query}
        onQueryChange={setQuery}
      />
      <main>
        {route === "inicio" && <Home favorites={favorites} mons={list.mons} />}
        {route === "pokedex" && (
          <Pokedex
            list={list}
            query={query}
            onQueryChange={setQuery}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
        )}
        {route === "competitivo" && <Competitivo />}
        {route === "simulador" && <Simulador mons={list.mons} teams={teams} setTeams={setTeams} />}
        <SpriteBackground />
      </main>
    </>
  );
}