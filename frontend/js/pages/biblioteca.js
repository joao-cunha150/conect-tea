// ============================================================
// Biblioteca (Etapa 4) — filtros em coluna lateral (folha no celular), pesquisa por
// relevância, cartões próprios da Biblioteca e paginação "Ver mais" (24 por vez).
// Os dados vêm de /resources (o catálogo de 107 materiais); nada é inventado aqui.
// Os cartões compartilhados (resource-card.js) NÃO são alterados: só reaproveitamos
// TYPE_META, isRecent, sourceName e resourceHref.
// ============================================================
(async function () {
  const user = await requireAuth();
  if (!user) return;
  renderTopNav(user, 'biblioteca');

  const canManage = user.role === 'admin' || user.role === 'professional';
  // Editar: o admin edita tudo; o profissional só os materiais que ele mesmo cadastrou (a API confere o mesmo).
  const canEdit = (r) => !!r && (user.role === 'admin' || (user.role === 'professional' && r.author_id != null && Number(r.author_id) === Number(user.id)));
  const $ = (id) => document.getElementById(id);
  const PAGE = 24;
  const esc = escapeHtml;

  const openBtn = $('bb-open-filters');

  // ---------- ícones fixos ----------
  $('search-icon').innerHTML = ICONS.search;
  $('search-clear').innerHTML = ICONS.x;
  $('bb-close-filters').innerHTML = ICONS.x;
  $('bb-ai-ic').innerHTML = ICONS.sparkles;
  $('bb-open-filters').innerHTML = `${ICONS.filter}<span>Filtros</span><b id="bb-open-n" hidden>0</b>`;

  const newBtn = $('btn-new-resource');
  if (canManage) {
    newBtn.style.display = 'inline-flex';
    newBtn.innerHTML = ICONS.plus + ' Novo recurso';
    newBtn.onclick = () => openResourceFormModal(null, { onSaved: reload, isAdmin: user.role === 'admin' });
  }

  // ---------- dados de apoio ----------
  const TYPES = [
    { value: '', label: 'Todos' }, { value: 'artigo', label: 'Artigos' }, { value: 'video', label: 'Vídeos' },
    { value: 'livro', label: 'Livros' }, { value: 'podcast', label: 'Podcasts' }, { value: 'cartilha', label: 'Cartilhas' }, { value: 'pdf', label: 'PDFs' },
  ];
  const DURATIONS = [
    { value: '', label: 'Qualquer' }, { value: 'short', label: 'Até 5 min' }, { value: 'medium', label: '6 a 10 min' }, { value: 'long', label: 'Mais de 10' },
  ];
  const AUDIENCES = window.CATALOG_AUDIENCES || { autista: 'Pessoas autistas', familia: 'Pais, mães e familiares', professor: 'Professores e educação', saude: 'Psicólogos e saúde' };
  const AGES = { infancia: 'Infância', adolescencia: 'Adolescência', adulto: 'Vida adulta' };
  const STAGES = { infantil: 'Educação infantil', fundamental: 'Ensino fundamental', medio: 'Ensino médio', superior: 'Ensino superior' };
  // metadados (público, idade, etapa, instituição, idioma, gratuidade): chave = link normalizado, ou "T:" + título nos materiais sem link
  const META = window.CATALOG_META || {};
  const nUrl = (u) => { u = String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, ''); if (/^(youtube\.com\/watch|youtu\.be\/)/.test(u)) { const m = u.match(/[?&]v=([\w-]{6,})/) || u.match(/youtu\.be\/([\w-]{6,})/); return 'yt:' + (m ? m[1] : u); } return u.replace(/[?#].*$/, '').replace(/\/+$/, ''); };
  const nTit = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const metaCache = new Map();
  // Metadados vêm do BANCO quando ele já tem as colunas meta_* (migração 010) — inclusive de materiais novos cadastrados
  // no admin. Sem a migração (ou no modo demonstração), vêm de frontend/js/catalog-meta.js, como antes.
  const metaDoBanco = (r) => {
    if (!r.meta_audiences && !r.meta_age && !r.meta_stage && !r.meta_institution && !r.meta_language && !r.meta_free) return null;
    return { aud: String(r.meta_audiences || '').split(',').filter(Boolean), age: r.meta_age || 'todas', stage: r.meta_stage || 'todas',
      inst: r.meta_institution || '', lang: r.meta_language || 'pt', free: !!Number(r.meta_free) };
  };
  const metaOf = (r) => {
    if (!metaCache.has(r.id)) {
      const doBanco = Object.prototype.hasOwnProperty.call(r, 'meta_audiences');
      metaCache.set(r.id, doBanco ? metaDoBanco(r) : (META[r.external_url ? nUrl(r.external_url) : 'T:' + nTit(r.title)] || null));
    }
    return metaCache.get(r.id);
  };
  // Origem (por quem publica o link) e idioma: calculados dos dados do próprio material, sem classificação inventada.
  const ORIGINS = { publico: 'Órgãos públicos e de saúde', universidade: 'Universidades e pesquisa', organizacao: 'Organizações e institutos', midia: 'Vídeos, podcasts e mídia', conect: 'Conteúdo do Conect TEA' };
  const LANGS = { 'português': 'Português', 'inglês': 'Inglês', espanhol: 'Espanhol' };
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\d*\./, ''); } catch (_) { return ''; } };
  function originOf(r) {
    const h = hostOf(r.external_url); if (!h) return 'conect';
    if (/(^|\.)(youtube\.com|youtu\.be|podcasts\.apple\.com|introvertendo\.com\.br|spotify\.com)$/.test(h)) return 'midia';
    if (/(usp\.br|unesp\.br|ufrgs\.br|ufscar\.br|ufmg\.br|uepg\.br|uffs\.edu\.br|unicamp\.br|\.edu(\.br)?$|educapes\.capes\.gov\.br|scielo\.br|vumc\.org)/.test(h)) return 'universidade';
    if (/(gov\.br|\.jus\.br|\.mp\.br|\.leg\.br|fiocruz\.br|who\.int|paho\.org|cdc\.gov|nih\.gov|nhs\.uk)/.test(h)) return 'publico';
    return 'organizacao';
  }
  function langOf(r) {
    const mm = metaOf(r); if (mm && mm.lang) return { pt: 'português', en: 'inglês', es: 'espanhol' }[mm.lang] || 'português';
    const m = /Idioma:\s*(inglês|espanhol|português)/i.exec(r.content || '');
    if (m) return m[1].toLowerCase();
    return /\(em inglês\)/i.test(r.title || '') ? 'inglês' : 'português';
  }
  const SORTS = { recent: 'Mais recentes', popular: 'Mais acessados', shortest: 'Mais rápidos', az: 'A–Z', relevance: 'Relevância' };
  const themeBySlug = Object.fromEntries(CATALOG_THEMES.map((t) => [t.slug, t]));
  const HEX6 = /^#[0-9a-fA-F]{6}$/;
  const themeColor = (r) => (HEX6.test(r.category_color || '') ? r.category_color : (themeBySlug[r.category_slug] && themeBySlug[r.category_slug].color) || '#5A93E0');

  // ---------- estado (vem da URL; valores inválidos são descartados com aviso) ----------
  const params = new URL(location.href).searchParams;
  const notices = [];
  let categoria = params.get('categoria') || 'todos';
  if (categoria !== 'todos' && !themeBySlug[categoria]) { notices.push(`O tema “${categoria}” não existe. Mostrando todos os temas.`); categoria = 'todos'; }
  let tipo = params.get('tipo') || '';
  if (tipo && !TYPES.some((t) => t.value === tipo)) { notices.push(`O formato “${tipo}” não existe. Mostrando todos os formatos.`); tipo = ''; }
  let search = (params.get('busca') || '').slice(0, 120);
  let audience = AUDIENCES[params.get('publico')] ? params.get('publico') : '';
  let age = AGES[params.get('idade')] ? params.get('idade') : '';
  let stage = STAGES[params.get('etapa')] ? params.get('etapa') : '';
  let freeOnly = params.get('gratis') === '1';
  // Formato detalhado (documentário, palestra, e-book…): js/biblioteca-formatos.js — o do administrador ou deduzido do título/link.
  const FORMATS = window.ConectFormatos ? ConectFormatos.FORMATOS : {};
  const fmtOf = (r) => (window.ConectFormatos ? ConectFormatos.formato(r) : '');
  let format = FORMATS[params.get('formato')] ? params.get('formato') : '';
  let origin = ORIGINS[params.get('origem')] ? params.get('origem') : '';
  let lang = LANGS[params.get('idioma')] ? params.get('idioma') : '';
  let duration = DURATIONS.some((d) => d.value && d.value === params.get('duracao')) ? params.get('duracao') : '';
  let sortUser = SORTS[params.get('ordem')] && params.get('ordem') !== 'relevance' ? params.get('ordem') : (params.get('ordem') === 'relevancia' ? 'relevance' : null);
  let shown = PAGE;

  let everything = [];
  let favIds = new Set();
  let index = new Map();      // id -> campos normalizados (para pesquisar e filtrar sem refazer o trabalho)
  let current = [];           // lista filtrada e ordenada
  let rendered = 0;           // quantos cartões já estão na tela
  let scoreMap = null;        // id -> { score, onlyContent } quando há pesquisa

  // ---------- texto: normalização, pesquisa e destaque ----------
  const stripChar = (ch) => ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const words = (s) => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const tokensOf = (s) => [...new Set(words(s).split(' ').filter((t) => t.length >= 2))];
  const hasWordStart = (hay, tok) => (' ' + hay).includes(' ' + tok);

  // Palavras relacionadas (tudo sem acento): quem busca "barulho" também encontra "som", "ruído" e "sensorial". Valem como correspondência, com peso menor.
  const SYN = {
    barulho: ['som', 'sons', 'ruido', 'auditiva', 'sensorial', 'sobrecarga'], som: ['barulho', 'auditiva', 'sensorial'], luz: ['visual', 'sensorial'],
    crise: ['meltdown', 'shutdown', 'sobrecarga', 'birra', 'regulacao'], birra: ['crise', 'meltdown'], sobrecarga: ['meltdown', 'shutdown', 'crise', 'sensorial'],
    escola: ['educacao', 'escolar', 'professor', 'aluno', 'inclusao'], professor: ['educador', 'docente', 'escola'], faculdade: ['universidade', 'ensino superior', 'universitario'], universidade: ['faculdade', 'ensino superior'],
    trabalho: ['emprego', 'mercado', 'carreira', 'profissional'], emprego: ['trabalho', 'mercado', 'carreira'],
    amigo: ['amizade', 'amizades', 'relacionamento', 'social'], amigos: ['amizade', 'relacionamento', 'social'], namoro: ['relacionamento', 'afetivo'],
    fala: ['comunicacao', 'linguagem', 'oralidade'], falar: ['comunicacao', 'linguagem'], comunicar: ['comunicacao', 'caa'], caa: ['comunicacao alternativa', 'aumentativa'], pecs: ['comunicacao alternativa', 'figuras'],
    comida: ['seletividade alimentar', 'alimentar', 'alimentacao'], comer: ['seletividade alimentar', 'alimentar'], sono: ['dormir', 'insonia'], dormir: ['sono'],
    familia: ['pais', 'maes', 'familiares', 'cuidadores'], pais: ['familia', 'familiares', 'cuidadores'], mae: ['familia', 'maes'], filho: ['crianca', 'familia'], crianca: ['infantil', 'infancia'], adolescente: ['adolescencia', 'jovem'],
    direito: ['lei', 'direitos', 'legislacao', 'ciptea'], lei: ['direitos', 'legislacao', 'decreto'], diagnostico: ['avaliacao', 'sinais', 'rastreamento'], sinais: ['diagnostico', 'sintomas', 'avaliacao'],
    app: ['aplicativo', 'tecnologia'], aplicativo: ['tecnologia', 'app'], tablet: ['tecnologia', 'aplicativo'], celular: ['tecnologia', 'aplicativo'],
    mito: ['mitos', 'verdade', 'evidencia', 'desinformacao'], mitos: ['mito', 'verdade', 'evidencia', 'desinformacao'], vacina: ['vacinas', 'mitos'], ciencia: ['evidencia', 'pesquisa', 'estudo'],
    stim: ['estereotipia', 'estereotipias', 'repetitivo'], stims: ['estereotipias', 'repetitivos'], hiperfoco: ['interesses', 'interesse'], rotina: ['organizacao', 'previsibilidade', 'agenda'],
    sensibilidade: ['sensorial', 'hipersensibilidade'], masking: ['mascaramento', 'camuflagem'], neurodiversidade: ['neurodivergente', 'neurodivergentes'], neurodivergente: ['neurodiversidade'],
  };
  const stem = (t) => (t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t);
  const variantsOf = (tok) => { const base = [tok]; const st = stem(tok); if (st !== tok) base.push(st); const rel = [...(SYN[tok] || []), ...(SYN[st] || [])]; return { exact: base, related: [...new Set(rel.flatMap((x) => x.split(' ')))].filter((x) => x.length > 2) }; };

  function buildIndex() {
    index = new Map(everything.map((r) => [r.id, {
      t: words(r.title), s: words(r.summary), c: words(r.category_name), x: words(`${r.content || ''} ${(metaOf(r) || {}).inst || ''} ${((metaOf(r) || {}).aud || []).map((a) => AUDIENCES[a] || '').join(' ')} ${AGES[(metaOf(r) || {}).age] || ''} ${STAGES[(metaOf(r) || {}).stage] || ''}`),
      all: norm(`${r.title} ${r.summary || ''} ${r.content || ''} ${r.category_name || ''} ${(metaOf(r) || {}).inst || ''}`),
    }]));
  }

  // Todas as palavras precisam aparecer (título, resumo, tema ou texto). Título pesa mais que resumo, e resumo mais que o texto.
  function scoreOf(r, tokens) {
    const f = index.get(r.id); if (!f) return null;
    let score = 0, head = false;
    for (const tok of tokens) {
      const { exact, related } = variantsOf(tok);
      const has = (hay) => exact.some((v) => hay.includes(v));
      const inT = has(f.t), inS = has(f.s), inC = has(f.c), inX = has(f.x);
      // palavra relacionada (sinônimo): conta, mas vale bem menos que a palavra digitada
      const relHit = !inT && !inS && !inC && !inX && related.some((v) => f.t.includes(v) || f.s.includes(v) || f.c.includes(v) || f.x.includes(v));
      if (!inT && !inS && !inC && !inX && !relHit) return null;
      if (relHit) { score += 2; head = related.some((v) => f.t.includes(v) || f.s.includes(v)); continue; }
      if (inT) { score += exact.some((v) => hasWordStart(f.t, v)) ? 12 : 8; head = true; }
      if (inS) { score += 4; head = true; }
      if (inC) { score += 3; head = true; }
      if (inX) score += 1;
    }
    if (tokens.length > 1 && f.t.includes(tokens.join(' '))) score += 10;
    return { score, onlyContent: !head };
  }

  // Destaca os trechos achados sem depender de acentos (mapeia posições do texto normalizado para o original).
  function highlight(text, tokens) {
    const raw = String(text || '');
    if (!tokens.length) return esc(raw);
    let n = '', map = [];
    for (let i = 0; i < raw.length; i++) { const c = stripChar(raw[i]); for (let k = 0; k < c.length; k++) { n += c[k]; map.push(i); } }
    const ranges = [];
    for (const tok of tokens) {
      let from = 0, at;
      while ((at = n.indexOf(tok, from)) !== -1) { ranges.push([map[at], map[at + tok.length - 1] + 1]); from = at + tok.length; }
    }
    if (!ranges.length) return esc(raw);
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [ranges[0].slice()];
    for (const r of ranges.slice(1)) { const last = merged[merged.length - 1]; if (r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else merged.push(r.slice()); }
    let out = '', pos = 0;
    for (const [a, b] of merged) { out += esc(raw.slice(pos, a)) + '<mark>' + esc(raw.slice(a, b)) + '</mark>'; pos = b; }
    return out + esc(raw.slice(pos));
  }

  // "Indicado para": sugestão automática por palavras do texto (mesmas regras de antes; não é classificação oficial).
  const audienceRules = {
    autista: (r) => ['vida-adulta', 'bem-estar'].includes(r.category_slug),
    pessoa: (r) => ['vida-adulta', 'bem-estar'].includes(r.category_slug) || /pessoas? autistas?|autistas|autonomia/.test(index.get(r.id).all),
    familia: (r) => r.category_slug === 'familia' || /familia|cuidador|pais |maes/.test(index.get(r.id).all),
    escola: (r) => r.category_slug === 'educacao' || /escola|professor|estudante|educador|sala de aula/.test(index.get(r.id).all),
    profissional: (r) => ['pdf', 'livro'].includes(r.type) || /profission|equipe|terapia|servico|diretriz|saude/.test(index.get(r.id).all),
  };
  const durMatch = (r, v) => {
    const m = Number(r.read_minutes || 0);
    return !v || (v === 'short' && m <= 5) || (v === 'medium' && m >= 6 && m <= 10) || (v === 'long' && m > 10);
  };
  const baseFilter = (r, skip = '') => {
    if (skip !== 'cat' && categoria !== 'todos' && r.category_slug !== categoria) return false;
    if (skip !== 'type' && tipo && r.type !== tipo) return false;
    if (skip !== 'dur' && !durMatch(r, duration)) return false;
    if (scoreMap && !scoreMap.has(r.id)) return false;
    if (skip !== 'aud' && audience) { const m = metaOf(r); if (!(m ? m.aud.includes(audience) : (audienceRules[audience] && audienceRules[audience](r)))) return false; }
    if (skip !== 'age' && age) { const m = metaOf(r); if (m && m.age !== 'todas' && m.age !== age) return false; }
    if (skip !== 'stage' && stage) { const m = metaOf(r); if (!m || m.stage !== stage) return false; }
    if (freeOnly) { const m = metaOf(r); if (!m || !m.free) return false; }
    if (skip !== 'format' && format && fmtOf(r) !== format) return false;
    if (skip !== 'origin' && origin && originOf(r) !== origin) return false;
    if (skip !== 'lang' && lang && langOf(r) !== lang) return false;
    return true;
  };

  const effSort = () => sortUser || (scoreMap ? 'relevance' : 'recent');

  function compute() {
    const tokens = tokensOf(search);
    scoreMap = null;
    if (sortUser === 'relevance' && !tokens.length) sortUser = null;   // "Relevância" só existe com busca
    if (tokens.length) {
      scoreMap = new Map();
      for (const r of everything) { const s = scoreOf(r, tokens); if (s) scoreMap.set(r.id, s); }
    }
    const sort = effSort();
    const list = everything.filter((r) => baseFilter(r));
    const byRecent = (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0);
    list.sort((a, b) => sort === 'az' ? a.title.localeCompare(b.title, 'pt-BR')
      : sort === 'popular' ? (Number(b.views || 0) - Number(a.views || 0)) || byRecent(a, b)
      : sort === 'shortest' ? (Number(a.read_minutes || 0) - Number(b.read_minutes || 0)) || byRecent(a, b)
      : sort === 'relevance' && scoreMap ? (scoreMap.get(b.id).score - scoreMap.get(a.id).score) || byRecent(a, b)
      : byRecent(a, b));
    current = list;
    return tokens;
  }

  // ---------- imagem do cartão ----------
  // Ordem: 1) capa oficial cadastrada pelo administrador (resources.cover_url, só https);
  //        2) miniatura oficial do vídeo do YouTube (i.ytimg.com, derivada do link);
  //        3) ilustração do ASSUNTO: ícone do tema do material na cor do tema, com o ícone do formato.
  // Nenhuma capa é inventada: sem imagem oficial, o cartão mostra a ilustração (e não uma foto qualquer).
  // A ilustração fica SEMPRE por baixo: se a imagem não carregar (sem internet, vídeo removido), ela aparece no lugar.
  const ICONE_TEMA = { entendendo: 'puzzlePiece', comunicacao: 'messageCircle', sensorial: 'volume', rotina: 'calendarClock', direitos: 'shield',
    educacao: 'pencil', 'vida-adulta': 'compass', 'bem-estar': 'heart', familia: 'home', diagnostico: 'listChecks', vozes: 'mic',
    trabalho: 'trendingUp', tecnologia: 'smartphone', mitos: 'helpCircle', relacoes: 'users' };
  const iconeTema = (r) => ICONS[ICONE_TEMA[r.category_slug]] || ICONS.bookOpen;
  // https de fora, ou arquivo guardado no próprio projeto (assets/…), que funciona também sem internet
  const capaOficial = (r) => (/^(https:\/\/[^\s"'<>]+|assets\/[\w./-]+\.(jpe?g|png|webp|avif))$/i.test(r.cover_url || '') && !String(r.cover_url).includes('..') ? r.cover_url : '');
  // As capas guardadas no site (migração 015) trazem o FORMATO no nome: -d documento (capa/1ª página), -q arte quadrada
  // (podcast), -f foto. Assim o cartão já sabe como enquadrar a imagem antes de ela carregar (sem "pulo" na tela).
  const FORMA_CAPA = { d: 'bb-thumb--doc', q: 'bb-thumb--arte', f: 'bb-thumb--foto' };
  const classeCapa = (url) => { const m = /-([dqf])\.webp$/.exec(url || ''); return m ? FORMA_CAPA[m[1]] : ''; };
  // proporção reservada antes de a imagem chegar (documento em pé, arte quadrada, foto/vídeo deitado)
  const dimCapa = (url) => ({ 'bb-thumb--doc': 'width="400" height="566"', 'bb-thumb--arte': 'width="400" height="400"' }[classeCapa(url)] || 'width="480" height="360"');
  function capaHtml(r, meta, src) {
    return `<div class="bb-capa" data-padrao="${esc(r.type)}" aria-hidden="true">
      <span class="bb-capa-ilu"><span class="bb-capa-tema-ic">${iconeTema(r)}</span><span class="bb-capa-ic">${meta.icon()}</span></span>
      <span class="bb-capa-tema">${esc(r.category_name || 'Biblioteca')}</span>
      ${src ? `<span class="bb-capa-src">${esc(src)}</span>` : ''}
    </div>`;
  }

  // ---------- cartão da Biblioteca ----------
  function sourceLine(r, src) {
    const m = metaOf(r), bits = [];
    if (m && m.inst) bits.push(esc(m.inst)); else if (src) bits.push('Fonte: ' + esc(src));
    if (m && m.lang && m.lang !== 'pt') bits.push(esc(LANGS[langOf(r)] || ''));
    if (m && m.free) bits.push('Gratuito');
    const t = bits.filter(Boolean).join(' · ');
    return t ? '<p class="bb-src">' + ICONS.link2 + '<span>' + t + '</span></p>' : '';
  }
  function cardHtml(r, tokens) {
    const meta = TYPE_META[r.type] || TYPE_META.artigo;
    const color = themeColor(r);
    const fav = favIds.has(r.id);
    const cta = resourceHref(r);
    const src = sourceName(r.external_url);
    const sc = scoreMap && scoreMap.get(r.id);
    const titleRaw = esc(r.title);
    const heart = fav ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
    const ctaHtml = cta.external
      ? `<a class="bb-cta bb-cta-ext" href="${esc(cta.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(meta.cta)}: ${titleRaw} (abre a fonte em nova aba)">${meta.cta}${ICONS.externalLink}</a>`
      : `<span class="bb-cta" aria-hidden="true">${meta.cta}${ICONS.arrowRight}</span>`;
    const capa = capaOficial(r), thumb = capa || (window.ConectFormatos ? ConectFormatos.miniatura(r) : '');
    const fmt = fmtOf(r), fmtLabel = fmt && FORMATS[fmt] && !['artigo', 'video', 'podcast', 'cartilha'].includes(fmt) ? FORMATS[fmt] : meta.label;
    return `
    <article class="bb-card" data-resource-id="${r.id}" data-type="${esc(r.type)}" data-format="${esc(fmt)}" style="--c:${color};--tc:${meta.color}">
      <div class="bb-cover${thumb ? ' has-thumb' : ''}${/bb-thumb--(doc|arte)/.test(classeCapa(capa)) ? ' has-doc' : ''}">
        ${capaHtml(r, meta, src)}
        ${thumb ? `<img class="bb-thumb${capa ? ' bb-thumb--capa ' + classeCapa(capa) : ''}" src="${esc(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" ${dimCapa(capa)}>` : ''}
        <div class="bb-cover-top">
          <span class="bb-fmt">${meta.icon()}<span>${esc(fmtLabel)}</span></span>
          ${isRecent(r) ? '<span class="bb-new">Novo</span>' : ''}
        </div>
      </div>
      <div class="bb-acts">
        ${canEdit(r) ? `<button type="button" class="bb-ibtn bb-edit" data-edit="${r.id}" aria-label="Editar: ${titleRaw}">${ICONS.pencil}</button>` : ''}
        <button type="button" class="bb-ibtn bb-fav" data-fav-toggle="${r.id}" aria-pressed="${fav}" aria-label="${fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}: ${titleRaw}">${heart}</button>
      </div>
      <div class="bb-body">
        <p class="bb-theme-tag"><i aria-hidden="true"></i>${esc(r.category_name || 'Geral')}</p>
        <h3 class="bb-title"><a class="bb-main-link" href="artigo.html?id=${r.id}">${highlight(r.title, tokens)}</a></h3>
        <p class="bb-sum">${highlight(r.summary || '', tokens)}</p>
        ${sourceLine(r, src)}
        ${sc && sc.onlyContent ? '<p class="bb-hit">Encontrado no texto do material</p>' : ''}
      </div>
      <div class="bb-foot">
        <span class="bb-meta">${ICONS.clock}<span>${r.read_minutes} ${esc(meta.unit)}</span></span>
        ${ctaHtml}
      </div>
    </article>`;
  }
  const skeletonHtml = (n) => Array.from({ length: n }).map(() => `
    <div class="bb-card bb-skel" aria-hidden="true"><div class="bb-cover"></div><div class="bb-body"><i style="width:40%"></i><i style="width:90%;height:18px"></i><i style="width:100%"></i><i style="width:70%"></i></div></div>`).join('');

  // ---------- filtros: lista lateral, chips ativos, faixa de cores ----------
  function renderFilters() {
    const countCat = (slug) => everything.filter((r) => baseFilter(r, 'cat') && (slug === 'todos' || r.category_slug === slug)).length;
    const themeRows = [{ slug: 'todos', name: 'Todos os temas', color: '' }, ...CATALOG_THEMES.map((t) => ({ slug: t.slug, name: t.name, color: t.color }))];
    const counts = themeRows.map((t) => countCat(t.slug));
    const max = Math.max(1, ...counts.slice(1));
    $('lib-tabs').innerHTML = themeRows.map((t, i) => `
      <button type="button" class="bb-theme${counts[i] === 0 ? ' is-zero' : ''}" data-slug="${t.slug}" aria-pressed="${categoria === t.slug}"${t.color ? ` style="--c:${t.color}"` : ''}>
        <i class="bb-dot" aria-hidden="true"></i><span class="bb-theme-name">${esc(t.name)}</span><span class="bb-n">${counts[i]}</span>
        ${t.color ? `<span class="bb-minibar" aria-hidden="true"><i style="width:${Math.round((counts[i] / max) * 100)}%"></i></span>` : ''}
      </button>`).join('');

    $('lib-type-tabs').innerHTML = TYPES.map((t) => {
      const n = everything.filter((r) => baseFilter(r, 'type') && (!t.value || r.type === t.value)).length;
      const meta = t.value ? TYPE_META[t.value] : null;
      return `<button type="button" class="bb-type${n === 0 ? ' is-zero' : ''}" data-type="${t.value}" aria-pressed="${tipo === t.value}"${meta ? ` style="--tc:${meta.color}"` : ''}>
        <span class="bb-type-ic" aria-hidden="true">${meta ? meta.icon() : ICONS.bookOpen}</span><span>${t.label}</span><span class="bb-n">${n}</span></button>`;
    }).join('');

    $('bb-duration').innerHTML = DURATIONS.map((d) => {
      const n = everything.filter((r) => baseFilter(r, 'dur') && durMatch(r, d.value)).length;
      return `<button type="button" data-dur="${d.value}" aria-pressed="${duration === d.value}">${d.label}<small>${n}</small></button>`;
    }).join('');

    // origem e idioma: opções com a contagem do que sobra com os outros filtros
    const optList = (id, all, map, cur, skip, pick) => { $(id).innerHTML = '<option value="">' + all + '</option>' + Object.entries(map).map(([k, l]) => { const n = everything.filter((r) => baseFilter(r, skip) && pick(r, k)).length; return n || cur === k ? '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + l + ' (' + n + ')</option>' : ''; }).join(''); };
    optList('audience-filter', 'Todos os públicos', AUDIENCES, audience, 'aud', (r, k) => { const m = metaOf(r); return m ? m.aud.includes(k) : !!(audienceRules[k] && audienceRules[k](r)); });
    optList('age-filter', 'Todas as idades', AGES, age, 'age', (r, k) => { const m = metaOf(r); return !m || m.age === 'todas' || m.age === k; });
    optList('stage-filter', 'Todas as etapas', STAGES, stage, 'stage', (r, k) => { const m = metaOf(r); return !!m && m.stage === k; });
    $('free-filter').checked = freeOnly;
    $('format-filter').innerHTML = '<option value="">Todos os formatos</option>' + Object.entries(FORMATS).map(([k, l]) => { const n = everything.filter((r) => baseFilter(r, 'format') && fmtOf(r) === k).length; return n || format === k ? `<option value="${k}"${format === k ? ' selected' : ''}>${l} (${n})</option>` : ''; }).join('');
    $('origin-filter').innerHTML = '<option value="">Todas as origens</option>' + Object.entries(ORIGINS).map(([k, l]) => `<option value="${k}"${origin === k ? ' selected' : ''}>${l} (${everything.filter((r) => baseFilter(r, 'origin') && originOf(r) === k).length})</option>`).join('');
    $('lang-filter').innerHTML = '<option value="">Todos os idiomas</option>' + Object.entries(LANGS).map(([k, l]) => { const n = everything.filter((r) => baseFilter(r, 'lang') && langOf(r) === k).length; return n || lang === k ? `<option value="${k}"${lang === k ? ' selected' : ''}>${l} (${n})</option>` : ''; }).join('');

    // faixa de cores: um segmento por tema, na proporção do acervo (decorativa; o clique é um atalho para o filtro de tema)
    const totals = CATALOG_THEMES.map((t) => ({ t, n: everything.filter((r) => r.category_slug === t.slug).length })).filter((x) => x.n);
    $('bb-spectrum').innerHTML = totals.map(({ t, n }) => `<span class="bb-band${categoria !== 'todos' && categoria !== t.slug ? ' is-dim' : ''}" data-slug="${t.slug}" title="${esc(t.name)}: ${n}" style="--c:${t.color};flex:${n}"></span>`).join('');
  }

  function activeFilters() {
    const out = [];
    if (categoria !== 'todos') out.push({ k: 'Tema', v: (themeBySlug[categoria] || {}).name || categoria, clear: () => { categoria = 'todos'; } });
    if (tipo) out.push({ k: 'Formato', v: (TYPES.find((t) => t.value === tipo) || {}).label || tipo, clear: () => { tipo = ''; } });
    if (duration) out.push({ k: 'Duração', v: DURATIONS.find((d) => d.value === duration).label, clear: () => { duration = ''; } });
    if (audience) out.push({ k: 'Para quem', v: AUDIENCES[audience], clear: () => { audience = ''; } });
    if (age) out.push({ k: 'Faixa etária', v: AGES[age], clear: () => { age = ''; } });
    if (stage) out.push({ k: 'Etapa', v: STAGES[stage], clear: () => { stage = ''; } });
    if (freeOnly) out.push({ k: 'Acesso', v: 'Gratuito', clear: () => { freeOnly = false; } });
    if (format) out.push({ k: 'Formato detalhado', v: FORMATS[format], clear: () => { format = ''; } });
    if (origin) out.push({ k: 'Origem', v: ORIGINS[origin], clear: () => { origin = ''; } });
    if (lang) out.push({ k: 'Idioma', v: LANGS[lang], clear: () => { lang = ''; } });
    if (tokensOf(search).length) out.push({ k: 'Busca', v: `“${search.trim().slice(0, 40)}”`, clear: () => { search = ''; $('search-input').value = ''; } });
    return out;
  }

  function renderActive() {
    const list = activeFilters();
    $('bb-active').innerHTML = list.map((f, i) => `<button type="button" class="bb-pill" data-i="${i}" aria-label="Remover filtro ${esc(f.k)}: ${esc(f.v)}"><span>${esc(f.k)}</span><b>${esc(f.v)}</b>${ICONS.x}</button>`).join('');
    $('bb-active').hidden = !list.length;
    const n = list.length;
    const b = $('bb-open-n'); b.textContent = n; b.hidden = !n;
    openBtn.setAttribute('aria-label', n ? `Filtros, ${n} ativo${n === 1 ? '' : 's'}` : 'Filtros');
    return list;
  }

  // ---------- lista de resultados ----------
  function syncUrl() {
    const url = new URL(location.href);
    const set = (key, value, def = '') => (value && value !== def ? url.searchParams.set(key, value) : url.searchParams.delete(key));
    set('categoria', categoria, 'todos'); set('tipo', tipo); set('busca', search.trim()); set('publico', audience); set('idade', age); set('etapa', stage); set('gratis', freeOnly ? '1' : ''); set('duracao', duration); set('formato', format); set('origem', origin); set('idioma', lang);
    const ordem = sortUser && (sortUser !== 'recent' || scoreMap) ? (sortUser === 'relevance' ? 'relevancia' : sortUser) : '';
    set('ordem', ordem);
    history.replaceState(null, '', url);
  }

  function countText(tokens) {
    const n = current.length;
    const base = `<b>${n}</b> recurso${n === 1 ? '' : 's'} encontrado${n === 1 ? '' : 's'}`;
    return tokens.length ? `${base} para <em>“${esc(search.trim().slice(0, 40))}”</em>` : base;
  }

  function renderMore() {
    const total = current.length, more = $('bb-more');
    more.hidden = total <= PAGE;
    if (total <= PAGE) return;
    const left = total - rendered;
    $('bb-more-info').textContent = `Mostrando ${rendered} de ${total} recursos`;
    $('bb-progress').style.width = `${Math.round((rendered / total) * 100)}%`;
    const btn = $('bb-more-btn');
    btn.hidden = left <= 0;
    btn.innerHTML = `Ver mais ${Math.min(PAGE, left)} recurso${Math.min(PAGE, left) === 1 ? '' : 's'}${ICONS.chevronDown}`;
  }

  // Quantos materiais apareceriam se este filtro fosse tirado (mantém os outros).
  function countIfDropped(active, i) {
    const snap = { categoria, tipo, duration, audience, age, stage, freeOnly, format, origin, lang, search };
    try { active[i].clear(); compute(); return current.length; }
    finally { ({ categoria, tipo, duration, audience, age, stage, freeOnly, format, origin, lang, search } = snap); $('search-input').value = search; compute(); }
  }
  function renderEmpty(active, tokens) {
    const empty = $('empty-state'), grid = $('resource-grid');
    grid.innerHTML = ''; $('bb-more').hidden = true;
    empty.style.display = 'flex';
    const what = tokens.length ? `Nada corresponde a <em>“${esc(search.trim().slice(0, 40))}”</em> com os filtros atuais.` : 'Nada corresponde aos filtros atuais.';
    empty.innerHTML = `
      <span class="bb-empty-ic" aria-hidden="true">${ICONS.bookX}</span>
      <h3>Nenhum recurso encontrado</h3>
      <p>${what} Tente outro termo ou tire algum filtro.</p>
      <div class="bb-empty-actions">
        ${active.map((f, i) => { const n = countIfDropped(active, i); return `<button type="button" class="vx-btn" data-drop="${i}">Tirar ${esc(f.k.toLowerCase())}: ${esc(f.v)}${n ? ` (${n} resultado${n === 1 ? '' : 's'})` : ''}</button>`; }).join('')}
        <button type="button" class="vx-btn vx-btn-primary" id="empty-clear">Limpar tudo</button>
        <a class="vx-btn" href="chat.html?novo=1">Perguntar à IA</a>
      </div>`;
    $('empty-clear').onclick = clearFilters;
    empty.querySelectorAll('[data-drop]').forEach((b) => b.onclick = () => { active[Number(b.dataset.drop)].clear(); refresh(); });
  }

  // ---------- "Sugestões para você": só aparece com os Primeiros passos preenchidos e quando não há busca nem filtro ----------
  let prof = { status: 'none', role: null, interests: [] };
  function renderForYou(active) {
    const box = $('bb-foryou'); if (!box) return;
    const themes = typeof ConectMe !== 'undefined' ? ConectMe.themesFor(prof) : [], aud = typeof ConectMe !== 'undefined' ? ConectMe.audienceFor(prof) : [];
    if ((!themes.length && !aud.length) || (active && active.length) || tokensOf(search).length) { box.hidden = true; box.innerHTML = ''; return; }
    const scored = everything.map((r) => { const m = metaOf(r); let sc = 0; if (themes.includes(r.category_slug)) sc += 3; if (m && aud.some((a) => m.aud.includes(a))) sc += 2; if (m && r.type !== 'link') sc += 0; return { r, sc, k: (hashStr(String(r.id) + (prof.role || '') + themes.join())) }; })
      .filter((x) => x.sc >= (themes.length && aud.length ? 5 : 3)).sort((a, b) => b.sc - a.sc || a.k - b.k).slice(0, 6);
    if (!scored.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '<div class="bb-foryou-head"><div><h3 id="bb-foryou-h">Sugestões para você</h3><p>Com base no que você escolheu nos primeiros passos. É só uma ajuda para começar, não um diagnóstico.</p></div><a href="primeiros-passos.html?editar=1">Ajustar</a></div><ul class="bb-foryou-row">' +
      scored.map(({ r }) => { const m = metaOf(r); return '<li><a href="artigo.html?id=' + r.id + '"><b>' + esc(r.title) + '</b><small>' + esc((TYPE_META[r.type] || {}).label || 'Material') + (m && m.inst ? ' · ' + esc(m.inst) : '') + '</small></a></li>'; }).join('') + '</ul>';
    box.setAttribute('aria-labelledby', 'bb-foryou-h');
  }
  const hashStr = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  function render() {
    const tokens = compute();
    syncUrl();
    renderFilters();
    const active = renderActive();
    renderForYou(active);
    const sel = $('sort-filter');
    sel.querySelector('option[value="relevance"]').hidden = !scoreMap && sel.value !== 'relevance';
    sel.value = effSort();
    $('library-result-count').innerHTML = countText(tokens);
    const apply = $('bb-apply'); apply.textContent = `Ver ${current.length} recurso${current.length === 1 ? '' : 's'}`;

    const notice = $('bb-notice');
    notice.hidden = !notices.length; notice.textContent = notices.join(' ');

    if (!current.length) { rendered = 0; renderEmpty(active, tokens); return; }
    $('empty-state').style.display = 'none'; $('empty-state').innerHTML = '';
    const slice = current.slice(0, shown);
    $('resource-grid').innerHTML = slice.map((r) => cardHtml(r, tokens)).join('');
    rendered = slice.length;
    renderMore();
  }

  function appendMore() {
    const tokens = tokensOf(search);
    const before = rendered;
    shown += PAGE;
    const slice = current.slice(before, shown);
    $('resource-grid').insertAdjacentHTML('beforeend', slice.map((r) => cardHtml(r, tokens)).join(''));
    rendered = Math.min(shown, current.length);
    renderMore();
    const first = $('resource-grid').querySelectorAll('.bb-card')[before];
    if (first) first.querySelector('.bb-main-link').focus();
    $('bb-live').textContent = `${slice.length} recursos adicionados. Mostrando ${rendered} de ${current.length}.`;
  }

  function refresh() { shown = PAGE; render(); }

  async function reload() {
    const [data, favs] = await Promise.all([api.get('/resources?limit=500'), api.get('/favorites')]);
    everything = data.resources; favIds = new Set(favs.favorites.map((f) => f.id));
    metaCache.clear();   // metadados podem ter sido editados no formulário
    buildIndex();
    $('bb-total').textContent = everything.length;
    $('bb-total-label').textContent = `materiais em ${new Set(everything.map((r) => r.category_slug)).size} temas`;
    // Aviso só para quem gerencia: o servidor tem menos materiais que o catálogo do site (migração da Biblioteca ainda não aplicada no banco).
    const reach = typeof CATALOG_RESOURCES !== 'undefined' ? CATALOG_RESOURCES.length : 0;
    if (canManage && typeof DEMO_MODE !== 'undefined' && !DEMO_MODE && everything.length < reach) notices.push(`Atenção (administração): o servidor devolveu ${everything.length} materiais, mas o catálogo do site tem ${reach}. Falta aplicar a migração da Biblioteca no banco.`);
    render();
  }

  function clearFilters() {
    categoria = 'todos'; tipo = ''; search = ''; audience = ''; age = ''; stage = ''; freeOnly = false; duration = ''; format = ''; origin = ''; lang = ''; sortUser = null; notices.length = 0;
    $('search-input').value = ''; $('search-clear').hidden = true;
    refresh();
  }

  // ---------- folha de filtros (celular e tablet) ----------
  // (openBtn é declarado no topo do arquivo porque renderActive() também o usa)
  const filters = $('bb-filters'), scrim = $('bb-scrim');
  const wideMQ = window.matchMedia('(min-width: 1280px)');
  let sheetOpen = false;
  const focusables = () => [...filters.querySelectorAll('button, a[href], select, input, [tabindex]:not([tabindex="-1"])')].filter((e) => !e.disabled && e.offsetParent !== null);
  function syncMode() {
    const sheet = !wideMQ.matches;
    filters.inert = sheet && !sheetOpen;
    if (!sheet) { sheetOpen = false; filters.classList.remove('is-open'); scrim.hidden = true; document.body.classList.remove('bb-lock'); filters.removeAttribute('role'); filters.removeAttribute('aria-modal'); openBtn.setAttribute('aria-expanded', 'false'); }
  }
  function openSheet() {
    if (wideMQ.matches) return;
    sheetOpen = true; filters.inert = false; filters.classList.add('is-open'); scrim.hidden = false; document.body.classList.add('bb-lock');
    filters.setAttribute('role', 'dialog'); filters.setAttribute('aria-modal', 'true'); openBtn.setAttribute('aria-expanded', 'true');
    $('bb-close-filters').focus();
  }
  function closeSheet(restore = true) {
    if (!sheetOpen) return;
    sheetOpen = false; filters.classList.remove('is-open'); scrim.hidden = true; document.body.classList.remove('bb-lock');
    filters.removeAttribute('role'); filters.removeAttribute('aria-modal'); openBtn.setAttribute('aria-expanded', 'false');
    syncMode();
    if (restore) openBtn.focus();
  }
  openBtn.onclick = openSheet; $('bb-close-filters').onclick = () => closeSheet(); scrim.onclick = () => closeSheet(); $('bb-apply').onclick = () => { closeSheet(); $('bb-results').scrollIntoView({ block: 'start' }); };
  if (wideMQ.addEventListener) wideMQ.addEventListener('change', syncMode);
  syncMode();
  document.addEventListener('keydown', (e) => {
    if (sheetOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    // "/" leva à busca (como em outros sites), exceto quando já se está digitando
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !(document.activeElement || {}).isContentEditable) {
      e.preventDefault(); $('search-input').focus();
    }
  });

  // ---------- eventos ----------
  $('lib-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-slug]'); if (!b) return; categoria = categoria === b.dataset.slug ? 'todos' : b.dataset.slug; notices.length = 0; refresh(); });
  $('lib-type-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b) return; tipo = tipo === b.dataset.type ? '' : b.dataset.type; notices.length = 0; refresh(); });
  $('bb-duration').addEventListener('click', (e) => { const b = e.target.closest('[data-dur]'); if (!b) return; duration = duration === b.dataset.dur ? '' : b.dataset.dur; refresh(); });
  $('bb-spectrum').addEventListener('click', (e) => { const b = e.target.closest('[data-slug]'); if (!b) return; categoria = categoria === b.dataset.slug ? 'todos' : b.dataset.slug; notices.length = 0; refresh(); });
  $('bb-active').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; activeFilters()[Number(b.dataset.i)].clear(); refresh(); $('bb-results').focus({ preventScroll: true }); });
  $('audience-filter').addEventListener('change', (e) => { audience = e.target.value; refresh(); });
  $('age-filter').addEventListener('change', (e) => { age = e.target.value; refresh(); });
  $('stage-filter').addEventListener('change', (e) => { stage = e.target.value; refresh(); });
  $('free-filter').addEventListener('change', (e) => { freeOnly = e.target.checked; refresh(); });
  // imagem que não carregou (vídeo removido, sem internet): some e fica a ilustração do tema por baixo
  const semImagem = (t) => { const c = t.closest('.bb-cover'); t.remove(); if (c) c.classList.remove('has-thumb'); };
  $('resource-grid').addEventListener('error', (e) => { const t = e.target; if (t.classList && t.classList.contains('bb-thumb')) semImagem(t); }, true);
  // vídeo removido do YouTube: em vez de erro, vem uma imagem cinza de 120×90 — também conta como "sem imagem"
  $('resource-grid').addEventListener('load', (e) => { const t = e.target; if (t.classList && t.classList.contains('bb-thumb') && !t.classList.contains('bb-thumb--capa') && t.naturalWidth > 0 && t.naturalWidth <= 120) semImagem(t); }, true);
  $('format-filter').addEventListener('change', (e) => { format = e.target.value; refresh(); });
  $('origin-filter').addEventListener('change', (e) => { origin = e.target.value; refresh(); });
  $('lang-filter').addEventListener('change', (e) => { lang = e.target.value; refresh(); });
  $('sort-filter').addEventListener('change', (e) => { sortUser = e.target.value === 'relevance' ? 'relevance' : e.target.value; refresh(); });
  $('btn-clear-library-filters').onclick = clearFilters;
  $('bb-more-btn').onclick = appendMore;
  let timer;
  const searchInput = $('search-input');
  searchInput.addEventListener('input', (e) => {
    search = e.target.value; $('search-clear').hidden = !search;
    clearTimeout(timer);
    timer = setTimeout(() => { if (!tokensOf(search).length && sortUser === 'relevance') sortUser = null; refresh(); }, 180);
  });
  searchInput.addEventListener('keydown', (e) => { if (e.key === 'Escape' && searchInput.value) { searchInput.value = ''; search = ''; $('search-clear').hidden = true; refresh(); } });
  $('search-clear').onclick = () => { searchInput.value = ''; search = ''; $('search-clear').hidden = true; refresh(); searchInput.focus(); };

  // favoritar e editar (delegação: vale para os cartões carregados com "Ver mais")
  $('resource-grid').addEventListener('click', async (e) => {
    const fav = e.target.closest('[data-fav-toggle]');
    if (fav) {
      e.preventDefault();
      const id = Number(fav.dataset.favToggle), r = everything.find((x) => x.id === id);
      try {
        const data = await api.post(`/resources/${id}/favorite`);
        data.favorited ? favIds.add(id) : favIds.delete(id);
        fav.setAttribute('aria-pressed', String(data.favorited));
        fav.setAttribute('aria-label', `${data.favorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}: ${r ? r.title : ''}`);
        fav.innerHTML = data.favorited ? ICONS.heartFilled.replace('currentColor', 'var(--pillar-coral)') : ICONS.heart;
        $('bb-live').textContent = data.favorited ? `“${r ? r.title : 'Material'}” adicionado aos favoritos.` : `“${r ? r.title : 'Material'}” removido dos favoritos.`;
      } catch (err) { $('bb-live').textContent = 'Não foi possível atualizar os favoritos. Tente novamente.'; }
      return;
    }
    const edit = e.target.closest('[data-edit]');
    const resource = edit ? everything.find((r) => r.id === Number(edit.dataset.edit)) : null;
    if (edit && canEdit(resource)) {
      openResourceFormModal(resource, { onSaved: reload, isAdmin: user.role === 'admin' });
    }
  });

  // ---------- início ----------
  searchInput.value = search; $('search-clear').hidden = !search; $('bb-total').textContent = '…';
  $('resource-grid').innerHTML = skeletonHtml(6);
  if (typeof ConectMe !== 'undefined') ConectMe.profile().then((p) => { prof = p; if (everything.length) renderForYou(activeFilters()); });
  try { await reload(); }
  catch (e) {
    $('resource-grid').innerHTML = '';
    $('empty-state').style.display = 'flex';
    $('empty-state').innerHTML = `<span class="bb-empty-ic" aria-hidden="true">${ICONS.alertCircle}</span><h3>Não foi possível carregar a Biblioteca</h3><p>${esc(e.message || 'Tente novamente em instantes.')}</p><div class="bb-empty-actions"><button type="button" class="vx-btn vx-btn-primary" id="bb-retry">Tentar de novo</button></div>`;
    $('bb-retry').onclick = () => location.reload();
  }
})();
