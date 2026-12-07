// ============================================================
// Card de recurso — reutilizado em Explorar, Biblioteca, Favoritos,
// Histórico e Meu plano.
// Cada formato tem ícone, cor e ação próprios. Materiais que ficam
// em outro site (livro, PDF, cartilha, podcast) abrem direto na
// fonte original, em nova aba; vídeos e artigos abrem a página do
// Conect TEA (com player/resumo e botão para a fonte).
// ============================================================
const TYPE_META = {
  artigo:   { icon: () => ICONS.fileText,   label: 'Artigo',   cta: 'Ler mais',     unit: 'min de leitura', color: '#5A93E0', direct: false },
  video:    { icon: () => ICONS.play,       label: 'Vídeo',    cta: 'Assistir',     unit: 'min de vídeo',   color: '#F0806B', direct: false },
  livro:    { icon: () => ICONS.bookMarked, label: 'Livro',    cta: 'Abrir livro',  unit: 'min de leitura', color: '#8B6FD6', direct: true },
  podcast:  { icon: () => ICONS.mic,        label: 'Podcast',  cta: 'Ouvir',        unit: 'min de áudio',   color: '#54B27A', direct: true },
  pdf:      { icon: () => ICONS.fileText,   label: 'PDF',      cta: 'Abrir PDF',    unit: 'min de leitura', color: '#F2B84B', direct: true },
  cartilha: { icon: () => ICONS.bookOpen,   label: 'Cartilha', cta: 'Ler cartilha', unit: 'min de leitura', color: '#3BB3C4', direct: true },
  link:     { icon: () => ICONS.link2,      label: 'Link',     cta: 'Acessar',      unit: 'min',            color: '#8891A0', direct: true },
};

// Nome amigável da fonte, a partir do endereço do link.
const SOURCE_NAMES = [
  ['bvsms.saude.gov.br', 'Ministério da Saúde'], ['gov.br/saude', 'Ministério da Saúde'], ['linhasdecuidado.saude.gov.br', 'Ministério da Saúde'],
  ['gov.br/mdh', 'Min. Direitos Humanos'], ['gov.br/portos', 'Min. Portos e Aeroportos'], ['planalto.gov.br', 'Planalto'],
  ['faders.rs.gov.br', 'FADERS/RS'], ['justica.rs.gov.br', 'Governo do RS'], ['educapes.capes.gov.br', 'eduCAPES'],
  ['introvertendo.com.br', 'Introvertendo'], ['ama.org.br', 'AMA'], ['paho.org', 'OPAS/OMS'],
  ['youtube.com', 'YouTube'], ['youtu.be', 'YouTube'], ['canalautismo.com.br', 'Canal Autismo'],
  ['inspiradospeloautismo.com.br', 'Inspirados pelo Autismo'], ['institutoneurosaber.com.br', 'Instituto Neurosaber'],
  ['iainclusiva.com.br', 'IA Inclusiva'], ['ludopia.com.br', 'Ludopia'], ['podcasts.apple.com', 'Apple Podcasts'],
];

