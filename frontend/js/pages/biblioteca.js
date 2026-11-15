(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'biblioteca');

  const canManage = user.role === 'admin' || user.role === 'professional';
  const $ = (id) => document.getElementById(id);
  $('search-icon').innerHTML = ICONS.search;

  const newBtn = $('btn-new-resource');
  if (canManage) {
    newBtn.style.display = 'inline-flex';
    newBtn.innerHTML = ICONS.plus + ' Novo recurso';
    newBtn.onclick = () => openResourceFormModal(null, { onSaved: refresh, isAdmin: user.role === 'admin' });
  }

  const typeTabs = [
    { label: 'Todos', value: '' }, { label: 'Artigos', value: 'artigo' }, { label: 'Vídeos', value: 'video' },
    { label: 'Livros', value: 'livro' }, { label: 'Podcasts', value: 'podcast' }, { label: 'Cartilhas', value: 'cartilha' }, { label: 'PDFs', value: 'pdf' },
  ];

  const initial = new URL(location.href).searchParams;
  let categoria = qs('categoria') || 'todos';
  let tipo = initial.get('tipo') || '';
  let search = initial.get('busca') || '';
  let audience = initial.get('publico') || '';
  let duration = initial.get('duracao') || '';
  let sort = initial.get('ordem') || 'recent';
  $('search-input').value = search; $('audience-filter').value = audience; $('duration-filter').value = duration; $('sort-filter').value = sort;

  let favIds = new Set();
  let everything = [];   // lista completa (para contagens nos chips)

  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const textOf = (r) => norm(`${r.title} ${r.summary || ''} ${r.content || ''} ${r.category_name || ''}`);

  const audienceRules = {
    pessoa: (r) => ['vida-adulta', 'bem-estar'].includes(r.category_slug) || /pessoas? autistas?|autistas|autonomia/.test(textOf(r)),
    familia: (r) => r.category_slug === 'familia' || /familia|cuidador|pais |maes/.test(textOf(r)),
    escola: (r) => r.category_slug === 'educacao' || /escola|professor|estudante|educador|sala de aula/.test(textOf(r)),
    profissional: (r) => ['pdf', 'livro'].includes(r.type) || /profission|equipe|terapia|servico|diretriz|saude/.test(textOf(r)),
  };

  const baseFilter = (r, { ignoreCat = false, ignoreType = false } = {}) => {
    if (!ignoreCat && categoria !== 'todos' && r.category_slug !== categoria) return false;
    if (!ignoreType && tipo && r.type !== tipo) return false;
    if (search && !textOf(r).includes(norm(search))) return false;
    if (audience && !audienceRules[audience](r)) return false;
    const m = Number(r.read_minutes || 0);
    if (duration === 'short' && m > 5) return false;
    if (duration === 'medium' && (m < 6 || m > 10)) return false;
    if (duration === 'long' && m <= 10) return false;
    return true;
  };

  function renderChips() {
    const themeChips = [{ label: 'Todos', slug: 'todos' }, ...CATALOG_THEMES.map(t => ({ label: t.short, slug: t.slug }))];
    $('lib-tabs').innerHTML = themeChips.map((t) => {
      const n = everything.filter(r => baseFilter(r, { ignoreCat: true }) && (t.slug === 'todos' || r.category_slug === t.slug)).length;
      return `<button class="chip ${categoria === t.slug ? 'active' : ''}" data-slug="${t.slug}">${t.label} <small>${n}</small></button>`;
    }).join('');
    $('lib-tabs').querySelectorAll('.chip').forEach((btn) => btn.onclick = () => { categoria = btn.dataset.slug; refresh(); });

    $('lib-type-tabs').innerHTML = typeTabs.map((t) => {
      const n = everything.filter(r => baseFilter(r, { ignoreType: true }) && (!t.value || r.type === t.value)).length;
      return `<button class="chip ${tipo === t.value ? 'active' : ''}" data-type="${t.value}">${t.label} <small>${n}</small></button>`;
    }).join('');
    $('lib-type-tabs').querySelectorAll('.chip').forEach((btn) => btn.onclick = () => { tipo = btn.dataset.type; refresh(); });
  }

  function syncUrl() {
    const url = new URL(location.href);
    const setOrDelete = (key, value, def = '') => value && value !== def ? url.searchParams.set(key, value) : url.searchParams.delete(key);
    setOrDelete('categoria', categoria, 'todos'); setOrDelete('tipo', tipo); setOrDelete('busca', search);
    setOrDelete('publico', audience); setOrDelete('duracao', duration); setOrDelete('ordem', sort, 'recent');
    history.replaceState(null, '', url);
  }

  function render() {
    const grid = $('resource-grid'); const empty = $('empty-state');
    let list = everything.filter((r) => baseFilter(r));
    list.sort((a, b) => sort === 'az' ? a.title.localeCompare(b.title, 'pt-BR')
      : sort === 'popular' ? Number(b.views || 0) - Number(a.views || 0)
      : sort === 'shortest' ? Number(a.read_minutes || 0) - Number(b.read_minutes || 0)
      : new Date(b.created_at || 0) - new Date(a.created_at || 0));

    $('library-result-count').innerHTML = `<b>${list.length}</b> recurso${list.length === 1 ? '' : 's'} encontrado${list.length === 1 ? '' : 's'}`;
    if (!list.length) {
      grid.innerHTML = '';
      empty.style.display = 'flex';
      empty.innerHTML = `${ICONS.bookX}<strong>Nada encontrado com esses filtros.</strong><span>Tente remover algum filtro ou pergunte à IA.</span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px"><button class="vx-btn" id="empty-clear">Limpar filtros</button><a class="vx-btn vx-btn-primary" href="chat.html?novo=1">Perguntar à IA</a></div>`;
      $('empty-clear').onclick = clearFilters;
      return;
    }
    empty.style.display = 'none';
    grid.innerHTML = list.map((r) => resourceCardHtml(r, { favorited: favIds.has(r.id), showFavoriteBtn: true, showEditBtn: canManage })).join('');
    wireFavoriteButtons(grid, (id, val) => { val ? favIds.add(Number(id)) : favIds.delete(Number(id)); });
    if (canManage) {
      grid.querySelectorAll('[data-edit]').forEach((btn) => btn.onclick = () => {
        const resource = everything.find((r) => r.id === Number(btn.dataset.edit));
        openResourceFormModal(resource, { onSaved: reload, isAdmin: user.role === 'admin' });
      });
    }
  }

  function refresh() { syncUrl(); renderChips(); render(); }

  async function reload() {
    const [data, favs] = await Promise.all([api.get('/resources?limit=500'), api.get('/favorites')]);
    everything = data.resources; favIds = new Set(favs.favorites.map((f) => f.id));
    refresh();
  }

  function clearFilters() {
    categoria = 'todos'; tipo = ''; search = ''; audience = ''; duration = ''; sort = 'recent';
    $('search-input').value = ''; $('audience-filter').value = ''; $('duration-filter').value = ''; $('sort-filter').value = 'recent';
    refresh();
  }

  $('audience-filter').addEventListener('change', (e) => { audience = e.target.value; refresh(); });
  $('duration-filter').addEventListener('change', (e) => { duration = e.target.value; refresh(); });
  $('sort-filter').addEventListener('change', (e) => { sort = e.target.value; refresh(); });
  $('btn-clear-library-filters').onclick = clearFilters;
  let timer;
  $('search-input').addEventListener('input', (e) => { search = e.target.value; clearTimeout(timer); timer = setTimeout(refresh, 200); });

  $('resource-grid').innerHTML = resourceCardSkeletonHtml(6);
  try { await reload(); }
  catch (e) {
    $('resource-grid').innerHTML = '';
    $('empty-state').style.display = 'flex';
    $('empty-state').innerHTML = `${ICONS.alertCircle}<strong>${escapeHtml(e.message || 'Não foi possível carregar a Biblioteca.')}</strong>`;
  }
})();
