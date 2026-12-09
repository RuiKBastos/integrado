(function () {
  var api = 'http://localhost:3000/api/competitive';
  var pokemonApi = 'http://localhost:3000/api/pokemon';
  var $ = function (selector) { return document.querySelector(selector); };
  var catalogTeams = [];
  var catalogItems = [];
  var builderMembers = [];
  var status = $('#competitive-status');
  var pokemonDetails = new Map();
  var requestedItemImages = new Map();
  var detailRequest = 0;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function showStatus(message, isError) {
    status.textContent = message || '';
    status.classList.toggle('error', Boolean(isError));
  }

  async function request(url, options) {
    var response = await fetch(url, options);
    var payload = await response.json();
    if (!response.ok) throw new Error(payload.mensagem || 'A solicitacao falhou.');
    return payload;
  }

  function getSavedTeams() {
    try {
      var saved = JSON.parse(localStorage.getItem('pb-teams') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      showStatus('Nao foi possivel ler as equipes salvas neste navegador.', true);
      return [];
    }
  }

  function storeSavedTeams(teams) {
    try {
      localStorage.setItem('pb-teams', JSON.stringify(teams));
      return true;
    } catch (error) {
      showStatus('Nao foi possivel salvar. Verifique o armazenamento do navegador.', true);
      return false;
    }
  }

  function renderTeamCatalog() {
    var format = $('#team-format').value.toLowerCase();
    var archetype = $('#team-archetype').value.trim().toLowerCase();
    var visible = catalogTeams.filter(function (team) {
      return (!format || team.format.toLowerCase() === format)
        && (!archetype || team.archetype.toLowerCase().indexOf(archetype) !== -1);
    });

    $('#team-catalog').innerHTML = visible.map(function (team) {
      return '<article class="card competitive-card"><h3>' + escapeHtml(team.name) + '</h3>'
        + '<p><b>' + escapeHtml(team.format) + '</b> · ' + escapeHtml(team.archetype) + '</p>'
        + '<p class="source-label">' + (team.sourceType === 'documented' ? 'Torneio documentado' : 'Equipe demonstrativa') + '</p>'
        + (team.player ? '<p>Player: ' + escapeHtml(team.player) + ' · ' + escapeHtml(team.placement) + '</p>' : '')
        + '<button class="mini" type="button" data-team-detail="' + escapeHtml(team.id) + '">Ver detalhes</button>'
        + '<button class="mini" type="button" data-team-use="' + escapeHtml(team.id) + '">Usar no montador</button></article>';
    }).join('') || '<p class="card">Nenhuma equipe corresponde aos filtros.</p>';
  }

  async function renderTeamDetail(team) {
    var requestId = ++detailRequest;
    $('#team-detail').textContent = 'Carregando ficha da equipe e imagens da PokéAPI...';
    var membersWithImages = await Promise.all(team.members.map(async function (member) {
      if (member.image) return member;
      try {
        var pokemon = await getPokemonDetails(member.name);
        return Object.assign({}, member, { image: pokemon.image });
      } catch (error) {
        showStatus('Nao foi possivel carregar a imagem de ' + member.name + ': ' + error.message, true);
        return member;
      }
    }));
    if (requestId !== detailRequest) return;
    var members = membersWithImages.map(function (member) {
      return '<article class="member-detail">' + (member.image
        ? '<img class="member-art" src="' + escapeHtml(member.image) + '" alt="' + escapeHtml(member.name) + '">'
        : '<span class="image-unavailable">Imagem indisponivel</span>')
        + '<h4>' + escapeHtml(member.name) + '</h4>'
        + '<p>' + escapeHtml((member.types || []).join(' / ')) + ' · ' + escapeHtml(member.role || 'Funcao nao definida') + '</p>'
        + '<p><b>Habilidade:</b> ' + escapeHtml(member.ability || 'Nao informada')
        + ' · <b>Item:</b> ' + escapeHtml(itemName(member.item) || 'Nao informado') + '</p>'
        + '<p><b>Nature:</b> ' + escapeHtml(member.nature || 'Nao informada')
        + ' · <b>EVs:</b> ' + escapeHtml(member.evs || 'Nao informados')
        + ' · <b>IVs:</b> ' + escapeHtml(member.ivs || 'Nao informados') + '</p>'
        + '<p><b>Movimentos:</b> ' + escapeHtml((member.moves || []).join(', ') || 'Nao informados') + '</p></article>';
    }).join('');

    $('#team-detail').innerHTML = '<h3>' + escapeHtml(team.name) + '</h3>'
      + '<p><b>Formato:</b> ' + escapeHtml(team.format) + ' · <b>Arquetipo:</b> ' + escapeHtml(team.archetype) + '</p>'
      + '<p><b>Origem:</b> ' + escapeHtml(team.source) + '</p>'
      + (team.player ? '<p><b>Player:</b> ' + escapeHtml(team.player) + ' · <b>Colocacao:</b> '
        + escapeHtml(team.placement) + ' · <a href="' + escapeHtml(team.tournamentUrl)
        + '" target="_blank" rel="noopener noreferrer">Abrir resultado do torneio</a></p>' : '')
      + (team.sourceUrl ? '<p><a href="' + escapeHtml(team.sourceUrl)
        + '" target="_blank" rel="noopener noreferrer">Fonte e ficha completa da equipe</a></p>' : '')
      + '<p>' + escapeHtml(team.strategy) + '</p>'
      + '<p><b>Pontos fortes:</b> ' + escapeHtml((team.strengths || []).join(' · ')) + '</p>'
      + '<p><b>Pontos fracos:</b> ' + escapeHtml((team.weaknesses || []).join(' · ')) + '</p>'
      + '<div class="member-grid">' + members + '</div>';
  }

  function itemName(id) {
    var item = catalogItems.find(function (entry) { return entry.id === id; });
    return item ? item.name : id;
  }

  function itemOptions(selected) {
    return '<option value="">Sem item</option>' + catalogItems.map(function (item) {
      return '<option value="' + escapeHtml(item.id) + '"' + (item.id === selected ? ' selected' : '') + '>'
        + escapeHtml(item.name) + '</option>';
    }).join('');
  }

  function renderBuilder() {
    $('#builder-members').innerHTML = builderMembers.map(function (member, index) {
      return '<article class="card builder-member" data-member-index="' + index + '">'
        + '<div class="member-heading">' + (member.image
          ? '<img class="builder-art" src="' + escapeHtml(member.image) + '" alt="">'
          : '<span class="image-unavailable">Sem imagem</span>')
        + '<h3>' + escapeHtml(member.name) + '</h3>'
        + '<span>' + escapeHtml((member.types || []).join(' / ')) + '</span>'
        + '<button class="mini" type="button" data-member-remove="' + index + '">Remover</button></div>'
        + '<label>Funcao <input data-member-field="role" value="' + escapeHtml(member.role || '') + '" placeholder="Ex.: Support"></label>'
        + '<label>Habilidade <input data-member-field="ability" value="' + escapeHtml(member.ability || '') + '"></label>'
        + '<label>Item <select data-member-field="item">' + itemOptions(member.item) + '</select></label>'
        + '<label>Nature <input data-member-field="nature" value="' + escapeHtml(member.nature || '') + '" placeholder="Ex.: Jolly"></label>'
        + '<label>Movimentos (separados por virgula) <input data-member-field="moves" value="'
        + escapeHtml((member.moves || []).join(', ')) + '"></label>'
        + '<label>EVs <input data-member-field="evs" value="' + escapeHtml(member.evs || '') + '"></label>'
        + '<label>IVs <input data-member-field="ivs" value="' + escapeHtml(member.ivs || '') + '"></label>'
        + '</article>';
    }).join('');
    renderSavedTeams();
  }

  function renderSavedTeams() {
    var saved = getSavedTeams();
    $('#saved-teams').innerHTML = '<h3>Equipes salvas neste navegador</h3>' + (saved.map(function (team) {
      return '<article class="saved-team"><span>' + escapeHtml(team.name) + ' (' + escapeHtml(team.format) + ', '
        + team.members.length + ' Pokemon)</span><button class="mini" type="button" data-saved-load="'
        + escapeHtml(team.id) + '">Carregar</button><button class="mini" type="button" data-saved-delete="'
        + escapeHtml(team.id) + '">Excluir</button></article>';
    }).join('') || '<p>Nenhuma equipe salva ainda.</p>');
    renderAnalyzerOptions();
  }

  function renderAnalyzerOptions() {
    var teamOptions = catalogTeams.map(function (team) {
      return '<option value="catalog:' + escapeHtml(team.id) + '">' + escapeHtml(team.name)
        + (team.sourceType === 'documented' ? ' (torneio documentado)' : ' (demonstrativa)') + '</option>';
    });
    getSavedTeams().forEach(function (team) {
      teamOptions.push('<option value="saved:' + escapeHtml(team.id) + '">' + escapeHtml(team.name) + ' (minha equipe)</option>');
    });
    ['#analyzer-team', '#analyzer-opponent', '#simulator-team', '#simulator-opponent'].forEach(function (selector) {
      var select = $(selector);
      var previous = select.value;
      var isOpponent = selector === '#analyzer-opponent' || selector === '#simulator-opponent';
      var options = (isOpponent
        ? ['<option value="">Selecione uma equipe adversaria</option>'].concat(teamOptions)
        : teamOptions);
      select.innerHTML = options.join('');
      if (options.some(function (option) {
        return option.indexOf('value="' + escapeHtml(previous) + '"') !== -1 && previous !== '';
      })) {
        select.value = previous;
      }
    });
  }

  function renderItems() {
    var categorySelect = $('#item-category');
    var selectedCategory = categorySelect.value;
    var categories = Array.from(new Set(catalogItems.map(function (item) { return item.category; }))).sort();
    categorySelect.innerHTML = '<option value="">Todas</option>' + categories.map(function (category) {
      return '<option value="' + escapeHtml(category) + '"' + (category === selectedCategory ? ' selected' : '')
        + '>' + escapeHtml(category) + '</option>';
    }).join('');
    ['#compare-item-a', '#compare-item-b'].forEach(function (selector) {
      $(selector).innerHTML = catalogItems.map(function (item) {
        return '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.name) + '</option>';
      }).join('');
    });
    filterItems();
  }

  function filterItems() {
    var query = $('#item-search').value.trim().toLowerCase();
    var category = $('#item-category').value;
    var visible = catalogItems.filter(function (item) {
      var searchable = [item.name, item.description, item.battleEffect, item.category,
        ...item.roles, ...item.strategies].join(' ').toLowerCase();
      return (!query || searchable.indexOf(query) !== -1) && (!category || item.category === category);
    });
    $('#item-catalog').innerHTML = visible.map(function (item) {
      return '<article class="card competitive-card item-card">' + (item.image
        ? '<img src="' + escapeHtml(item.image) + '" alt="" loading="lazy">'
        : '<span class="image-unavailable">Imagem indisponivel</span>') + '<div><h3>' + escapeHtml(item.name) + '</h3>'
        + '<p><b>' + escapeHtml(item.category) + '</b></p><p>' + escapeHtml(item.description) + '</p>'
        + '<p><b>Efeito:</b> ' + escapeHtml(item.battleEffect) + '</p>'
        + '<p><b>Usos:</b> ' + escapeHtml(item.strategies.join(', ')) + '</p>'
        + '<p><b>Funcoes compativeis:</b> ' + escapeHtml(item.roles.join(', ')) + '</p>'
        + '<p><b>Vantagem:</b> ' + escapeHtml(item.advantages.join(' ')) + '</p>'
        + '<p><b>Desvantagem:</b> ' + escapeHtml(item.disadvantages.join(' ')) + '</p>'
        + '<p>Os itens sao consultivos; seus efeitos ainda nao estao implementados em batalha.</p></div></article>';
    }).join('') || '<p class="card">Nenhum item corresponde aos filtros.</p>';
  }

  function renderItemSummaries(items, target) {
    $(target).innerHTML = items.map(function (item) {
      var catalogItem = catalogItems.find(function (entry) { return entry.id === item.id; });
      var image = catalogItem && catalogItem.image;
      return '<article class="card item-card">' + (image
        ? '<img src="' + escapeHtml(image) + '" alt="" loading="lazy">' : '')
        + '<div><h3>' + escapeHtml(item.name) + '</h3>'
        + '<p><b>' + escapeHtml(item.category) + '</b> · ' + escapeHtml(item.battleEffect) + '</p>'
        + '<p><b>Vantagem:</b> ' + escapeHtml(item.advantages.join(' ')) + '</p>'
        + '<p><b>Desvantagem:</b> ' + escapeHtml(item.disadvantages.join(' ')) + '</p></div></article>';
    }).join('') || '<p class="card">Nenhuma recomendacao encontrada para essa funcao.</p>';
  }

  function getPokemonDetails(name) {
    var key = name.toLowerCase();
    if (!pokemonDetails.has(key)) {
      pokemonDetails.set(key, request(pokemonApi + '/' + encodeURIComponent(name)));
    }
    return pokemonDetails.get(key);
  }

  function getItemImage(name) {
    var slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!requestedItemImages.has(slug)) {
      requestedItemImages.set(slug, request(api + '/items/' + encodeURIComponent(slug) + '/image'));
    }
    return requestedItemImages.get(slug);
  }

  async function renderCompetitiveProfile(pokemonName, profile, pokemon) {
    var sourceItems = await Promise.all(profile.items.slice(0, 6).map(async function (item) {
      try {
        var image = await getItemImage(item.name);
        return Object.assign({}, item, { image: image.image });
      } catch (error) {
        showStatus('Imagem de item indisponivel para ' + item.name + ': ' + error.message, true);
        return Object.assign({}, item, { image: null });
      }
    }));
    var stats = pokemon.stats || {};
    var abilities = (pokemon.abilities || []).map(function (ability) {
      return ability.name.replace(/-/g, ' ') + (ability.isHidden ? ' (oculta)' : '');
    });
    var players = profile.latestResults.map(function (result) {
      return '<article class="member-detail"><h4>' + escapeHtml(result.place) + ' — '
        + escapeHtml(result.tournament.name) + '</h4><p>Player: <a href="' + escapeHtml(result.playerUrl)
        + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(result.player) + '</a></p>'
        + '<p>Equipe: ' + escapeHtml(result.teamPokemon.join(', ') || 'Ver lista no site da fonte') + '</p>'
        + '<a href="' + escapeHtml(result.teamUrl) + '" target="_blank" rel="noopener noreferrer">Ver ficha desta equipe</a>'
        + ' · <a href="' + escapeHtml(result.tournament.url) + '" target="_blank" rel="noopener noreferrer">Ver torneio</a></article>';
    }).join('') || '<p>Nenhum resultado recente com player foi listado pela fonte para este Pokemon.</p>';
    var statCards = function (title, entries, useImages) {
      return '<section><h3>' + title + '</h3><ol>' + (entries.slice(0, 6).map(function (entry, index) {
        return '<li>' + (useImages && entry.image
          ? '<img class="item-stat-image" src="' + escapeHtml(entry.image) + '" alt="">'
          : '') + escapeHtml(entry.name) + ' — ' + escapeHtml(entry.usagePercent + '%') + '</li>';
      }).join('') || '<li>Sem estatisticas fornecidas.</li>') + '</ol></section>';
    };

    $('#pokemon-profile-content').innerHTML = '<div class="profile-heading">'
      + (pokemon.image ? '<img src="' + escapeHtml(pokemon.image) + '" alt="' + escapeHtml(pokemon.displayName) + '">' : '')
      + '<div><h2 id="profile-title">' + escapeHtml(pokemon.displayName) + ' — Ficha competitiva</h2>'
      + '<p>' + escapeHtml((pokemon.types || []).join(' / ')) + '</p>'
      + '<p><b>VGC · Regulamento:</b> ' + escapeHtml(profile.format) + '</p></div></div>'
      + '<p><b>Funcao inferida:</b> ' + escapeHtml(profile.role)
      + ' <span>(estimativa baseada nos golpes competitivos mais usados; nao e uma classificacao oficial)</span></p>'
      + '<p><b>Habilidades:</b> ' + escapeHtml(abilities.join(', ') || 'Sem dados') + '</p>'
      + '<p><b>Atributos base da PokéAPI:</b> ' + escapeHtml(Object.entries(stats).map(function (entry) {
        return entry[0] + ' ' + entry[1];
      }).join(' · ')) + '</p>'
      + '<div class="profile-stats">' + statCards('Golpes mais usados', profile.moves, false)
      + statCards('Habilidades mais usadas', profile.abilities, false)
      + statCards('Itens mais usados', sourceItems, true)
      + statCards('Parceiros de equipe mais frequentes', profile.partners, false) + '</div>'
      + '<h3>Players e equipes em resultados recentes</h3><div class="member-grid">' + players + '</div>'
      + '<p>Fonte competitiva: <a href="' + escapeHtml(profile.sourceUrl)
      + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(profile.source)
      + ' (formato ' + escapeHtml(profile.format) + ')</a>. Atualizado em '
      + escapeHtml(new Date(profile.retrievedAt).toLocaleString()) + '.</p>';
  }

  async function hydrateTeam(team) {
    var hydrated = JSON.parse(JSON.stringify(team));
    hydrated.members = await Promise.all(hydrated.members.map(async function (member) {
      if (member.stats && member.image && member.types && member.types.length) return member;
      var pokemon = await getPokemonDetails(member.name);
      member.stats = member.stats || pokemon.stats;
      member.types = member.types && member.types.length ? member.types : pokemon.types;
      member.image = member.image || pokemon.image;
      return member;
    }));
    return hydrated;
  }

  function resolveTeamSelection(value) {
    if (!value) return null;
    var selection = value.split(':');
    return selection[0] === 'catalog'
      ? catalogTeams.find(function (entry) { return entry.id === selection[1]; })
      : getSavedTeams().find(function (entry) { return entry.id === selection[1]; });
  }

  async function analyze(team, opponent, target) {
    if (!team || !opponent) throw new Error('Selecione sua equipe e uma equipe adversaria.');
    var hydrated = await Promise.all([hydrateTeam(team), hydrateTeam(opponent)]);
    var ownTeam = hydrated[0];
    var otherTeam = hydrated[1];
    var results = await Promise.all([
      request(api + '/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ownTeam)
      }),
      request(api + '/matchup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ team: ownTeam, opponent: otherTeam })
      })
    ]);
    var analysis = results[0];
    var matchup = results[1];
    var factorNames = {
      matchup: 'Confronto de tipos',
      archetypeFit: 'Encaixe no arquetipo',
      statsFit: 'Atributos para a funcao',
      itemSynergy: 'Sinergia do item',
      teamRoleValue: 'Valor da funcao na equipe'
    };
    var ranking = matchup.ranking.map(function (member, index) {
      return '<article class="card mvp-candidate"><h4>#' + (index + 1) + ' ' + escapeHtml(member.name)
        + (index === 0 ? ' — MVP' : '') + '</h4><p><b>' + escapeHtml(member.role)
        + '</b> · ' + member.score + '/100</p><p>Item: ' + escapeHtml(itemName(member.item) || 'Nenhum') + '</p>'
        + '<ul>' + Object.entries(member.factors).map(function (factor) {
          return '<li>' + escapeHtml(factorNames[factor[0]] || factor[0]) + ': ' + factor[1] + '/100</li>';
        }).join('') + '</ul><p>' + escapeHtml(member.explanation) + '</p></article>';
    }).join('');

    $(target).innerHTML = '<h3>MVP para este confronto: ' + escapeHtml(matchup.mvp.name)
      + ' (' + matchup.mvp.score + '/100)</h3><p><b>Sua equipe:</b> ' + escapeHtml(matchup.teamName)
      + ' · <b>Adversario:</b> ' + escapeHtml(matchup.opponentName)
      + ' · <b>Arquetipo:</b> ' + escapeHtml(matchup.archetype) + '</p>'
      + '<p>' + escapeHtml(matchup.method) + '</p><div class="competitive-grid">' + ranking + '</div>'
      + '<h3>Composicao e cobertura</h3><p><b>Fraquezas compartilhadas:</b> '
      + escapeHtml(analysis.exposedTypes.map(function (entry) {
        return entry.type + ' (' + entry.vulnerablePokemon.join(', ') + ')';
      }).join(' · ') || 'Nenhuma identificada.') + '</p>'
      + '<p><b>Funcoes basicas ausentes:</b> '
      + escapeHtml(analysis.missingRoles.join(', ') || 'Nenhuma das funcoes verificadas.') + '</p>'
      + '<ul>' + matchup.notes.map(function (note) { return '<li>' + escapeHtml(note) + '</li>'; }).join('') + '</ul>';
    if (target === '#analysis-result') {
      location.hash = '#competitivo';
      selectPanel('analyzer');
    }
    showStatus('Analise do confronto concluida. O MVP e uma pontuacao heuristica, nao uma previsao de vitoria.', false);
  }

  function selectPanel(panel) {
    document.querySelectorAll('[data-competitive-tab]').forEach(function (button) {
      var selected = button.dataset.competitiveTab === panel;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-selected', selected);
    });
    document.querySelectorAll('.competitive-panel').forEach(function (element) {
      element.classList.toggle('on', element.id === 'competitive-' + panel);
    });
  }

  function currentTeam() {
    return {
      name: $('#builder-name').value.trim() || 'Minha equipe',
      format: $('#builder-format').value,
      archetype: $('#builder-archetype').value.trim() || 'Balance',
      sourceType: 'user',
      source: 'Criada pelo usuario no POKE-BAG.',
      members: builderMembers
    };
  }

  function loadIntoBuilder(team) {
    builderMembers = JSON.parse(JSON.stringify(team.members));
    $('#builder-name').value = team.name;
    $('#builder-format').value = team.format;
    $('#builder-archetype').value = team.archetype || 'Balance';
    renderBuilder();
    showStatus('Equipe carregada no montador.', false);
    Promise.all(builderMembers.map(async function (member) {
      if (member.image) return member;
      var pokemon = await getPokemonDetails(member.name);
      member.image = pokemon.image;
      return member;
    })).then(renderBuilder).catch(function (error) {
      showStatus('Equipe carregada, mas nao foi possivel buscar todas as imagens: ' + error.message, true);
    });
    document.querySelector('#competitive-teams h2:nth-of-type(2)').scrollIntoView({ behavior: 'smooth' });
  }

  document.querySelectorAll('[data-competitive-tab]').forEach(function (button) {
    button.addEventListener('click', function () { selectPanel(button.dataset.competitiveTab); });
  });

  $('#team-format').addEventListener('change', renderTeamCatalog);
  $('#team-archetype').addEventListener('input', renderTeamCatalog);
  $('#team-catalog').addEventListener('click', function (event) {
    var detailId = event.target.dataset.teamDetail;
    var useId = event.target.dataset.teamUse;
    var team = catalogTeams.find(function (entry) { return entry.id === (detailId || useId); });
    if (!team) return;
    if (detailId) renderTeamDetail(team).catch(function (error) { showStatus(error.message, true); });
    if (useId) loadIntoBuilder(team);
  });

  $('#team-add-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    var name = $('#builder-pokemon').value.trim();
    if (builderMembers.length >= 6) {
      showStatus('Uma equipe pode conter no maximo 6 Pokemon.', true);
      return;
    }
    try {
      var pokemon = await request(pokemonApi + '/' + encodeURIComponent(name));
      if (builderMembers.some(function (member) { return member.name.toLowerCase() === pokemon.name.toLowerCase(); })) {
        showStatus('Esse Pokemon ja esta na equipe.', true);
        return;
      }
      builderMembers.push({
        name: pokemon.displayName,
        types: pokemon.types,
        stats: pokemon.stats,
        image: pokemon.image,
        ability: pokemon.abilities.length ? pokemon.abilities[0].name : '',
        item: '',
        nature: '',
        role: '',
        moves: [],
        evs: '',
        ivs: ''
      });
      $('#builder-pokemon').value = '';
      renderBuilder();
      showStatus(pokemon.displayName + ' adicionado.', false);
    } catch (error) {
      showStatus(error.message, true);
    }
  });

  $('#builder-members').addEventListener('input', function (event) {
    var field = event.target.dataset.memberField;
    if (!field) return;
    var member = builderMembers[Number(event.target.closest('[data-member-index]').dataset.memberIndex)];
    setMemberField(member, field, event.target.value);
  });
  $('#builder-members').addEventListener('change', function (event) {
    var field = event.target.dataset.memberField;
    if (!field) return;
    var member = builderMembers[Number(event.target.closest('[data-member-index]').dataset.memberIndex)];
    setMemberField(member, field, event.target.value);
  });
  $('#builder-members').addEventListener('click', function (event) {
    var index = event.target.dataset.memberRemove;
    if (index === undefined) return;
    builderMembers.splice(Number(index), 1);
    renderBuilder();
  });

  $('#save-team').addEventListener('click', function () {
    if (!builderMembers.length) {
      showStatus('Adicione pelo menos um Pokemon antes de salvar.', true);
      return;
    }
    var team = currentTeam();
    var saved = getSavedTeams();
    team.id = 'user-' + Date.now().toString(36);
    saved.push(team);
    if (storeSavedTeams(saved)) {
      renderSavedTeams();
      showStatus('Equipe salva neste navegador.', false);
    }
  });
  $('#analyze-builder-team').addEventListener('click', function () {
    analyze(currentTeam(), resolveTeamSelection($('#analyzer-opponent').value), '#analysis-result')
      .catch(function (error) { showStatus(error.message, true); });
  });
  $('#saved-teams').addEventListener('click', function (event) {
    var saved = getSavedTeams();
    var loadId = event.target.dataset.savedLoad;
    var deleteId = event.target.dataset.savedDelete;
    if (loadId) {
      var team = saved.find(function (entry) { return entry.id === loadId; });
      if (team) loadIntoBuilder(team);
    }
    if (deleteId) {
      if (storeSavedTeams(saved.filter(function (entry) { return entry.id !== deleteId; }))) {
        renderSavedTeams();
        showStatus('Equipe removida.', false);
      }
    }
  });

  $('#item-search').addEventListener('input', filterItems);
  $('#item-category').addEventListener('change', filterItems);
  $('#compare-items').addEventListener('click', async function () {
    try {
      var response = await request(api + '/items/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [$('#compare-item-a').value, $('#compare-item-b').value] })
      });
      renderItemSummaries(response.results, '#item-comparison');
    } catch (error) {
      showStatus(error.message, true);
    }
  });
  $('#recommend-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    try {
      var response = await request(api + '/items/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: $('#recommend-role').value,
          pokemonName: $('#recommend-pokemon').value.trim()
        })
      });
      renderItemSummaries(response.recommendations, '#item-recommendations');
      showStatus(response.note, false);
    } catch (error) {
      showStatus(error.message, true);
    }
  });
  $('#analyze-selected-team').addEventListener('click', function () {
    analyze(
      resolveTeamSelection($('#analyzer-team').value),
      resolveTeamSelection($('#analyzer-opponent').value),
      '#analysis-result'
    ).catch(function (error) { showStatus(error.message, true); });
  });
  $('#analyze-simulator-match').addEventListener('click', function () {
    analyze(
      resolveTeamSelection($('#simulator-team').value),
      resolveTeamSelection($('#simulator-opponent').value),
      '#simulator-analysis-result'
    ).catch(function (error) { showStatus(error.message, true); });
  });

  $('#dex').addEventListener('click', async function (event) {
    var link = event.target.closest('.competitive-profile');
    if (!link) return;
    event.preventDefault();
    var pokemonName = link.dataset.pokemonName;
    var dialog = $('#pokemon-profile-dialog');
    $('#pokemon-profile-content').textContent = 'Consultando a PokéAPI e os dados VGC...';
    if (location.hash !== '#competitivo') location.hash = '#competitivo';
    selectPanel('teams');
    if (!dialog.open) dialog.showModal();
    try {
      var responses = await Promise.all([
        request(api + '/pokemon/' + encodeURIComponent(pokemonName) + '/profile'),
        getPokemonDetails(pokemonName)
      ]);
      await renderCompetitiveProfile(pokemonName, responses[0], responses[1]);
    } catch (error) {
      $('#pokemon-profile-content').textContent = 'Nao foi possivel carregar a ficha competitiva: ' + error.message;
      showStatus(error.message, true);
    }
  });
  $('#close-profile').addEventListener('click', function () {
    $('#pokemon-profile-dialog').close();
  });

  function setMemberField(member, field, value) {
    member[field] = field === 'moves'
      ? value.split(',').map(function (move) { return move.trim(); }).filter(Boolean)
      : value;
  }

  Promise.all([
    request(api + '/teams'),
    request(api + '/items')
  ]).then(function (responses) {
    catalogTeams = responses[0].results;
    catalogItems = responses[1].results;
    renderTeamCatalog();
    renderItems();
    renderBuilder();
    renderAnalyzerOptions();
    request(api + '/items/images').then(function (response) {
      var images = Object.fromEntries(response.results.map(function (entry) { return [entry.id, entry.image]; }));
      catalogItems.forEach(function (item) { item.image = images[item.id] || null; });
      renderItems();
    }).catch(function (error) {
      showStatus('O catalogo carregou, mas nao foi possivel buscar imagens dos itens na PokéAPI: ' + error.message, true);
    });
  }).catch(function (error) {
    showStatus('Nao foi possivel carregar os dados competitivos: ' + error.message, true);
  });
})();
