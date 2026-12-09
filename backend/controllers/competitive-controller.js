const service = require('../services/competitive-service');
const profileService = require('../services/competitive-profile-service');
const teams = require('../data/competitive-teams');

function sendError(res, error) {
    res.status(error.statusCode || 500).json({ mensagem: error.message });
}

function listItems(req, res) {
    res.json({ results: service.listItems({ category: req.query.category, query: req.query.q }) });
}

async function getItemImages(req, res) {
    try {
        res.json({ results: await service.getItemImages() });
    } catch (error) {
        res.status(502).json({ mensagem: error.message });
    }
}

async function getItemImage(req, res) {
    try {
        res.json(await service.getItemImage(req.params.id));
    } catch (error) {
        res.status(error.statusCode || 502).json({ mensagem: error.message });
    }
}

async function getPokemonProfile(req, res) {
    try {
        res.json(await profileService.getCompetitiveProfile(req.params.name));
    } catch (error) {
        res.status(error.statusCode || 502).json({ mensagem: error.message });
    }
}

function compareItems(req, res) {
    try {
        res.json({ results: service.compareItems(req.body.ids) });
    } catch (error) {
        sendError(res, error);
    }
}

function recommendItems(req, res) {
    try {
        res.json(service.recommendItems(req.body));
    } catch (error) {
        sendError(res, error);
    }
}

function listTeams(req, res) {
    res.json({ results: service.listTeams({ format: req.query.format, archetype: req.query.archetype }) });
}

function getTeam(req, res) {
    const team = teams.find((item) => item.id === req.params.id);
    if (!team) return res.status(404).json({ mensagem: 'Equipe nao encontrada.' });
    res.json(team);
}

function analyzeTeam(req, res) {
    try {
        res.json(service.analyzeTeam(req.body));
    } catch (error) {
        sendError(res, error);
    }
}

function analyzeMatchup(req, res) {
    try {
        res.json(service.analyzeMatchup(req.body.team, req.body.opponent));
    } catch (error) {
        res.status(error.statusCode || 500).json({ mensagem: error.message });
    }
}

module.exports = {
    analyzeMatchup,
    analyzeTeam,
    compareItems,
    getItemImage,
    getItemImages,
    getPokemonProfile,
    getTeam,
    listItems,
    listTeams,
    recommendItems
};
