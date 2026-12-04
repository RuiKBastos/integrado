
function validarEquipe(equipe) {
    if (!Array.isArray(equipe)) {
        return {
            valido: false,
            mensagem: 'A equipe precisa ser uma lista de Pokémon.'
        };
    }

    if (equipe.length === 0) {
        return {
            valido: false,
            mensagem: 'A equipe não pode estar vazia.'
        };
    }

    if (equipe.length > 6) {
        return {
            valido: false,
            mensagem: 'Uma equipe não pode ter mais de 6 Pokémon.'
        };
    }

    return {
        valido: true,
        mensagem: 'Equipe recebida com sucesso!'
    };
}

module.exports = {
    validarEquipe,
    buscarPokemon
};

async function buscarPokemon(nome) {
    const resposta = await fetch(
        `http://localhost:3000/api/pokemon/${encodeURIComponent(nome)}`
    );

    if (resposta.status === 404) {
        return null;
    }

    if (!resposta.ok) {
        throw new Error('Erro ao consultar o backend principal.');
    }

    return resposta.json();
}
