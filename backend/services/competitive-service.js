const items = require('../data/competitive-items');
const teams = require('../data/competitive-teams');
const POKEAPI_URL = 'https://pokeapi.co/api/v2';

const typeChart = {
    normal: { weak: ['fighting'], resist: [], immune: ['ghost'] },
    fire: { weak: ['water', 'ground', 'rock'], resist: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'] },
    water: { weak: ['electric', 'grass'], resist: ['fire', 'water', 'ice', 'steel'] },
    electric: { weak: ['ground'], resist: ['electric', 'flying', 'steel'] },
    grass: { weak: ['fire', 'ice', 'poison', 'flying', 'bug'], resist: ['water', 'electric', 'grass', 'ground'] },
    ice: { weak: ['fire', 'fighting', 'rock', 'steel'], resist: ['ice'] },
    fighting: { weak: ['flying', 'psychic', 'fairy'], resist: ['bug', 'rock', 'dark'] },
    poison: { weak: ['ground', 'psychic'], resist: ['grass', 'fighting', 'poison', 'bug', 'fairy'] },
    ground: { weak: ['water', 'grass', 'ice'], resist: ['poison', 'rock'], immune: ['electric'] },
    flying: { weak: ['electric', 'ice', 'rock'], resist: ['grass', 'fighting', 'bug'], immune: ['ground'] },
    psychic: { weak: ['bug', 'ghost', 'dark'], resist: ['fighting', 'psychic'] },
    bug: { weak: ['fire', 'flying', 'rock'], resist: ['grass', 'fighting', 'ground'] },
    rock: { weak: ['water', 'grass', 'fighting', 'ground', 'steel'], resist: ['normal', 'fire', 'poison', 'flying'] },
    ghost: { weak: ['ghost', 'dark'], resist: ['poison', 'bug'], immune: ['normal', 'fighting'] },
    dragon: { weak: ['ice', 'dragon', 'fairy'], resist: ['fire', 'water', 'electric', 'grass'] },
    dark: { weak: ['fighting', 'bug', 'fairy'], resist: ['ghost', 'dark'], immune: ['psychic'] },
    steel: { weak: ['fire', 'fighting', 'ground'], resist: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'], immune: ['poison'] },
    fairy: { weak: ['poison', 'steel'], resist: ['fighting', 'bug', 'dark'], immune: ['dragon'] }
};
const itemImageCache = new Map();

class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.statusCode = 400;
    }
}

function listItems(filters = {}) {
    const category = String(filters.category || '').toLowerCase();
    const query = String(filters.query || '').trim().toLowerCase();

    return items.filter((item) => {
        const matchesCategory = !category || item.category.toLowerCase() === category;
        const matchesQuery = !query || [
            item.name,
            item.description,
            item.category,
            ...item.roles,
            ...item.strategies
        ].join(' ').toLowerCase().includes(query);

        return matchesCategory && matchesQuery;
    });
}

function compareItems(ids) {
    if (!Array.isArray(ids) || ids.length < 2 || ids.length > 4) {
        throw new ValidationError('Selecione entre 2 e 4 itens para comparar.');
    }

    const selected = ids.map((id) => items.find((item) => item.id === id));
    if (selected.some((item) => !item)) {
        throw new ValidationError('Um ou mais itens informados nao existem no catalogo.');
    }

    return selected;
}

function recommendItems({ role, pokemonName } = {}) {
    if (!role || typeof role !== 'string') {
        throw new ValidationError('Informe a funcao competitiva do Pokemon.');
    }

    const normalizedRole = role.toLowerCase();
    const matches = items.filter((item) =>
        item.roles.some((itemRole) => itemRole.toLowerCase().includes(normalizedRole))
    );

    return {
        pokemonName: typeof pokemonName === 'string' ? pokemonName : null,
        role,
        note: 'Sugestoes gerais por funcao; avalie formato, golpes, habilidade e estrategia antes de escolher.',
        recommendations: matches.slice(0, 5)
    };
}

