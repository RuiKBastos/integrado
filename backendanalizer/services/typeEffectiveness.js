
const typeChart = require('./typeChart');

function calcularEfetividade(tiposDefensor) {
    const resultados = {};

    for (const tipoAtaque in typeChart) {
        let multiplicador = 1;

        for (const tipoDefensor of tiposDefensor) {
            const relacao = typeChart[tipoAtaque];

            if (relacao.noEffect.includes(tipoDefensor)) {
                multiplicador = 0;
                break;
            }

            if (relacao.superEffective.includes(tipoDefensor)) {
                multiplicador *= 2;
            }

            if (relacao.notVeryEffective.includes(tipoDefensor)) {
                multiplicador *= 0.5;
            }
        }

        resultados[tipoAtaque] = multiplicador;
    }

    return resultados;
}

module.exports = {
    calcularEfetividade
};