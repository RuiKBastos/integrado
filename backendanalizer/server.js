
const express = require('express');
const cors = require('cors');

const analyzerRoutes = require('./routes/analyzerRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// Configurações
app.use(cors());
app.use(express.json());

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: 'Team Analyzer funcionando!'
    });
});

// Rotas do Analyzer
app.use('/api/analyzer', analyzerRoutes);

// Inicialização do servidor
app.listen(PORT, () => {
    console.log(`Team Analyzer rodando em http://localhost:${PORT}`);
});
