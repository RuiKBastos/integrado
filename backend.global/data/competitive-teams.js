const teams = [
    {
        id: 'vgc-2026-las-vegas-ian-holdeman',
        name: 'Regional Las Vegas 2026 — 2º lugar',
        format: 'VGC',
        archetype: 'Suporte / Pressao ofensiva',
        sourceType: 'documented',
        source: 'Limitless VGC — Regional Las Vegas, 3 de dezembro de 2026.',
        sourceUrl: 'https://limitlessvgc.com/teams/7733',
        tournamentUrl: 'https://limitlessvgc.com/tournaments/452',
        player: 'Ian Holdeman',
        placement: '2º lugar',
        strategy: 'Registro de equipe competitiva publicada pela fonte. O papel sugerido de cada integrante e descritivo, nao uma classificacao oficial.',
        strengths: ['Resultado e equipe publicados em uma pagina de torneio.'],
        weaknesses: ['EVs e IVs nao estavam disponiveis na pagina da equipe consultada.'],
        members: [
            { name: 'Sneasler', types: ['fighting', 'poison'], ability: 'Unburden', item: 'white-herb', nature: 'Adamant', role: 'Atacante fisico / suporte', moves: ['Close Combat', 'Gunk Shot', 'Rock Slide', 'Protect'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' },
            { name: 'Incineroar', types: ['fire', 'dark'], ability: 'Intimidate', item: 'sitrus-berry', nature: 'Careful', role: 'Support / Pivot', moves: ['Parting Shot', 'Flare Blitz', 'Throat Chop', 'Fake Out'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' },
            { name: 'Rillaboom', types: ['grass'], ability: 'Grassy Surge', item: 'life-orb', nature: 'Adamant', role: 'Atacante fisico / suporte', moves: ['Grassy Glide', 'High Horsepower', 'Wood Hammer', 'Fake Out'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' },
            { name: 'Froslass', types: ['ice', 'ghost'], ability: 'Cursed Body', item: 'froslassite', nature: 'Timid', role: 'Suporte / pressao especial', moves: ['Blizzard', 'Shadow Ball', 'Aurora Veil', 'Protect'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' },
            { name: 'Milotic', types: ['water'], ability: 'Competitive', item: 'leftovers', nature: 'Calm', role: 'Suporte / setup', moves: ['Muddy Water', 'Coil', 'Hypnosis', 'Protect'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' },
            { name: 'Garchomp', types: ['dragon', 'ground'], ability: 'Rough Skin', item: 'choice-scarf', nature: 'Adamant', role: 'Atacante fisico / controle de velocidade', moves: ['Rock Slide', 'Stomping Tantrum', 'Dragon Claw', 'Rock Tomb'], evs: 'Nao informado pela fonte', ivs: 'Nao informado pela fonte' }
        ]
    },
    {
        id: 'demo-singles-balance',
        name: 'Balance para estudo',
        format: 'Singles',
        archetype: 'Balance',
        sourceType: 'demonstration',
        source: 'Equipe demonstrativa criada para o POKE-BAG; nao representa um torneio real.',
        strategy: 'Exemplo didatico de composicao com papeis ofensivos, defensivos e suporte.',
        strengths: ['Apresenta papeis variados para estudo.', 'Inclui opcoes de dano fisico e especial.'],
        weaknesses: ['Nao foi validada contra um regulamento competitivo especifico.'],
        members: [
            { name: 'Rotom-Wash', types: ['electric', 'water'], ability: 'Levitate', item: 'leftovers', nature: 'Bold', role: 'Pivot', moves: ['Volt Switch', 'Hydro Pump', 'Will-O-Wisp', 'Protect'], evs: '252 HP / 200 Def / 56 Spe', ivs: '31 em todos os atributos' },
            { name: 'Corviknight', types: ['flying', 'steel'], ability: 'Pressure', item: 'rocky-helmet', nature: 'Impish', role: 'Wall / Support', moves: ['Roost', 'U-turn', 'Brave Bird', 'Defog'], evs: '252 HP / 168 Def / 88 SpD', ivs: '31 em todos os atributos' },
            { name: 'Garchomp', types: ['dragon', 'ground'], ability: 'Rough Skin', item: 'choice-scarf', nature: 'Jolly', role: 'Revenge Killer', moves: ['Earthquake', 'Dragon Claw', 'Stone Edge', 'Poison Jab'], evs: '252 Atk / 4 SpD / 252 Spe', ivs: '31 em todos os atributos' },
            { name: 'Clefable', types: ['fairy'], ability: 'Unaware', item: 'leftovers', nature: 'Calm', role: 'Wall / Support', moves: ['Moonblast', 'Soft-Boiled', 'Thunder Wave', 'Stealth Rock'], evs: '252 HP / 4 Def / 252 SpD', ivs: '31 em todos os atributos' },
            { name: 'Scizor', types: ['bug', 'steel'], ability: 'Technician', item: 'life-orb', nature: 'Adamant', role: 'Physical Sweeper', moves: ['Bullet Punch', 'U-turn', 'Close Combat', 'Swords Dance'], evs: '248 HP / 252 Atk / 8 SpD', ivs: '31 em todos os atributos' },
            { name: 'Hydreigon', types: ['dark', 'dragon'], ability: 'Levitate', item: 'choice-specs', nature: 'Timid', role: 'Special Sweeper', moves: ['Draco Meteor', 'Dark Pulse', 'Flamethrower', 'U-turn'], evs: '4 Def / 252 SpA / 252 Spe', ivs: '31 em todos os atributos' }
        ]
    },
    {
        id: 'demo-doubles-weather',
        name: 'Clima e suporte em dupla',
        format: 'Doubles',
        archetype: 'Weather / Support',
        sourceType: 'demonstration',
        source: 'Equipe demonstrativa criada para o POKE-BAG; nao representa um torneio real.',
        strategy: 'Exemplo didatico de combinacao de clima, suporte e atacantes em Doubles.',
        strengths: ['Ilustra interacao entre clima e papeis de suporte.', 'Possui opcoes de controle de velocidade.'],
        weaknesses: ['Nao segue um regulamento VGC especifico.', 'Conjuntos nao foram testados em simulacao.'],
        members: [
            { name: 'Pelipper', types: ['water', 'flying'], ability: 'Drizzle', item: 'focus-sash', nature: 'Calm', role: 'Weather Setter / Support', moves: ['Hurricane', 'Tailwind', 'Protect', 'Weather Ball'], evs: '252 HP / 4 SpA / 252 SpD', ivs: '31 em todos os atributos' },
            { name: 'Ludicolo', types: ['water', 'grass'], ability: 'Swift Swim', item: 'life-orb', nature: 'Modest', role: 'Special Sweeper', moves: ['Hydro Pump', 'Giga Drain', 'Ice Beam', 'Protect'], evs: '4 Def / 252 SpA / 252 Spe', ivs: '31 em todos os atributos' },
            { name: 'Raichu', types: ['electric'], ability: 'Lightning Rod', item: 'sitrus-berry', nature: 'Timid', role: 'Support / Speed Control', moves: ['Fake Out', 'Nuzzle', 'Volt Switch', 'Protect'], evs: '252 HP / 4 SpA / 252 Spe', ivs: '31 em todos os atributos' },
            { name: 'Tornadus', types: ['flying'], ability: 'Prankster', item: 'rocky-helmet', nature: 'Timid', role: 'Support / Speed Control', moves: ['Tailwind', 'Hurricane', 'Taunt', 'Protect'], evs: '4 HP / 252 SpA / 252 Spe', ivs: '31 em todos os atributos' },
            { name: 'Metagross', types: ['steel', 'psychic'], ability: 'Clear Body', item: 'assault-vest', nature: 'Adamant', role: 'Physical Attacker', moves: ['Iron Head', 'Stomping Tantrum', 'Ice Punch', 'Bullet Punch'], evs: '252 HP / 252 Atk / 4 SpD', ivs: '31 em todos os atributos' },
            { name: 'Amoonguss', types: ['grass', 'poison'], ability: 'Regenerator', item: 'sitrus-berry', nature: 'Relaxed', role: 'Support', moves: ['Rage Powder', 'Spore', 'Pollen Puff', 'Protect'], evs: '252 HP / 156 Def / 100 SpD', ivs: '0 Spe / 31 nos demais atributos' }
        ]
    }
];

module.exports = teams;
