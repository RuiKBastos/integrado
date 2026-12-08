const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export function titleCase(value = "") {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, " ") : "";
}

// Converte o formato do backend para o formato usado nos componentes
function normalize(pokemon) {
  return {
    id: pokemon.id,
    name: pokemon.name,
    displayName: titleCase(pokemon.displayName || pokemon.name),
    types: (pokemon.types || []).map(titleCase),
    image: pokemon.image,
    total: pokemon.total ?? 300,
    description: "Dados obtidos pela PokéAPI.",
  };
}

export async function fetchPokemonPage(limit, offset) {
  const response = await fetch(`${API_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error("Falha ao consultar o backend");
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error("Resposta inválida do backend");
  return { ...data, results: data.results.map(normalize) };
}

// Retorna null quando o Pokémon não existe
export async function fetchPokemonByName(name) {
  const response = await fetch(`${API_URL}/pokemon/${encodeURIComponent(name.toLowerCase())}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Falha ao consultar o backend");
  return normalize(await response.json());
}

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
