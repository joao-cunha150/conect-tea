// Script da página historico.html (movido do HTML para permitir CSP sem 'unsafe-inline').
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, null);
  document.getElementById('empty-state').innerHTML = `${ICONS.history}<p>Você ainda não visualizou nenhum recurso. Os materiais que você abrir aparecerão aqui.</p><a class="vx-btn" href="biblioteca.html">Explorar a Biblioteca</a>`;
  document.getElementById('btn-clear').innerHTML = `${ICONS.trash} Limpar histórico`;

  async function load() {
    document.getElementById('resource-grid').innerHTML = resourceCardSkeletonHtml(3);
    document.getElementById('empty-state').style.display = 'none';
    const data = await api.get('/history');
    document.getElementById('btn-clear').style.display = data.history.length ? 'inline-flex' : 'none';
    document.getElementById('empty-state').style.display = data.history.length ? 'none' : 'block';
    CollectionView.mount({ items: data.history, label: ['material aberto', 'materiais abertos'], chipsEl: document.getElementById('pg-chips'), statEl: document.getElementById('pg-count'), gridEl: document.getElementById('resource-grid'), render: (r) => resourceCardHtml(r, {}) });
  }

  document.getElementById('btn-clear').onclick = async () => {
    if (!(await confirmConectTea({
      title: 'Limpar histórico?',
      message: 'Todo o seu histórico de leitura será apagado e não poderá ser recuperado.',
      confirmText: 'Limpar histórico',
      cancelText: 'Manter histórico',
      danger: true,
    }))) return;
    await api.delete('/history');
    load();
  };

  load();
})();
