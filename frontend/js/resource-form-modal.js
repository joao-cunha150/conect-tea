// ============================================================
// Modal de criar/editar recurso da Biblioteca (admin/profissional)
// - Temas vêm do servidor (/categories): temas criados no admin aparecem aqui.
// - Metadados dos filtros (público, idade, etapa, idioma, instituição, acesso gratuito) são salvos no banco
//   quando ele já tem a migração 010 (/resources/meta-options informa); antes dela, o formulário avisa e não os envia.
// - "Publicado" desmarcado = rascunho (só admin e o autor veem). Antes, salvar sempre publicava.
// ============================================================
const RESOURCE_TYPES = ['artigo', 'video', 'livro', 'pdf', 'cartilha', 'podcast', 'link'];
const META_LABELS = {
  audiences: { autista: 'Pessoas autistas', suspeita: 'Quem suspeita ser autista', familia: 'Pais, mães e familiares', jovem: 'Crianças e adolescentes', adulto: 'Adultos autistas', professor: 'Professores e educação', saude: 'Psicólogos e saúde', cuidador: 'Cuidadores', aprender: 'Quem quer aprender', convive: 'Quem convive com autistas', inclusao: 'Quem trabalha com inclusão' },
  ages: { todas: 'Todas as idades', infancia: 'Infância', adolescencia: 'Adolescência', adulto: 'Vida adulta' },
  stages: { todas: 'Todas as etapas', infantil: 'Educação infantil', fundamental: 'Ensino fundamental', medio: 'Ensino médio', superior: 'Ensino superior' },
  languages: { pt: 'Português', en: 'Inglês', es: 'Espanhol' },
};

// Metadados atuais do material: do banco (colunas meta_*) ou, sem a migração, do catálogo do site (só para mostrar).
function metaAtual(resource) {
  if (!resource) return { aud: [], age: '', stage: '', inst: '', lang: '', free: false };
  if (Object.prototype.hasOwnProperty.call(resource, 'meta_audiences')) {
    return { aud: String(resource.meta_audiences || '').split(',').filter(Boolean), age: resource.meta_age || '', stage: resource.meta_stage || '',
      inst: resource.meta_institution || '', lang: resource.meta_language || '', free: !!Number(resource.meta_free) };
  }
  return { aud: [], age: '', stage: '', inst: '', lang: '', free: false };
}

