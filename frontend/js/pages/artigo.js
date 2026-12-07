// ============================================================
// Página do material: vídeo embutido, áudio, botão para a fonte
// original (PDF/livro/cartilha/podcast), texto de apoio e
// materiais relacionados do mesmo tema.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'biblioteca');

  const id = qs('id');
  const content = document.getElementById('content');

  // YouTube/Vimeo → URL de embed
  function toEmbedUrl(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) {
        if (u.pathname.startsWith('/results') || u.pathname.startsWith('/playlist')) return null;
        const videoId = u.hostname.includes('youtu.be') ? u.pathname.slice(1) : u.searchParams.get('v');
        return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?rel=0` : null;
      }
      if (u.hostname.includes('vimeo.com')) {
        const videoId = u.pathname.split('/').filter(Boolean)[0];
        return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
      }
    } catch (e) { /* URL inválida */ }
    return null;
  }

  const isPdf = (url) => /\.pdf(\?.*)?$/i.test(url || '');
  const isAudioFile = (url) => /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(url || '');
  const isVideoFile = (url) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url || '');

  function mediaBlock(r) {
    const url = r.external_url;
    if (r.type === 'video' && url) {
      const embed = toEmbedUrl(url);
      if (embed) return `<div class="ax-media"><iframe src="${escapeHtml(embed)}" title="${escapeHtml(r.title)}" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
      if (isVideoFile(url)) return `<div class="ax-media"><video controls src="${escapeHtml(url)}"></video></div>`;
    }
    if (r.type === 'podcast' && url && isAudioFile(url)) {
      return `<div class="ax-audio"><span class="ox-ic">${ICONS.mic}</span><audio controls src="${escapeHtml(url)}"></audio></div>`;
    }
    return '';
  }

  function sourceBlock(r, meta) {
    const url = r.external_url;
    if (!url) return '';
    const src = sourceName(url);
    const local = isLocalFile(url);
    const verbs = { video: 'Assistir no YouTube', podcast: 'Ouvir o episódio', livro: 'Abrir o livro', pdf: 'Abrir o PDF', cartilha: 'Abrir a cartilha', artigo: 'Ler o texto completo', link: 'Acessar' };
    const label = verbs[r.type] || 'Abrir material';
    const title = r.type === 'video' ? 'Prefere assistir no site original?' : 'Material na fonte original';
    return `
      <div class="ax-source" style="--ax-color:${meta.color}">
        <div class="ax-source-info">
          <span class="ax-source-ic">${meta.icon()}</span>
          <div><strong>${title}</strong><small>${local ? 'Arquivo guardado no projeto' : `Abre em nova aba · ${escapeHtml(src)}`}</small></div>
        </div>
        <div class="ax-source-actions">
          ${isPdf(url) && !local ? `<button type="button" class="vx-btn" id="btn-preview">${ICONS.eye} Pré-visualizar aqui</button>` : ''}
          <a class="vx-btn vx-btn-primary" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" ${local ? 'download' : ''}>${label} ${ICONS.externalLink}</a>
        </div>
      </div>
      ${isPdf(url) ? `<p class="ax-preview-hint" id="preview-hint">Se o documento não aparecer aqui, o site de origem não permite exibição incorporada. Use o botão “${label}”.</p><iframe class="ax-preview" id="pdf-preview" title="Pré-visualização do PDF" loading="lazy"></iframe>` : ''}`;
  }

  try {
    const [resData, favData, listData] = await Promise.all([api.get(`/resources/${id}`), api.get('/favorites'), api.get('/resources?limit=500')]);
    const r = resData.resource;
    const meta = TYPE_META[r.type] || TYPE_META.artigo;
    if (typeof ConectExperience !== 'undefined') ConectExperience.markResourceJourney(r);
    let favorited = favData.favorites.some((f) => f.id === Number(id));
    document.title = `${r.title} — Conect TEA`;

    const related = listData.resources.filter(x => x.category_slug === r.category_slug && x.id !== r.id)
      .sort((a, b) => (a.type === r.type ? 1 : 0) - (b.type === r.type ? 1 : 0)).slice(0, 3);
    const hasText = (r.content || '').trim().length > 0;
    const paragraphs = (r.content || '').split(/\n{2,}/).map(p => `<p>${escapeHtml(p.trim())}</p>`).join('');

    content.innerHTML = `
      <article class="ax">
        <button type="button" class="vx-btn ax-back" id="btn-back">${ICONS.arrowLeft} Voltar</button>
        <header class="ax-head">
          <div class="ax-chips" style="--rc-type:${meta.color};--rc-theme:${r.category_color}">
            <span class="rc-chip rc-chip-theme">${escapeHtml(r.category_name || '')}</span>
            <span class="rc-chip rc-chip-type">${meta.icon()} ${meta.label}</span>
          </div>
          <h1>${escapeHtml(r.title)}</h1>
          <p class="ax-lead">${escapeHtml(r.summary || '')}</p>
          <div class="ax-meta">
            <span>${ICONS.clock} ${r.read_minutes} ${meta.unit}</span>
            ${r.external_url ? `<span>${ICONS.externalLink} ${escapeHtml(sourceName(r.external_url))}</span>` : `<span>${ICONS.bookOpen} Conteúdo do Conect TEA</span>`}
            <span>${ICONS.eye} ${r.views} ${Number(r.views) === 1 ? 'visualização' : 'visualizações'}</span>
          </div>
        </header>

        ${mediaBlock(r)}
        ${sourceBlock(r, meta)}

        <div class="ax-actions"><button type="button" class="vx-btn" id="btn-fav"></button><a class="vx-btn" href="chat.html?novo=1&pergunta=${encodeURIComponent('Pode me explicar melhor: ' + r.title)}">✦ Tirar dúvidas com a IA</a></div>

        ${hasText ? `<section class="ax-body-wrap"><div class="ax-body-title">${r.type === 'artigo' && !r.external_url ? 'Leitura' : 'Sobre este material'}</div><div class="ax-body">${paragraphs}</div></section>` : ''}

        <p class="ax-disclaimer">Conteúdo educativo. Não substitui avaliação, diagnóstico ou acompanhamento profissional. ${r.external_url ? 'O conteúdo externo é de responsabilidade da fonte indicada e pode ter sido atualizado depois da seleção.' : ''}</p>

        ${related.length ? `<section class="ax-related"><h3 role="heading" aria-level="2">Mais sobre ${escapeHtml(r.category_name)}</h3><div class="rc-grid" id="related-grid">${related.map(x => resourceCardHtml(x, { favorited: false, showFavoriteBtn: false })).join('')}</div></section>` : ''}
      </article>`;

    document.getElementById('btn-back').onclick = () => (history.length > 1 ? history.back() : (location.href = 'biblioteca.html'));

    const prev = document.getElementById('btn-preview');
    if (prev) prev.onclick = () => {
      const frame = document.getElementById('pdf-preview'); const hint = document.getElementById('preview-hint');
      const open = frame.style.display === 'block';
      if (!open) frame.src = r.external_url;
      frame.style.display = open ? 'none' : 'block'; hint.style.display = open ? 'none' : 'block';
      prev.innerHTML = `${ICONS.eye} ${open ? 'Pré-visualizar aqui' : 'Ocultar pré-visualização'}`;
    };

    function renderFavBtn() {
      document.getElementById('btn-fav').innerHTML = (favorited ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart) + (favorited ? ' Nos favoritos' : ' Favoritar');
    }
    renderFavBtn();
    document.getElementById('btn-fav').onclick = async () => { const d = await api.post(`/resources/${id}/favorite`); favorited = d.favorited; renderFavBtn(); };
  } catch (err) {
    content.innerHTML = `<div class="ax"><button type="button" class="vx-btn ax-back" id="btn-back-missing">${ICONS.arrowLeft} Voltar</button><h1 class="ax-missing-title" style="font-size:22px;margin:16px 0 8px">Material não encontrado</h1><p>O endereço pode estar incompleto ou o material saiu da Biblioteca. <a href="biblioteca.html">Ver a Biblioteca</a>.</p></div>`;
    document.getElementById('btn-back-missing').addEventListener('click', () => history.back());
  }
})();
