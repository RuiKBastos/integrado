const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../server');
const service = require('../services/competitive-service');
const profileService = require('../services/competitive-profile-service');

let server;
let baseUrl;

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('catalog filters items by category and query', () => {
    const choiceItems = service.listItems({ category: 'choice' });
    assert.equal(choiceItems.length, 3);
    assert.ok(choiceItems.some((item) => item.id === 'choice-scarf'));

    const searched = service.listItems({ query: 'recupera' });
    assert.ok(searched.some((item) => item.id === 'leftovers'));
});

test('item comparison rejects missing or invalid selection', () => {
    assert.equal(service.compareItems(['life-orb', 'choice-band']).length, 2);
    assert.throws(() => service.compareItems(['life-orb']), /entre 2 e 4/);
    assert.throws(() => service.compareItems(['life-orb', 'unknown']), /nao existem/);
});

test('recommendations are explicit about their role-based heuristic', () => {
    const result = service.recommendItems({ role: 'Physical Sweeper', pokemonName: 'Scizor' });
    assert.equal(result.pokemonName, 'Scizor');
    assert.match(result.note, /Sugestoes gerais/);
    assert.ok(result.recommendations.some((item) => item.id === 'choice-band'));
});

test('competitive profile parser extracts usage percentages and named tournament players', () => {
    const html = `
        <h1 class="name">Testmon</h1>
        <h2>Usage Statistics (M-C)</h2>
        <table><tr><th colspan="4">Items</th></tr>
            <tr><td>1</td><td><img src="https://example.test/berry.png"></td><td>Sitrus Berry</td><td>70.5%</td></tr>
        </table>
        <table><tr><th colspan="4">Moves</th></tr>
            <tr><td>1</td><td>Fake Out</td><td>100%</td></tr>
            <tr><td>2</td><td>Parting Shot</td><td>90%</td></tr>
        </table>
        <table><tr><th colspan="4">Abilities</th></tr>
            <tr><td>1</td><td>Intimidate</td><td>100%</td></tr>
        </table>
        <h2>Latest results</h2>
        <table>
            <tr><th class="sub-heading"><a href="/tournaments/452">Regional Las Vegas</a></th></tr>
            <tr><td>2nd</td><td><div class="vgc-team"><a href="/pokemon/testmon" data-tooltip="Testmon"><img></a></div></td>
                <td><a href="/players/123">Player Person</a></td><td><a href="/teams/456">Team</a></td></tr>
        </table>`;
    const profile = profileService.parsePokemonProfile(html, 'testmon');

    assert.equal(profile.format, 'M-C');
    assert.equal(profile.role, 'Support / Pivot');
    assert.equal(profile.items[0].usagePercent, 70.5);
    assert.equal(profile.latestResults[0].player, 'Player Person');
    assert.equal(profile.latestResults[0].teamUrl, 'https://limitlessvgc.com/teams/456');
});

test('item image lookup reads the sprite URL from the PokeAPI response', async () => {
    const originalFetch = global.fetch;
    global.fetch = async (url) => {
        assert.equal(url, 'https://pokeapi.co/api/v2/item/choice-scarf');
        return { ok: true, json: async () => ({ sprites: { default: 'https://img.test/choice-scarf.png' } }) };
    };
    try {
        const result = await service.getItemImage('choice-scarf');
        assert.equal(result.image, 'https://img.test/choice-scarf.png');
    } finally {
        global.fetch = originalFetch;
    }
});

test('team analysis identifies shared weaknesses and rejects invalid teams', () => {
    const result = service.analyzeTeam({
        name: 'Teste',
        format: 'Singles',
        members: [
            { name: 'Charizard', types: ['fire', 'flying'], role: 'Special Sweeper' },
            { name: 'Gyarados', types: ['water', 'flying'], role: 'Physical Sweeper' }
        ]
    });
    assert.ok(result.exposedTypes.some((entry) => entry.type === 'rock'));
    assert.ok(result.notes.some((note) => /nao simula dano/.test(note)));
    assert.throws(() => service.analyzeTeam({ members: [] }), /pelo menos um/);
    assert.throws(() => service.analyzeTeam({
        members: [{ name: 'MissingNo', types: ['unknown'] }]
    }), /Tipo invalido/);
});

test('matchup analysis ranks an MVP using opponent, role, stats, item, and team archetype', () => {
    const result = service.analyzeMatchup({
        name: 'Hyper Offense',
        archetype: 'Hyper Offense',
        members: [
            {
                name: 'Pikachu',
                types: ['electric'],
                role: 'Special Sweeper',
                item: 'choice-specs',
                stats: { 'special-attack': 110, speed: 110 }
            },
            {
                name: 'Scizor',
                types: ['bug', 'steel'],
                role: 'Physical Sweeper',
                item: 'choice-band',
                stats: { attack: 130, speed: 65 }
            }
        ]
    }, {
        name: 'Water/Flying',
        members: [{ name: 'Gyarados', types: ['water', 'flying'] }]
    });

    assert.equal(result.mvp.name, 'Pikachu');
    assert.equal(result.ranking.length, 2);
    assert.equal(result.mvp.factors.matchup, 87);
    assert.match(result.notes[0], /nao uma simulacao/);
    assert.throws(() => service.analyzeMatchup(
        { members: [{ name: 'Pikachu', types: ['electric'] }] },
        { members: [] }
    ), /adversaria precisa conter pelo menos um Pokemon/);
});

test('competitive endpoints return catalog data and validate analyzer input', async () => {
    const teamsResponse = await fetch(`${baseUrl}/api/competitive/teams?format=Singles`);
    const teamsPayload = await teamsResponse.json();
    assert.equal(teamsResponse.status, 200);
    assert.ok(teamsPayload.results.every((team) => team.format === 'Singles'));
    assert.ok(teamsPayload.results.every((team) => team.sourceType === 'demonstration'));

    const itemsResponse = await fetch(`${baseUrl}/api/competitive/items?category=Choice`);
    const itemsPayload = await itemsResponse.json();
    assert.equal(itemsResponse.status, 200);
    assert.equal(itemsPayload.results.length, 3);

    const matchupResponse = await fetch(`${baseUrl}/api/competitive/matchup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            team: {
                name: 'Team A',
                archetype: 'Hyper Offense',
                members: [{ name: 'Pikachu', types: ['electric'], role: 'Special Sweeper', item: 'choice-specs', stats: { 'special-attack': 110, speed: 110 } }]
            },
            opponent: { name: 'Team B', members: [{ name: 'Gyarados', types: ['water', 'flying'] }] }
        })
    });
    const matchupPayload = await matchupResponse.json();
    assert.equal(matchupResponse.status, 200);
    assert.equal(matchupPayload.mvp.name, 'Pikachu');

    const invalidAnalysis = await fetch(`${baseUrl}/api/competitive/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: [] })
    });
    assert.equal(invalidAnalysis.status, 400);
});
