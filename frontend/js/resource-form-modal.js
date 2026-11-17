// ============================================================
// Modal de criar/editar recurso da Biblioteca (admin/profissional)
// ============================================================
const RESOURCE_CATEGORIES = (typeof CATALOG_THEMES !== 'undefined' ? CATALOG_THEMES : []).map((c) => ({ id: c.id, name: c.name }));
const RESOURCE_TYPES = ['artigo', 'video', 'livro', 'pdf', 'cartilha', 'podcast', 'link'];

function openResourceFormModal(resource, { onSaved, isAdmin } = {}) {
  const root = document.getElementById('modal-root');
  const isEdit = !!resource;

  root.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal-box">
        <div class="modal-head">
          <h3>${isEdit ? 'Editar recurso' : 'Novo recurso'}</h3>
          <button class="modal-close" id="modal-close" type="button" aria-label="Fechar">${ICONS.x || '×'}</button>
        </div>
        <div id="modal-alert"></div>
        <form class="form-grid" id="resource-form">
          <div>
            <label class="label">Título</label>
            <input class="input" id="f-title" required value="${escapeHtml(resource?.title || '')}" />
          </div>
          <div>
            <label class="label">Resumo</label>
            <input class="input" id="f-summary" value="${escapeHtml(resource?.summary || '')}" />
          </div>
          <div>
            <label class="label">Conteúdo</label>
            <textarea class="input" id="f-content" rows="6">${escapeHtml(resource?.content || '')}</textarea>
          </div>
          <div class="form-row">
            <div>
              <label class="label">Categoria</label>
              <select class="input" id="f-category">
                ${RESOURCE_CATEGORIES.map((c) => `<option value="${c.id}" ${resource?.category_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="label">Tipo</label>
              <select class="input" id="f-type">
                ${RESOURCE_TYPES.map((t) => `<option value="${t}" ${resource?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div>
              <label class="label">Tempo de leitura (min)</label>
              <input type="number" min="1" class="input" id="f-minutes" value="${resource?.read_minutes || 5}" />
            </div>
            <div>
              <label class="label" id="f-url-label">Link externo (opcional)</label>
              <input class="input" id="f-url" value="${escapeHtml(resource?.external_url || '')}" placeholder="https://" />
              <p class="field-hint" id="f-url-hint"></p>
            </div>
          </div>
          <div class="form-actions">
            ${isEdit && isAdmin ? `<button type="button" class="btn btn-danger btn-sm" id="btn-delete" style="margin-right:auto">${ICONS.trash} Excluir</button>` : ''}
            <button type="button" class="btn btn-ghost" id="btn-cancel">Cancelar</button>
            <button type="submit" class="btn btn-primary" id="btn-save">Salvar</button>
          </div>
        </form>
      </div>
    </div>`;

  function close() { root.innerHTML = ''; }
  document.getElementById('modal-close').onclick = close;
  document.getElementById('btn-cancel').onclick = close;
  document.getElementById('modal-overlay').addEventListener('click', (e) => { if (e.target.id === 'modal-overlay') close(); });

  const urlHints = {
    video: ['URL do vídeo', 'Cole um link do YouTube/Vimeo, ou um arquivo .mp4 — ele aparece embutido na página do recurso.'],
    podcast: ['Link do episódio', 'Link do episódio (site, Spotify...) ou de um arquivo .mp3 — arquivos .mp3 ganham player embutido.'],
    livro: ['Link para o livro', 'Página do livro em repositório aberto (ex.: eduCAPES) ou PDF online.'],
    pdf: ['Link do PDF', 'Link online para o .pdf ou caminho local, ex.: assets/materiais/guia.pdf'],
    cartilha: ['Link da cartilha', 'Link do PDF ou da página oficial da cartilha.'],
  };
  function updateUrlHint() {
    const type = document.getElementById('f-type').value;
    const [label, hint] = urlHints[type] || ['Link externo (opcional)', 'Link para a fonte original, se houver.'];
    document.getElementById('f-url-label').textContent = label;
    document.getElementById('f-url-hint').textContent = hint;
  }
  updateUrlHint();
  document.getElementById('f-type').addEventListener('change', updateUrlHint);

  const deleteBtn = document.getElementById('btn-delete');
  if (deleteBtn) {
    deleteBtn.onclick = async () => {
      if (!(await confirmConectTea({
        title: 'Excluir recurso?',
        message: 'Este recurso será removido da Biblioteca e não poderá ser recuperado por este painel.',
        confirmText: 'Excluir recurso',
        cancelText: 'Manter recurso',
        danger: true,
      }))) return;
      await api.delete(`/resources/${resource.id}`);
      close();
      onSaved && onSaved();
    };
  }

  document.getElementById('resource-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: document.getElementById('f-title').value,
      summary: document.getElementById('f-summary').value,
      content: document.getElementById('f-content').value,
      categoryId: Number(document.getElementById('f-category').value),
      type: document.getElementById('f-type').value,
      readMinutes: Number(document.getElementById('f-minutes').value),
      externalUrl: document.getElementById('f-url').value,
      published: 1,
    };
    const saveBtn = document.getElementById('btn-save');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Salvando…';
    try {
      if (isEdit) await api.put(`/resources/${resource.id}`, payload);
      else await api.post('/resources', payload);
      close();
      onSaved && onSaved();
    } catch (err) {
      document.getElementById('modal-alert').innerHTML = `<div class="alert alert-error">${ICONS.alertCircle}<span>${escapeHtml(err.message)}</span></div>`;
      saveBtn.disabled = false;
      saveBtn.textContent = 'Salvar';
    }
  });
}