function listTeams(filters = {}) {
    const format = String(filters.format || '').toLowerCase();
    const archetype = String(filters.archetype || '').toLowerCase();

    return teams.filter((team) =>
        (!format || team.format.toLowerCase() === format)
        && (!archetype || team.archetype.toLowerCase().includes(archetype))
    );
}

function prepareTeam(team, label) {
    if (!team || !Array.isArray(team.members) || team.members.length === 0) {
        throw new ValidationError(`${label} precisa conter pelo menos um Pokemon.`);
    }
    if (team.members.length > 6) {
        throw new ValidationError(`${label} pode conter no maximo 6 Pokemon.`);
    }

    return {
        ...team,
        members: team.members.map((member) => {
            if (!member || typeof member.name !== 'string' || !member.name.trim()) {
                throw new ValidationError('Cada integrante precisa ter um nome valido.');
            }
            const types = Array.isArray(member.types)
                ? member.types.map((type) => String(type).toLowerCase())
                : [];
            const invalidTypes = types.filter((type) => !typeChart[type]);
            if (!types.length) {
                throw new ValidationError(`Tipos validos sao obrigatorios para ${member.name}.`);
            }
            if (invalidTypes.length) {
                throw new ValidationError(`Tipo invalido para ${member.name}: ${invalidTypes.join(', ')}.`);
            }
            return { ...member, types };
        })
    };
}

async function getItemImage(id) {
    const slug = String(id || '').toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) {
        throw new ValidationError('Identificador de item invalido.');
    }

    let imageRequest = itemImageCache.get(slug);
    if (!imageRequest) {
        imageRequest = fetch(`${POKEAPI_URL}/item/${encodeURIComponent(slug)}`)
            .then((response) => {
                if (response.status === 404) {
                    const error = new Error(`PokéAPI nao encontrou o item ${slug}.`);
                    error.statusCode = 404;
                    throw error;
                }
                if (!response.ok) {
                    throw new Error(`PokéAPI respondeu com status ${response.status} ao consultar ${slug}.`);
                }
                return response.json();
            })
            .then((data) => data.sprites && data.sprites.default ? data.sprites.default : null);
        itemImageCache.set(slug, imageRequest);
        imageRequest.catch(() => itemImageCache.delete(slug));
    }
    return { id: slug, image: await imageRequest };
}

async function getItemImages() {
    return Promise.all(items.map((item) => getItemImage(item.id)));
}

function analyzeTeam(team) {
    const preparedTeam = prepareTeam(team, 'A equipe');
    const members = preparedTeam.members;

    const weaknesses = Object.fromEntries(
        Object.keys(typeChart).map((attackType) => [attackType, []])
    );

    members.forEach((member) => {
        Object.keys(typeChart).forEach((attackType) => {
            let multiplier = 1;
            member.types.forEach((defenseType) => {
                const defense = typeChart[defenseType];
                if (defense.immune && defense.immune.includes(attackType)) {
                    multiplier = 0;
                } else if (defense.weak.includes(attackType)) {
                    multiplier *= 2;
                } else if (defense.resist.includes(attackType)) {
                    multiplier *= 0.5;
                }
            });
            if (multiplier > 1) weaknesses[attackType].push(member.name);
        });
    });

    const exposedTypes = Object.entries(weaknesses)
        .filter(([, names]) => names.length >= 2)
        .map(([type, names]) => ({ type, vulnerablePokemon: names }));
    const requiredRoles = [
        { name: 'Support', category: 'support' },
        { name: 'Physical Sweeper', category: 'physical' },
        { name: 'Special Sweeper', category: 'special' }
    ];
    const missingRoles = requiredRoles
        .filter((role) => !members.some((member) => roleCategory(member) === role.category))
        .map((role) => role.name);
    const duplicateItems = Object.entries(members.reduce((counts, member) => {
        if (member.item) counts[member.item] = (counts[member.item] || 0) + 1;
        return counts;
    }, {})).filter(([, count]) => count > 1).map(([item, count]) => ({ item, count }));

    return {
        teamName: String(preparedTeam.name || 'Equipe sem nome'),
        format: String(preparedTeam.format || 'Nao informado'),
        memberCount: members.length,
        exposedTypes,
        missingRoles,
        duplicateItems,
        notes: [
            'Analise inicial de composicao, tipos, funcoes e itens; nao simula dano nem valida regras de um formato.',
            'Tabela de tipos baseada nas mecanicas da geracao VI em diante; habilidades, golpes e regulamentos nao sao considerados.'
        ]
    };
}

