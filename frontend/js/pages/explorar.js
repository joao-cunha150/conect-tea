(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'explorar');

  const count = (fn) => CATALOG_RESOURCES.filter(fn).length;

  // Busca → leva para a Biblioteca já filtrada
  document.getElementById('explore-search').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = document.getElementById('explore-search-input').value.trim();
    location.href = q ? `biblioteca.html?busca=${encodeURIComponent(q)}` : 'biblioteca.html';
  });

  // Temas — mesmos 9 da Home, cada um com o filtro correto
  document.getElementById('explore-categories').innerHTML = CATALOG_THEMES.map((t) => `
    <a class="tx" style="--tc:${t.color}" href="biblioteca.html?categoria=${t.slug}">
      <span class="tx-count">${count(r => r.theme === t.slug)}</span>
      <span class="tx-icon">${ICONS[t.icon] || ICONS.bookOpen}</span>
      <strong>${t.name}</strong><p>${t.desc}</p><span class="tx-arrow">→</span>
    </a>`).join('') + `
    <a class="tx" style="--tc:#8891A0" href="biblioteca.html">
      <span class="tx-count">${CATALOG_RESOURCES.length}</span>
      <span class="tx-icon">${ICONS.compass}</span>
      <strong>Todos os materiais</strong><p>Veja a Biblioteca completa e combine filtros.</p><span class="tx-arrow">→</span>
    </a>`;

  // Formatos
  const formats = [
    ['video', 'Vídeos', 'play', '#F0806B', 'Assista e aprenda no seu ritmo.'],
    ['livro', 'Livros', 'bookMarked', '#8B6FD6', 'Livros digitais abertos (eduCAPES).'],
    ['cartilha', 'Cartilhas', 'bookOpen', '#3BB3C4', 'Guias práticos e oficiais.'],
    ['podcast', 'Podcasts', 'mic', '#54B27A', 'Conversas feitas por autistas.'],
    ['pdf', 'PDFs', 'fileText', '#F2B84B', 'Documentos para consulta.'],
    ['artigo', 'Artigos', 'fileText', '#5A93E0', 'Leituras curtas e objetivas.'],
  ];
  document.getElementById('explore-formats').innerHTML = formats.map(([t, name, ic, color, text]) => `
    <a class="fx" style="--fc:${color}" href="biblioteca.html?tipo=${t}">
      <span class="fx-tag">${count(r => r.type === t)} itens</span>
      <span class="fx-icon">${ICONS[ic]}</span>
      <strong>${name}</strong><p>${text}</p>
    </a>`).join('');

  // Sugestões com base em favoritos/histórico/objetivos
  const grid = document.getElementById('explore-recommended');
  grid.innerHTML = resourceCardSkeletonHtml(3);
  try {
    const [all, fav, hist] = await Promise.all([api.get('/resources?limit=200'), api.get('/favorites'), api.get('/history')]);
    const category = ConectExperience.dominantCategory(all.resources, fav.favorites, hist.history);
    const seen = new Set(hist.history.map(r => r.id));
    let picks = all.resources.filter(r => r.category_slug === category && !seen.has(r.id));
    if (picks.length < 3) picks = [...picks, ...all.resources.filter(r => !seen.has(r.id) && !picks.some(p => p.id === r.id))];
    // varia os formatos: evita três cards do mesmo tipo
    const mixed = []; const types = new Set();
    for (const r of picks) { if (!types.has(r.type)) { mixed.push(r); types.add(r.type); } if (mixed.length === 3) break; }
    for (const r of picks) { if (mixed.length === 3) break; if (!mixed.includes(r)) mixed.push(r); }
    const favIds = new Set(fav.favorites.map(r => r.id));
    grid.innerHTML = mixed.length ? mixed.map(r => resourceCardHtml(r, { favorited: favIds.has(r.id), showFavoriteBtn: true })).join('') : '<div class="vx-note"><p>Explore alguns conteúdos para receber sugestões.</p></div>';
    wireFavoriteButtons(grid);
  } catch (err) {
    grid.innerHTML = '<div class="vx-note"><p>Não foi possível carregar recomendações agora.</p></div>';
  }
})();
