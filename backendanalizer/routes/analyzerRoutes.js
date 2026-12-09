
const express = require('express');
const router = express.Router();

const analyzerController = require('../controllers/analyzerController');

// Rota de teste
router.get('/teste', analyzerController.testarAnalyzer);

// Rota para analisar equipes
router.post('/equipe', analyzerController.analisarEquipe);

module.exports = router;
