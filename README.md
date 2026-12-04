# POKE-BAG

Pokédex web feita com **React + JavaScript** (frontend) e **Express** (backend), consumindo a [PokéAPI](https://pokeapi.co).

## Funcionalidades

- **Início**: carrossel de notícias e lista de Pokémon favoritos (salva no `localStorage`).
- **Pokedex**: lista paginada vinda do backend, pesquisa por nome, favoritar/desfavoritar.
- **Competitivo**: cartões de estratégias.
- **Simulador**: monta equipes de 3 Pokémon (formulário com validação), salva no `localStorage`, exclui equipes e faz uma batalha simples comparando a soma dos status base.
- Tema claro/escuro, menu responsivo e abertura animada.

## Tecnologias

- React 18, Vite, JavaScript ES6+ (hooks `useState`, `useEffect`, `useCallback`, `useRef`)
- CSS3 com responsividade
- Node.js + Express 5 + CORS
- Git / GitHub

## Como executar

Requisitos: Node.js 18 ou superior.

**1. Backend**

```bash
cd backend
npm install
npm start        # http://localhost:3000
```

**2. Frontend** (em outro terminal)

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

Para apontar para outro backend, crie `frontend/.env` a partir de `frontend/.env.example`:

```
VITE_API_URL=https://sua-api.exemplo.com/api
```

Para gerar a versão de produção: `npm run build` (saída em `frontend/dist`).

## Estrutura

```
backend/
  server.js            API Express (proxy para a PokéAPI, com formatação dos dados)
frontend/
  index.html
  public/images/       imagens das notícias
  src/
    main.jsx           ponto de entrada
    App.jsx            estado global (favoritos, equipes) e roteamento por telas
    components/        peças reutilizáveis (Header, NavBar, PokemonCard, TeamForm...)
    pages/             telas: Home, Pokedex, Competitivo, Simulador
    hooks/             useLocalStorage, useHashRoute, useTheme, usePokemonList
    services/          chamadas ao backend e funções de equipe
    data/              notícias, estratégias e dados de exemplo (fallback)
    styles/style.css
```

## Persistência

- Favoritos, equipes e tema ficam no `localStorage` e continuam após atualizar a página.
- Se o backend estiver fora do ar, a Pokedex mostra Pokémon de exemplo e um aviso.
