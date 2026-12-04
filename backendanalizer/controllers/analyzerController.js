
const analyzerService = require('../services/analyzerService');

function testarAnalyzer(req, res) {
    res.json({
        mensagem: 'Team Analyzer conectado com sucesso!'
    });
}


async function analisarEquipe(req, res) {
    const equipe = req.body.equipe;

    const resultado = analyzerService.validarEquipe(equipe);

    if (!resultado.valido) {
        return res.status(400).json(resultado);
    }

    try {
        const resultadosPokemon = await Promise.all(
            equipe.map(nome => analyzerService.buscarPokemon(nome))
        );

        const encontrados = resultadosPokemon.filter(Boolean);
        const naoEncontrados = equipe.filter(
            (nome, index) => resultadosPokemon[index] === null
        );
        const pokemonAnalisados = encontrados.map(pokemon => ({
            nome: pokemon.name,
            tipos: pokemon.types
        }));

        res.json({
            valido: naoEncontrados.length === 0,
            encontrados: pokemonAnalisados,
            naoEncontrados
        });

    } catch (erro) {
        res.status(502).json({
            mensagem: 'Não foi possível consultar o backend principal.',
            erro: erro.message
        });
    }
}

module.exports = {
    testarAnalyzer,
    analisarEquipe
};
