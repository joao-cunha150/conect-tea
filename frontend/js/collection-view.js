// Visão de coleção (Favoritos e Histórico): contador no cabeçalho + filtro por tema.
// Só organiza na tela os itens que a API já devolveu; não cria nem altera dados.
(function () {
  function mount({ items, label, chipsEl, statEl, gridEl, render, after }) {
    let active = '';
    const counts = new Map();
    items.forEach((r) => { const k = r.category_slug || 'geral'; const c = counts.get(k) || { n: 0, name: r.category_name || 'Geral', color: r.category_color || '#5A93E0' }; c.n++; counts.set(k, c); });
    if (statEl) statEl.innerHTML = items.length ? `<b>${items.length}</b><span>${items.length === 1 ? label[0] : label[1]}</span>` : '';
    function draw() {
      const list = active ? items.filter((r) => (r.category_slug || 'geral') === active) : items;
      gridEl.innerHTML = list.map(render).join('');
      if (after) after(gridEl, list);
      if (chipsEl) chipsEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.slug || '') === active)));
    }
    if (chipsEl) {
      if (counts.size < 2) chipsEl.hidden = true;
      else {
        chipsEl.hidden = false;
        chipsEl.innerHTML = `<button type="button" class="pg-chip" data-slug="" aria-pressed="true"><span>Todos</span><small>${items.length}</small></button>` +
          [...counts.entries()].map(([slug, c]) => `<button type="button" class="pg-chip" data-slug="${slug}" style="--c:${c.color}" aria-pressed="false"><i aria-hidden="true"></i><span>${c.name}</span><small>${c.n}</small></button>`).join('');
        chipsEl.onclick = (e) => { const b = e.target.closest('button[data-slug]'); if (!b) return; active = b.dataset.slug === active ? '' : b.dataset.slug; draw(); };
      }
    }
    draw();
  }
  window.CollectionView = { mount };
})();
