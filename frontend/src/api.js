const POKEAPI_URL = "https://pokeapi.co/api/v2";

export function titleCase(value = "") {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, " ") : "";
}

// Converte a resposta da PokéAPI para o formato usado nos componentes
function normalize(dados) {
  return {
    id: dados.id,
    name: dados.name,
    displayName: titleCase(dados.name),
    types: dados.types.map((item) => titleCase(item.type.name)),
    image:
      dados.sprites?.other?.["official-artwork"]?.front_default ||
      dados.sprites?.front_default ||
      null,
    total: dados.stats.reduce((soma, item) => soma + item.base_stat, 0),
    description: "Dados obtidos pela PokéAPI.",
  };
}

async function fetchDetails(nameOrId) {
  const response = await fetch(`${POKEAPI_URL}/pokemon/${encodeURIComponent(nameOrId)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Falha ao consultar a PokéAPI");
  return response.json();
}

export async function fetchPokemonPage(limit, offset) {
  const response = await fetch(`${POKEAPI_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!response.ok) throw new Error("Falha ao consultar a PokéAPI");
  const data = await response.json();
  const detalhes = await Promise.all(data.results.map((item) => fetchDetails(item.name)));
  return {
    count: data.count,
    next: data.next,
    previous: data.previous,
    results: detalhes.filter(Boolean).map(normalize),
  };
}

// Retorna null quando o Pokémon não existe
export async function fetchPokemonByName(name) {
  const dados = await fetchDetails(name.toLowerCase());
  return dados ? normalize(dados) : null;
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
