
const analyzerService = require('../services/analyzerService');
const { calcularEfetividade } = require('../services/typeEffectiveness');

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
        const pokemonAnalisados = encontrados.map(pokemon => {
            const efetividade = calcularEfetividade(pokemon.types);

            const fraquezas = {};
            const resistencias = {};

            for (const tipo in efetividade) {
                if (efetividade[tipo] > 1) {
                    fraquezas[tipo] = efetividade[tipo];
                }

                if (efetividade[tipo] < 1) {
                    resistencias[tipo] = efetividade[tipo];
                }
            }

            return {
                nome: pokemon.name,
                tipos: pokemon.types,
                fraquezas,
                resistencias
            };
        });

        const fraquezasColetivas =
            analyzerService.analisarFraquezasColetivas(pokemonAnalisados);

        res.json({
            valido: naoEncontrados.length === 0,
            encontrados: pokemonAnalisados,
            naoEncontrados,
            fraquezasColetivas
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
