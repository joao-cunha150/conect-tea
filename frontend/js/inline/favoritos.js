// Script da página favoritos.html (movido do HTML para permitir CSP sem 'unsafe-inline').
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, null);
  document.getElementById('empty-state').innerHTML = `${ICONS.heart}<p>Você ainda não favoritou nenhum recurso. Toque no coração de um material para guardá-lo aqui.</p><a class="vx-btn" href="biblioteca.html">Explorar a Biblioteca</a>`;

  async function load() {
    document.getElementById('resource-grid').innerHTML = resourceCardSkeletonHtml(3);
    document.getElementById('empty-state').style.display = 'none';
    const data = await api.get('/favorites');
    document.getElementById('empty-state').style.display = data.favorites.length ? 'none' : 'block';
    const grid = document.getElementById('resource-grid');
    CollectionView.mount({ items: data.favorites, label: ['material salvo', 'materiais salvos'], chipsEl: document.getElementById('pg-chips'), statEl: document.getElementById('pg-count'), gridEl: grid, render: (r) => resourceCardHtml(r, { favorited: true, showFavoriteBtn: true }), after: (g) => wireFavoriteButtons(g, () => load()) });
  }
  load();
})();
