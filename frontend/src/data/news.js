const base = import.meta.env.BASE_URL;

export const news = [
  { id: 1, image: `${base}images/images.jpg`, title: "Novo torneio anunciado", text: "Inscrições abertas para a próxima temporada." },
  { id: 2, image: `${base}images/Battle.webp`, title: "Atualização do meta", text: "As equipes mais usadas do mês." },
  { id: 3, image: `${base}images/img3.jpg`, title: "Novos Pokémon revelados", text: "Veja o que chega no próximo jogo." },
  { id: 4, image: `${base}images/img4.jpg`, title: "Evento especial", text: "Capturas raras por tempo limitado." },
  { id: 5, image: `${base}images/img5.jpg`, title: "Resultados da semana", text: "Quem avançou nas finais regionais." },
  { id: 6, image: `${base}images/img6.webp`, title: "Guia de iniciantes", text: "Monte sua primeira equipe." },
];