function isLocalFile(url) { return !!url && !/^https?:\/\//i.test(url) && !/^\/\//.test(url); }

function sourceName(url) {
  if (!url) return '';
  if (isLocalFile(url)) return 'Arquivo do projeto';
  try {
    const u = new URL(url);
    const full = u.hostname.replace(/^www\.?/, '') + u.pathname;
    const hit = SOURCE_NAMES.find(([k]) => full.includes(k));
    return hit ? hit[1] : u.hostname.replace(/^www\./, '');
  } catch (_) { return ''; }
}

function isRecent(r) {
  if (r && r.is_new) return true;
  const createdAt = r && r.created_at;
  if (!createdAt) return false;
  return (Date.now() - new Date(createdAt).getTime()) / 86400000 <= 3;
}

function resourceHref(r) {
  const meta = TYPE_META[r.type] || TYPE_META.artigo;
  if (meta.direct && r.external_url) return { href: r.external_url, external: true };
  return { href: `artigo.html?id=${r.id}`, external: false };
}

// Imagem do material no cartão compacto: capa guardada no site (migração 015), capa cadastrada pela equipe (https)
// ou miniatura oficial do YouTube. Sem imagem confiável, fica o ícone do formato (que também é o "plano B" se ela falhar).
function resourceThumb(r) {
  const capa = String((r && r.cover_url) || '');
  if (/^assets\/capas\/[0-9a-f]{14}-[dqf]\.webp$/.test(capa) || /^https:\/\/[^\s"'<>]+$/i.test(capa)) return capa;
  const yt = String((r && r.external_url) || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return yt ? `https://i.ytimg.com/vi/${yt[1]}/mqdefault.jpg` : '';
}
// imagem que não carregou (ou vídeo removido do YouTube, que devolve um quadro cinza de 120 px): volta o ícone
if (typeof document !== 'undefined') {
  const semThumb = (img) => { const box = img.closest('.rc-icon'); img.remove(); if (box) box.classList.remove('has-thumb'); };
  document.addEventListener('error', (e) => { if (e.target && e.target.classList && e.target.classList.contains('rc-thumb')) semThumb(e.target); }, true);
  document.addEventListener('load', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('rc-thumb') && /ytimg/.test(t.src) && t.naturalWidth <= 120) semThumb(t); }, true);
}

function resourceCardHtml(r, { favorited, showFavoriteBtn, showEditBtn } = {}) {
  const meta = TYPE_META[r.type] || TYPE_META.artigo;
  const themeColor = r.category_color || '#5A93E0';
  const cta = resourceHref(r);
  const src = sourceName(r.external_url);
  const heart = favorited ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
  const thumb = resourceThumb(r);

  return `
    <article class="rc" data-resource-id="${r.id}" data-type="${r.type}" style="--rc-type:${meta.color};--rc-theme:${themeColor}">
      <div class="rc-top">
        <div class="rc-chips">
          <span class="rc-chip rc-chip-theme">${escapeHtml(r.category_name || 'Geral')}</span>
          <span class="rc-chip rc-chip-type">${meta.icon()} ${meta.label}</span>
        </div>
        <div class="rc-actions">
          ${showEditBtn ? `<button type="button" class="rc-edit" data-edit="${r.id}">Editar</button>` : ''}
          ${showFavoriteBtn ? `<button type="button" class="rc-fav" data-fav-toggle="${r.id}" aria-label="Favoritar" title="Favoritar">${heart}</button>` : ''}
        </div>
      </div>
      <a class="rc-body" href="artigo.html?id=${r.id}">
        <span class="rc-icon${thumb ? ' has-thumb' : ''}">${meta.icon()}${thumb ? `<img class="rc-thumb${/-[dq]\.webp$/.test(thumb) ? ' rc-thumb--doc' : ''}" src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" width="56" height="56">` : ''}${isRecent(r) ? '<em class="rc-new">novo</em>' : ''}</span>
        <h4 role="heading" aria-level="3">${escapeHtml(r.title)}</h4>
        <p>${escapeHtml(r.summary || '')}</p>
      </a>
      <div class="rc-foot">
        <span class="rc-meta">${ICONS.clock}<span>${r.read_minutes} ${meta.unit}${src ? ` · ${escapeHtml(src)}` : ''}</span></span>
        <a class="rc-cta" href="${escapeHtml(cta.href)}" ${cta.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${meta.cta}${cta.external ? ICONS.externalLink : ''}</a>
      </div>
    </article>`;
}

// Liga os botões de favoritar dentro de um contêiner já renderizado.
function wireFavoriteButtons(containerEl, onToggled) {
  containerEl.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-fav-toggle');
      const data = await api.post(`/resources/${id}/favorite`);
      btn.innerHTML = data.favorited ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
      if (onToggled) onToggled(id, data.favorited);
    });
  });
}

// Skeleton de carregamento enquanto a lista chega.
function resourceCardSkeletonHtml(count = 3) {
  return Array.from({ length: count }).map(() => `
    <div class="rc rc-skeleton" aria-hidden="true">
      <div class="skeleton-line" style="width:120px;height:22px;border-radius:999px"></div>
      <div class="skeleton-line" style="width:48px;height:48px;border-radius:14px"></div>
      <div class="skeleton-line" style="width:80%;height:16px"></div>
      <div class="skeleton-line" style="width:100%;height:12px"></div>
      <div class="skeleton-line" style="width:60%;height:12px"></div>
    </div>`).join('');
}
