// Dados locais usados quando o backend está offline.
// "total" = soma dos status base (usada na batalha do simulador).
export const fallbackMons = [
  { id: 1, name: "bulbasaur", displayName: "Bulbasaur", types: ["Planta", "Veneno"], image: null, total: 318, description: "Carrega uma semente nas costas desde o nascimento." },
  { id: 4, name: "charmander", displayName: "Charmander", types: ["Fogo"], image: null, total: 309, description: "A chama na ponta da cauda mostra a sua energia." },
  { id: 7, name: "squirtle", displayName: "Squirtle", types: ["Água"], image: null, total: 314, description: "Recolhe-se no casco para se proteger e revidar." },
  { id: 25, name: "pikachu", displayName: "Pikachu", types: ["Elétrico"], image: null, total: 320, description: "Guarda eletricidade nas bochechas e a solta em combate." },
  { id: 133, name: "eevee", displayName: "Eevee", types: ["Normal"], image: null, total: 325, description: "Seu corpo instável permite várias evoluções." },
  { id: 94, name: "gengar", displayName: "Gengar", types: ["Fantasma", "Veneno"], image: null, total: 500, description: "Esconde-se nas sombras e imita quem está por perto." },
];

const byName = (name) => fallbackMons.find((m) => m.name === name);

// Equipes competitivas prontas (aparecem no Simulador)
export const presetTeams = [
  { id: "preset-1", name: "Equipe 1", preset: true, members: ["pikachu", "charmander", "squirtle"].map(byName) },
  { id: "preset-2", name: "Equipe 2", preset: true, members: ["gengar", "eevee", "bulbasaur"].map(byName) },
  { id: "preset-3", name: "Equipe 3", preset: true, members: ["charmander", "gengar", "pikachu"].map(byName) },
];
