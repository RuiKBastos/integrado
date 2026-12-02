function testarAnalyzer(req, res) {
    res.json({
        mensagem: 'Team Analyzer conectado com sucesso!'
    });
}

module.exports = {
    testarAnalyzer
};