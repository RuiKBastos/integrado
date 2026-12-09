const BASE_URL = 'https://limitlessvgc.com';
const CACHE_DURATION = 15 * 60 * 1000;
const cache = new Map();

function decodeHtml(value) {
    return value
        .replace(/&amp;/g, '&')
        .replace(/&nbsp;/g, ' ')
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;/g, "'")
        .replace(/&#x27;/gi, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
}

function textContent(value) {
    return decodeHtml(value.replace(/<[^>]*>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim();
}

function parseTable(html, heading) {
    const tables = html.match(/<table\b[\s\S]*?<\/table>/gi) || [];
    const table = tables.find((candidate) => {
        const header = candidate.match(/<th\b[^>]*>([\s\S]*?)<\/th>/i);
        return header && textContent(header[1]).toLowerCase() === heading.toLowerCase();
    });
    if (!table) return [];

    return (table.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).map((row) => {
        const cells = Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), (match) => match[1]);
        if (cells.length < 3) return null;
        const percent = Number.parseFloat(textContent(cells[cells.length - 1]).replace('%', ''));
        const name = textContent(cells.length >= 4 ? cells[cells.length - 2] : cells[1]);
        if (!name || !Number.isFinite(percent)) return null;
        const image = cells.join(' ').match(/<img\b[^>]*src="([^"]+)"/i);
        return { name, usagePercent: percent, image: image ? decodeHtml(image[1]) : null };
    }).filter(Boolean);
}

function parseLatestResults(html) {
    const latestOffset = html.toLowerCase().indexOf('latest results');
    if (latestOffset < 0) return [];

    const section = html.slice(latestOffset);
    const rows = section.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
    const results = [];
    let tournament = null;

    rows.forEach((row) => {
        const tournamentLink = row.match(/href="\/tournaments\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (tournamentLink) {
            tournament = {
                id: tournamentLink[1],
                name: textContent(tournamentLink[2]),
                url: BASE_URL + '/tournaments/' + tournamentLink[1]
            };
            return;
        }
        if (!tournament || !/<td\b/i.test(row)) return;

        const playerLink = row.match(/href="\/players\/(\d+)"[^>]*>([\s\S]*?)<\/a>/i);
        const teamLink = row.match(/href="\/teams\/(\d+)"[^>]*>/i);
        if (!playerLink || !teamLink) return;

        const cells = Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), (match) => match[1]);
        const teamCell = cells.find((cell) => /vgc-team/i.test(cell)) || '';
        const teamPokemon = Array.from(teamCell.matchAll(/data-tooltip="([^"]+)"/gi), (match) => decodeHtml(match[1]));
        results.push({
            place: cells.length ? textContent(cells[0]) : '',
            player: textContent(playerLink[2]),
            playerUrl: BASE_URL + '/players/' + playerLink[1],
            teamUrl: BASE_URL + '/teams/' + teamLink[1],
            teamPokemon,
            tournament
        });
    });

    return results.slice(0, 8);
}

function inferRole(moves) {
    const names = moves.slice(0, 6).map((move) => move.name.toLowerCase());
    const speedControl = ['tailwind', 'icy wind', 'trick room', 'electroweb'];
    const support = ['fake out', 'parting shot', 'helping hand', 'rage powder', 'follow me', 'spore', 'snarl', 'will-o-wisp', 'taunt'];
    const setup = ['swords dance', 'calm mind', 'nasty plot', 'dragon dance', 'quiver dance'];

    if (names.some((name) => speedControl.includes(name))) return 'Speed Control';
    if (names.filter((name) => support.includes(name)).length >= 2) return 'Support / Pivot';
    if (names.some((name) => setup.includes(name))) return 'Setup Sweeper';
    return 'Atacante (funcao inferida)';
}

function parsePokemonProfile(html, slug) {
    const nameMatch = html.match(/<h1\b[^>]*class="name"[^>]*>([\s\S]*?)<\/h1>/i);
    const formatMatch = html.match(/Usage Statistics\s*\(([^)]+)\)/i);
    const profile = {
        name: nameMatch ? textContent(nameMatch[1]) : slug,
        format: formatMatch ? textContent(formatMatch[1]) : 'Formato exibido pela fonte',
        role: null,
        moves: parseTable(html, 'Moves'),
        abilities: parseTable(html, 'Abilities'),
        items: parseTable(html, 'Items'),
        partners: parseTable(html, 'Team Partners'),
        latestResults: parseLatestResults(html),
        source: 'Limitless VGC',
        sourceUrl: BASE_URL + '/pokemon/' + encodeURIComponent(slug),
        retrievedAt: new Date().toISOString()
    };

    if (!profile.moves.length && !profile.latestResults.length) {
        const error = new Error('A fonte competitiva nao retornou estatisticas para este Pokemon.');
        error.statusCode = 404;
        throw error;
    }

    profile.role = inferRole(profile.moves);
    return profile;
}

async function getCompetitiveProfile(name) {
    const slug = String(name || '').toLowerCase().trim().replace(/\s+/g, '-');
    if (!/^[a-z0-9-]+$/.test(slug)) {
        const error = new Error('Nome de Pokemon invalido para consulta competitiva.');
        error.statusCode = 400;
        throw error;
    }

    const cached = cache.get(slug);
    if (cached && Date.now() - cached.savedAt < CACHE_DURATION) return cached.profile;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
        const response = await fetch(`${BASE_URL}/pokemon/${encodeURIComponent(slug)}?time=all&format=m-c`, {
            signal: controller.signal,
            headers: { 'User-Agent': 'POKE-BAG competitive guide' }
        });
        if (response.status === 404) {
            const error = new Error('Este Pokemon nao foi encontrado na base competitiva VGC.');
            error.statusCode = 404;
            throw error;
        }
        if (!response.ok) {
            const error = new Error(`Limitless VGC respondeu com status ${response.status}.`);
            error.statusCode = 502;
            throw error;
        }
        const profile = parsePokemonProfile(await response.text(), slug);
        cache.set(slug, { profile, savedAt: Date.now() });
        return profile;
    } catch (error) {
        if (error.name === 'AbortError') {
            const timeoutError = new Error('A consulta a Limitless VGC excedeu 10 segundos.');
            timeoutError.statusCode = 502;
            throw timeoutError;
        }
        throw error;
    } finally {
        clearTimeout(timeout);
    }
}

module.exports = { getCompetitiveProfile, parsePokemonProfile };