function roleCategory(member) {
    const role = String(member.role || '').toLowerCase();
    const stats = member.stats || {};
    if (role.includes('special') || role.includes('especial')) return 'special';
    if (role.includes('physical') || role.includes('fisic')) return 'physical';
    if (role.includes('support') || role.includes('suporte')) return 'support';
    if (role.includes('pivot')) return 'pivot';
    if (role.includes('wall') || role.includes('defens')) return 'wall';
    if (role.includes('speed control') || role.includes('controle de velocidade')) return 'speed-control';
    if (role.includes('sweeper') || role.includes('atacante') || role.includes('killer')) {
        return Number(stats['special-attack'] || 0) > Number(stats.attack || 0) ? 'special' : 'physical';
    }
    if (Number(stats.hp || 0) + Number(stats.defense || 0) + Number(stats['special-defense'] || 0) > 320) {
        return 'wall';
    }
    if (Number(stats.speed || 0) >= 90) {
        return Number(stats['special-attack'] || 0) > Number(stats.attack || 0) ? 'special' : 'physical';
    }
    return 'support';
}

function effectiveness(attackType, defenderTypes) {
    return defenderTypes.reduce((result, defenderType) => {
        const defense = typeChart[defenderType];
        if (defense.immune && defense.immune.includes(attackType)) return 0;
        if (defense.weak.includes(attackType)) return result * 2;
        if (defense.resist.includes(attackType)) return result * 0.5;
        return result;
    }, 1);
}

function offenseValue(multiplier) {
    if (multiplier >= 2) return 100;
    if (multiplier >= 1) return 72;
    if (multiplier > 0) return 42;
    return 0;
}

function defenseValue(multiplier) {
    if (multiplier === 0) return 100;
    if (multiplier <= 0.5) return 90;
    if (multiplier <= 1) return 68;
    if (multiplier <= 2) return 35;
    return 10;
}

function archetypeFit(member, category, archetype) {
    const normalized = String(archetype || '').toLowerCase();
    const ability = String(member.ability || '').toLowerCase().replace(/-/g, ' ');
    const role = String(member.role || '').toLowerCase();
    if (!normalized) return 70;
    if (normalized.includes('trick room')) {
        const speed = Number((member.stats || {}).speed || 0);
        return role.includes('trick room') || role.includes('speed control')
            ? 100 : (speed > 0 && speed <= 60 ? 90 : 45);
    }
    if (normalized.includes('rain') || normalized.includes('sun') || normalized.includes('sand') || normalized.includes('snow')) {
        const weatherAbilities = ['drizzle', 'swift swim', 'rain dish', 'drought', 'chlorophyll', 'sand stream', 'sand rush', 'snow warning', 'slush rush'];
        return weatherAbilities.includes(ability) ? 100 : (category === 'support' || category === 'speed-control' ? 65 : 50);
    }
    if (normalized.includes('stall')) return category === 'wall' || category === 'support' ? 95 : 45;
    if (normalized.includes('offense')) return category === 'physical' || category === 'special' || category === 'speed-control' ? 95 : 50;
    if (normalized.includes('balance')) return category === 'wall' || category === 'support' || category === 'pivot' ? 85 : 75;
    return 70;
}

