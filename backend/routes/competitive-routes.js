const express = require('express');
const controller = require('../controllers/competitive-controller');

const router = express.Router();

router.get('/items', controller.listItems);
router.get('/items/images', controller.getItemImages);
router.get('/items/:id/image', controller.getItemImage);
router.post('/items/compare', controller.compareItems);
router.post('/items/recommendations', controller.recommendItems);
router.get('/pokemon/:name/profile', controller.getPokemonProfile);
router.get('/teams', controller.listTeams);
router.get('/teams/:id', controller.getTeam);
router.post('/analyze', controller.analyzeTeam);
router.post('/matchup', controller.analyzeMatchup);

module.exports = router;
