# POKE-BAG

Pokédex interativa para jogadores de Pokémon, com busca, favoritos, fichas competitivas e um simulador de batalhas entre equipes.

Projeto final do 2º semestre do curso de **Desenvolvimento de Sistemas**.

- **Professor:** Johnny Braga de Oliveira
- **Dupla:** Pedro Laube e Rui Kojima Bastos

## Links

- Site publicado: _(colar o link do deploy)_
- Protótipo no Figma: _(colar o link do Figma)_
- Kanban: _(colar o link do quadro)_

## Sobre o projeto

Queríamos um tema de interesse da dupla e com função prática. Depois de um brainstorming, escolhemos uma Pokédex para jogadores profissionais, algo diferente dos projetos comuns da turma.

O frontend é feito em **React** e consome um backend **Express** próprio, que por sua vez busca os dados na [PokéAPI](https://pokeapi.co/).

## Funcionalidades

- **Início:** carrossel de notícias do mundo Pokémon e os 3 Pokémon favoritos do usuário.
- **Pokédex:** lista paginada (20 por vez, botão "Carregar mais"), busca por nome e botão de favoritar. Se o Pokémon não estiver carregado, a busca consulta o backend.
- **Competitivo:** cartões com estratégias de equipe.
- **Simulador:** criação de equipes de 3 Pokémon com validação, exclusão de equipes e batalha contra uma equipe pronta. O resultado (vitória, derrota ou empate) é decidido pela soma dos status base.
- **Tema claro e escuro**, lembrado entre visitas.
- **Modo offline:** se o backend estiver fora do ar, a Pokédex usa 6 Pokémon de exemplo.

## Tecnologias

| Parte | Tecnologias |
| --- | --- |
| Frontend | React 18, Vite 5, JavaScript, CSS |
| Backend | Node.js 18+, Express 5, CORS |
| Dados | PokéAPI |
| Organização | Git e GitHub, Figma, Kanban |

## Estrutura

```
.
├── backend/
│   ├── server.js            # API Express (GET /api/pokemon e /api/pokemon/:name)
│   └── package.json
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── .env.example         # URL do backend
    ├── public/images/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/      # Header, NavBar, Intro, PokemonCard, StrategyCard,
        │                    # NewsCarousel, TeamForm, SpriteBackground, LogoPaths
        ├── pages/           # Home, Pokedex, Competitivo, Simulador
        ├── hooks/           # useLocalStorage, useHashRoute, useTheme, usePokemonList
        ├── services/        # api.js (chamadas ao backend), team.js (pontuação)
        ├── data/            # fallback, notícias e estratégias
        └── styles/style.css
```

## Como executar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou superior.

### 1. Backend

```bash
cd backend
npm install
npm start
```

O servidor sobe em `http://localhost:3000`. Para testar: abra `http://localhost:3000/api/pokemon/pikachu`.

### 2. Frontend

Em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env     # no Windows: copy .env.example .env
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173`).

O arquivo `.env` define `VITE_API_URL` (padrão: `http://localhost:3000/api`). Em produção, troque pela URL do backend publicado.

### Build de produção

```bash
cd frontend
npm run build
```

Os arquivos ficam em `frontend/dist`. O `vite.config.js` usa `base: "./"`, então a pasta pode ser publicada em qualquer subcaminho, como o GitHub Pages.

## API do backend

| Rota | Descrição |
| --- | --- |
| `GET /` | Verifica se o servidor está no ar |
| `GET /api/pokemon?limit=20&offset=0` | Lista paginada de Pokémon (limite máximo de 2000) |
| `GET /api/pokemon/:name` | Dados de um Pokémon pelo nome (404 se não existir) |

Cada Pokémon retorna `id`, `name`, `displayName`, `types`, `total` (soma dos status base) e `image`.

## Conceitos de React aplicados

- Componentes reutilizáveis com **props**
- **useState**, **useEffect**, **useCallback** e **useRef**
- Hooks personalizados
- Renderização de listas com `map`, `filter` e `find`
- Formulário controlado com validação (nome de 3 a 24 caracteres e exatamente 3 Pokémon)
- Persistência com **localStorage**: favoritos, equipes e tema
- Navegação entre telas pelo hash da URL (`#pokedex`, `#simulador`)

## Git e organização

Repositório: [github.com/RuiKBastos/integrado](https://github.com/RuiKBastos/integrado)

- `main`: versão estável
- `rui`: migração do frontend para React
- `pedro`: backend e analisador de equipes (tipos e fraquezas), ainda não integrado à versão principal

## Dificuldades

- Migrar o frontend de JavaScript puro para React e dividir o estado entre as telas.
- Criar o servidor: a PokéAPI exige uma requisição por Pokémon, então o backend limita a 10 requisições simultâneas.
- Alinhar a paginação entre frontend e backend.
- Decidir qual backend seria o oficial, já que havia duas versões.

## Autores

- Pedro Laube
- Rui Kojima Bastos