function analyzeMatchup(team, opponent) {
    const ownTeam = prepareTeam(team, 'Sua equipe');
    const opposingTeam = prepareTeam(opponent, 'A equipe adversaria');
    const ownRoles = ownTeam.members.map(roleCategory);
    const opponentTypes = opposingTeam.members.map((member) => member.types);
    const categories = ['wall', 'support', 'pivot', 'physical', 'special', 'speed-control'];
    const roleCounts = ownRoles.reduce((counts, role) => {
        counts[role] = (counts[role] || 0) + 1;
        return counts;
    }, {});

    const candidates = ownTeam.members.map((member, index) => {
        const role = ownRoles[index];
        const offensiveRatings = opponentTypes.map((types) =>
            Math.max(...member.types.map((type) => offenseValue(effectiveness(type, types))))
        );
        const defensiveRatings = opponentTypes.map((types) =>
            defenseValue(Math.max(...types.map((type) => effectiveness(type, member.types))))
        );
        const offense = offensiveRatings.reduce((sum, score) => sum + score, 0) / offensiveRatings.length;
        const defense = defensiveRatings.reduce((sum, score) => sum + score, 0) / defensiveRatings.length;
        const matchup = offense * 0.6 + defense * 0.4;
        const archetype = archetypeFit(member, role, ownTeam.archetype);
        const statKeys = role === 'physical' ? ['attack', 'speed']
            : role === 'special' ? ['special-attack', 'speed']
                : role === 'wall' ? ['hp', 'defense', 'special-defense']
                    : role === 'pivot' ? ['speed', 'hp']
                        : ['hp', 'speed', 'special-defense'];
        const stats = member.stats || {};
        const availableStats = statKeys.map((key) => Number(stats[key] || 0)).filter((value) => value > 0);
        const statFit = availableStats.length
            ? Math.min(100, availableStats.reduce((sum, value) => sum + value, 0) / availableStats.length / 160 * 100)
            : 50;
        const item = items.find((entry) => entry.id === member.item);
        const itemFit = !item ? 50 : item.roles.some((itemRole) =>
            itemRole.toLowerCase().includes(role) || role.includes(itemRole.toLowerCase())
        ) ? 100 : 45;
        const roleNeed = (roleCounts[role] || 0) === 1 ? 100
            : categories.filter((category) => !roleCounts[category]).length > 0 ? 70 : 45;
        const score = Math.round(matchup * 0.35 + archetype * 0.25 + statFit * 0.2 + itemFit * 0.1 + roleNeed * 0.1);

        return {
            name: member.name,
            role: member.role || `Funcao inferida: ${role}`,
            category: role,
            item: member.item || null,
            score,
            factors: {
                matchup: Math.round(matchup),
                archetypeFit: Math.round(archetype),
                statsFit: Math.round(statFit),
                itemSynergy: Math.round(itemFit),
                teamRoleValue: Math.round(roleNeed)
            },
            explanation: `Confronto de tipos ${Math.round(matchup)}/100; encaixe no arquetipo ${Math.round(archetype)}/100; atributos para a funcao ${Math.round(statFit)}/100; sinergia do item ${Math.round(itemFit)}/100; valor da funcao na equipe ${Math.round(roleNeed)}/100.`
        };
    }).sort((left, right) => right.score - left.score);

    return {
        teamName: String(ownTeam.name || 'Sua equipe'),
        opponentName: String(opposingTeam.name || 'Equipe adversaria'),
        archetype: String(ownTeam.archetype || 'Nao informado'),
        mvp: candidates[0],
        ranking: candidates,
        method: 'Pontuacao heuristica: confronto de tipos 35%, encaixe no arquetipo 25%, atributos base 20%, sinergia de item 10%, valor da funcao no time 10%.',
        notes: [
            'Isto e uma analise pre-batalha, nao uma simulacao de turnos, dano, golpes escolhidos ou chance de vitoria.',
            'A cobertura de confronto usa tipos dos Pokemon; resultados mudam conforme golpes, habilidades, itens e regulamento.',
            'Atributos base sao usados quando fornecidos. Funcoes e compatibilidade de itens sao heuristicas explicadas por fator.'
        ]
    };
}

module.exports = {
    analyzeMatchup,
    analyzeTeam,
    compareItems,
    getItemImage,
    getItemImages,
    listItems,
    listTeams,
    recommendItems
};
