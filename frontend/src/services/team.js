// Guarda só o que a equipe precisa para exibir e calcular a batalha
export function toMember(pokemon) {
  return {
    name: pokemon.name,
    displayName: pokemon.displayName,
    types: pokemon.types,
    image: pokemon.image,
    total: pokemon.total ?? 0,
  };
}

// Pontuação da equipe = soma dos status base dos integrantes
export function teamScore(members) {
  return members.reduce((soma, member) => soma + (member.total || 0), 0);
}
