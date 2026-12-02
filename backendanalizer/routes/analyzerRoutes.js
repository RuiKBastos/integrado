const express = require('express');
const router = express.Router();

const analyzerController = require('../controllers/analyzerController');

router.get('/teste', analyzerController.testarAnalyzer);

module.exports = router;    