// ============================================================
// Minhas publicações — materiais cadastrados por profissionais e pela administração.
// Profissional: só os próprios (publicados e rascunhos). Admin: escolhe entre os seus, rascunhos de todos ou todos.
// O servidor confere tudo (GET /resources/manage e PUT /resources/:id); a tela só organiza.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  if (!['admin', 'professional'].includes(user.role)) { location.href = 'painel.html'; return; }
  renderTopNav(user, 'publicacoes');
  const $ = (id) => document.getElementById(id);
  const isAdmin = user.role === 'admin';
  const params = new URLSearchParams(location.search);
  const estado = { page: 1, search: '', scope: isAdmin && ['mine', 'drafts', 'all'].includes(params.get('escopo')) ? params.get('escopo') : 'mine' };
  if (isAdmin) { $('pub-escopo').hidden = false; $('pub-escopo').value = estado.scope; $('pub-th-autor').hidden = false; }

  let espera;
  $('pub-busca').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => { estado.search = $('pub-busca').value.trim(); estado.page = 1; carregar(); }, 300); });
  $('pub-filtros').addEventListener('submit', (e) => { e.preventDefault(); estado.search = $('pub-busca').value.trim(); estado.page = 1; carregar(); });
  $('pub-escopo').addEventListener('change', () => { estado.scope = $('pub-escopo').value; estado.page = 1; carregar(); });
  $('pub-ant').addEventListener('click', () => { if (estado.page > 1) { estado.page--; carregar(); } });
  $('pub-prox').addEventListener('click', () => { estado.page++; carregar(); });
  $('pub-novo').addEventListener('click', () => openResourceFormModal(null, { onSaved: () => { estado.page = 1; carregar('Material salvo.'); }, isAdmin }));

  async function carregar(aviso) {
    clearAlert('pub-alert');
    const qs = new URLSearchParams({ scope: estado.scope, page: String(estado.page), limit: '20' });
    if (estado.search) qs.set('search', estado.search);
    let dados;
    try { dados = await api.get('/resources/manage?' + qs); }
    catch (err) { showAlert('pub-alert', 'error', err.message || 'Não foi possível carregar a lista agora.'); return; }
    if (estado.page > dados.pages && dados.total > 0) { estado.page = dados.pages; return carregar(aviso); }
    const total = Number(dados.total || 0);
    $('pub-resumo').textContent = total === 0
      ? (estado.scope === 'drafts' ? 'Nenhum rascunho no momento.' : estado.search ? 'Nenhum material com esse título.' : 'Você ainda não cadastrou materiais. Use "Novo material".')
      : `${total} ${total === 1 ? 'material' : 'materiais'}.`;
    // Fase 3: lista vazia vira um estado vazio de verdade, sem a tabela só com o cabeçalho
    const tabela = document.querySelector('.admin-wrap'); if (tabela) tabela.hidden = total === 0;
    $('pub-resumo').classList.toggle('empty-state', total === 0);
    if (aviso) showAlert('pub-alert', 'success', aviso);
    $('pub-pag').textContent = `Página ${estado.page} de ${dados.pages}`;
    $('pub-ant').disabled = estado.page <= 1; $('pub-prox').disabled = estado.page >= dados.pages;
    $('pub-paginas').style.display = dados.pages <= 1 ? 'none' : '';
    $('pub-lista').innerHTML = dados.resources.map((r) => {
      const pub = Number(r.published) === 1;
      const meu = Number(r.author_id) === Number(user.id);
      const podeEditar = isAdmin || meu;   // o servidor confere de novo
      return `<tr>
        <td data-label="Situação"><span class="pub-sit ${pub ? 'is-pub' : 'is-draft'}">${pub ? 'Publicado' : 'Rascunho'}</span></td>
        <td data-label="Título">${pub ? `<a href="artigo.html?id=${Number(r.id)}">${escapeHtml(r.title)}</a>` : escapeHtml(r.title)}</td>
        <td data-label="Tema">${escapeHtml(r.category_name || '—')}</td>
        ${isAdmin ? `<td data-label="Cadastrado por">${escapeHtml(r.author_name || (r.author_id ? '—' : 'Catálogo do site'))}</td>` : ''}
        <td data-label="Atualizado">${formatDate(r.updated_at)}</td>
        <td class="admin-acts-cell" data-label="Ações">${podeEditar ? `<div class="admin-acts">
          <button type="button" class="admin-act" data-editar="${Number(r.id)}" aria-label="Editar: ${escapeHtml(r.title)}">${ICONS.pencil}<span>Editar</span></button>
          <button type="button" class="admin-act" data-publicar="${Number(r.id)}" data-valor="${pub ? 0 : 1}" aria-label="${pub ? 'Voltar para rascunho' : 'Publicar'}: ${escapeHtml(r.title)}">${pub ? ICONS.rotate : ICONS.checkCircle}<span>${pub ? 'Voltar para rascunho' : 'Publicar'}</span></button>
        </div>` : ''}</td>
      </tr>`;
    }).join('');
    document.querySelectorAll('[data-editar]').forEach((b) => b.onclick = () => openResourceFormModal({ id: Number(b.dataset.editar) }, { onSaved: () => carregar('Material salvo.'), isAdmin }));
    document.querySelectorAll('[data-publicar]').forEach((b) => b.onclick = async () => {
      const publicar = b.dataset.valor === '1';
      if (!(await confirmConectTea({
        title: publicar ? 'Publicar este material?' : 'Voltar para rascunho?',
        message: publicar ? 'Ele passa a aparecer na Biblioteca para todas as pessoas.' : 'Ele sai da Biblioteca e só você e a administração continuam vendo.',
        confirmText: publicar ? 'Publicar' : 'Voltar para rascunho',
        cancelText: 'Cancelar',
      }))) return;
      try { await api.put(`/resources/${b.dataset.publicar}`, { published: publicar ? 1 : 0 }); carregar(publicar ? 'Material publicado.' : 'Material voltou para rascunho.'); }
      catch (err) { showAlert('pub-alert', 'error', err.message); }
    });
  }
  carregar();
})();