async function openResourceFormModal(resource, { onSaved, isAdmin } = {}) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const isEdit = !!resource;
  const opener = document.activeElement;
  // material completo (a lista de gestão não traz conteúdo nem metadados) + temas + opções dos metadados
  let categorias = [], opcoes = { available: false };
  try {
    const [full, cats, opts] = await Promise.all([
      isEdit ? api.get(`/resources/${resource.id}`).then((d) => d.resource).catch(() => resource) : Promise.resolve(null),
      api.get('/categories').then((d) => d.categories || []).catch(() => []),
      api.get('/resources/meta-options').catch(() => ({ available: false })),
    ]);
    if (isEdit && full) resource = full;
    categorias = cats; opcoes = opts || { available: false };
  } catch (_) { /* segue com o que tiver */ }
  if (!categorias.length && typeof CATALOG_THEMES !== 'undefined') categorias = CATALOG_THEMES.map((c) => ({ id: c.id, name: c.name }));
  const meta = metaAtual(resource);
  const publicado = isEdit ? Number(resource.published) !== 0 : true;
  const opt = (obj, atual, vazio) => (vazio ? `<option value="">${vazio}</option>` : '') + Object.entries(obj).map(([k, l]) => `<option value="${k}" ${atual === k ? 'selected' : ''}>${escapeHtml(l)}</option>`).join('');

  root.innerHTML = `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="rf-title">
        <div class="modal-head">
          <h3 id="rf-title">${isEdit ? 'Editar recurso' : 'Novo recurso'}</h3>
          <button class="modal-close" id="modal-close" type="button" aria-label="Fechar">${ICONS.x || '×'}</button>
        </div>
        <div id="modal-alert"></div>
        <form class="form-grid" id="resource-form">
          <div>
            <label class="label" for="f-title">Título</label>
            <input class="input" id="f-title" required value="${escapeHtml(resource?.title || '')}" />
          </div>
          <div>
            <label class="label" for="f-summary">Resumo</label>
            <input class="input" id="f-summary" value="${escapeHtml(resource?.summary || '')}" />
          </div>
          <div>
            <label class="label" for="f-content">Conteúdo</label>
            <textarea class="input" id="f-content" rows="6">${escapeHtml(resource?.content || '')}</textarea>
          </div>
          <div class="form-row">
            <div>
              <label class="label" for="f-category">Tema</label>
              <select class="input" id="f-category">
                ${categorias.map((c) => `<option value="${c.id}" ${Number(resource?.category_id) === Number(c.id) ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="label" for="f-type">Tipo</label>
              <select class="input" id="f-type">
                ${RESOURCE_TYPES.map((t) => `<option value="${t}" ${resource?.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div>
              <label class="label" for="f-minutes">Tempo de leitura (min)</label>
              <input type="number" min="1" class="input" id="f-minutes" value="${resource?.read_minutes || 5}" />
            </div>
            <div>
              <label class="label" id="f-url-label" for="f-url">Link externo (opcional)</label>
              <input class="input" id="f-url" aria-describedby="f-url-hint" value="${escapeHtml(resource?.external_url || '')}" placeholder="https://" />
              <p class="field-hint" id="f-url-hint"></p>
            </div>
          </div>
          <div>
            <label class="label" for="f-capa">Capa oficial (opcional)</label>
            <input class="input" id="f-capa" type="url" inputmode="url" maxlength="255" aria-describedby="f-capa-hint" value="${escapeHtml(resource?.cover_url || '')}" placeholder="https://… (imagem da capa do livro ou do material)" />
            <p class="field-hint" id="f-capa-hint">Link https da capa oficial do livro ou da imagem oficial do material, com permissão de uso. Sem capa, o cartão mostra uma ilustração do tema; vídeos do YouTube usam a miniatura do próprio vídeo.</p>
          </div>

          <fieldset class="rf-meta" id="rf-meta" style="border:1px solid var(--border);border-radius:14px;padding:14px 16px;margin:0;display:grid;gap:12px">
            <legend class="label" style="padding:0 6px">Filtros da Biblioteca</legend>
            ${opcoes.available ? '' : `<p class="field-hint" id="rf-meta-aviso">${opcoes.demo ? 'No modo demonstração estes campos não são salvos.' : 'Estes campos ainda não podem ser salvos: falta aplicar a migração 010 no banco.'} O restante do material é salvo normalmente.</p>`}
            <fieldset style="border:0;padding:0;margin:0">
              <legend class="label">Para quem é</legend>
              <div style="display:flex;flex-wrap:wrap;gap:6px 16px">
                ${Object.entries(META_LABELS.audiences).map(([k, l]) => `<label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" name="f-aud" value="${k}" ${meta.aud.includes(k) ? 'checked' : ''}> ${escapeHtml(l)}</label>`).join('')}
              </div>
            </fieldset>
            <div class="form-row">
              <div><label class="label" for="f-age">Faixa etária</label><select class="input" id="f-age">${opt(META_LABELS.ages, meta.age, 'Não informar')}</select></div>
              <div><label class="label" for="f-stage">Etapa de ensino</label><select class="input" id="f-stage">${opt(META_LABELS.stages, meta.stage, 'Não informar')}</select></div>
            </div>
            <div class="form-row">
              <div><label class="label" for="f-lang">Idioma</label><select class="input" id="f-lang">${opt(META_LABELS.languages, meta.lang, 'Não informar')}</select></div>
              <div><label class="label" for="f-inst">Instituição ou autoria</label><input class="input" id="f-inst" maxlength="255" value="${escapeHtml(meta.inst)}" /></div>
            </div>
            <label style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" id="f-free" ${meta.free ? 'checked' : ''}> Acesso gratuito confirmado</label>
            ${window.ConectFormatos ? `<div><label class="label" for="f-format">Formato detalhado</label><select class="input" id="f-format" aria-describedby="f-format-dica">${opt(ConectFormatos.FORMATOS, (resource && resource.meta_format) || '', 'Deduzir pelo título e pelo link')}</select>
              <small id="f-format-dica" class="help">Documentário, palestra, entrevista, e-book, guia… Deixe em “Deduzir” se não tiver certeza.</small></div>` : ''}
          </fieldset>

          <label style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" id="f-published" ${publicado ? 'checked' : ''} aria-describedby="f-published-hint"> Publicado na Biblioteca</label>
          <p class="field-hint" id="f-published-hint">Desmarque para salvar como rascunho: só a administração e quem cadastrou conseguem ver.</p>

          <div class="form-actions">
            ${isEdit && isAdmin ? `<button type="button" class="btn btn-danger btn-sm" id="btn-delete" style="margin-right:auto">${ICONS.trash} Excluir</button>` : ''}
            <button type="button" class="btn btn-ghost" id="btn-cancel">Cancelar</button>
            <button type="submit" class="btn btn-primary" id="btn-save">Salvar</button>
          </div>
        </form>
      </div>
    </div>`;

  // Teclado: Tab fica dentro do formulário, Esc fecha e o foco volta para o botão que abriu (ConectModal, em utils.js).
  let liberar = () => {};
  function close() { liberar(); root.innerHTML = ''; if (opener && document.body.contains(opener) && document.activeElement === document.body) opener.focus(); }
  document.getElementById('modal-close').onclick = close;
  document.getElementById('btn-cancel').onclick = close;
  document.getElementById('modal-overlay').addEventListener('click', (e) => { if (e.target.id === 'modal-overlay') close(); });
  liberar = ConectModal.ativar(root.querySelector('.modal-box'), { onEscape: close, foco: '#f-title' });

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
      coverUrl: document.getElementById('f-capa').value.trim(),
      published: document.getElementById('f-published').checked ? 1 : 0,
    };
    if (opcoes.available) Object.assign(payload, {
      audiences: [...document.querySelectorAll('input[name="f-aud"]:checked')].map((c) => c.value),
      ageRange: document.getElementById('f-age').value,
      schoolStage: document.getElementById('f-stage').value,
      language: document.getElementById('f-lang').value,
      institution: document.getElementById('f-inst').value,
      freeAccess: document.getElementById('f-free').checked,
      ...(document.getElementById('f-format') ? { format: document.getElementById('f-format').value } : {}),
    });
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
