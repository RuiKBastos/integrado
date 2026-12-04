import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import NavBar from "./components/NavBar.jsx";
import Intro from "./components/Intro.jsx";
import SpriteBackground from "./components/SpriteBackground.jsx";
import { GradientDefs } from "./components/LogoPaths.jsx";
import Home from "./pages/Home.jsx";
import Pokedex from "./pages/Pokedex.jsx";
import Competitivo from "./pages/Competitivo.jsx";
import Simulador from "./pages/Simulador.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { useTheme } from "./hooks/useTheme.js";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import { usePokemonList } from "./hooks/usePokemonList.js";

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