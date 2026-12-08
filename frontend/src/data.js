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

const base = import.meta.env.BASE_URL;

export const news = [
  { id: 1, image: `${base}images/images.jpg`, title: "Novo torneio anunciado", text: "Inscrições abertas para a próxima temporada." },
  { id: 2, image: `${base}images/Battle.webp`, title: "Atualização do meta", text: "As equipes mais usadas do mês." },
  { id: 3, image: `${base}images/img3.jpg`, title: "Novos Pokémon revelados", text: "Veja o que chega no próximo jogo." },
  { id: 4, image: `${base}images/img4.jpg`, title: "Evento especial", text: "Capturas raras por tempo limitado." },
  { id: 5, image: `${base}images/img5.jpg`, title: "Resultados da semana", text: "Quem avançou nas finais regionais." },
  { id: 6, image: `${base}images/img6.webp`, title: "Guia de iniciantes", text: "Monte sua primeira equipe." },
];

export const strategies = [
  { id: "x", title: "Estratégia X", text: "Equipe ofensiva focada em velocidade. Abre o jogo com pressão e termina antes de o rival reagir." },
  { id: "y", title: "Estratégia Y", text: "Equilíbrio entre defesa e ataque, com troca constante de Pokémon para manter vantagem de tipos." },
  { id: "z", title: "Estratégia Z", text: "Clima e terreno como base da equipe: um Pokémon prepara o campo e os demais aproveitam." },
  { id: "a", title: "Estratégia A", text: "Equipe de resistência, que desgasta o adversário aos poucos com status e recuperação." },
  { id: "b", title: "Estratégia B", text: "Ataques em dupla: dois Pokémon combinam golpes para eliminar ameaças logo no começo." },
  { id: "c", title: "Estratégia C", text: "Surpresa e mudança de ritmo, com itens e golpes pouco comuns para quebrar o que o rival espera." },
];
