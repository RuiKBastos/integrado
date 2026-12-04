import { useEffect, useRef, useState } from "react";

const TABS = [
  { route: "inicio", label: "Início" },
  { route: "pokedex", label: "Pokedex" },
  { route: "competitivo", label: "Competitivo" },
  { route: "simulador", label: "Simulador" },
];

// Props: route, theme, onToggleTheme, query, onQueryChange
export default function NavBar({ route, theme, onToggleTheme, query, onQueryChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef(null);

  // Foca o campo assim que a pesquisa abre
  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  function handleSearchClick() {
    if (!searchOpen) {
      setSearchOpen(true);
      return;
    }
    window.location.hash = "#pokedex";
  }

  function handleChange(event) {
    onQueryChange(event.target.value);
    if (route !== "pokedex") window.location.hash = "#pokedex";
  }

  return (
    <div className={`nav${menuOpen ? " open" : ""}`}>
      <button
        className="burger"
        type="button"
        aria-label="Abrir menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <i></i><i></i><i></i>
      </button>
      <nav className="tabs" aria-label="Principal">
        {TABS.map(({ route: r, label }) => (
          <a
            key={r}
            className="tab"
            href={`#${r}`}
            aria-current={route === r ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {label}
          </a>
        ))}
      </nav>
      <button className="pill" type="button" aria-label="Alternar tema" onClick={onToggleTheme}>
        {theme === "dark" ? "Claro" : "Escuro"}
      </button>
      <form
        className={`search${searchOpen ? " open" : ""}`}
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          window.location.hash = "#pokedex";
        }}
      >
        <input
          ref={inputRef}
          type="search"
          placeholder="Nome do Pokémon"
          aria-label="Pesquisar na Pokedex"
          value={query}
          onChange={handleChange}
        />
        <button className="pill" type="button" onClick={handleSearchClick}>
          Pesquisar
        </button>
      </form>
    </div>
  );
}
