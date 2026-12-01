// ============================================================
// daily-notifications.js — "sugestão do dia" da central de notificações.
// - Uma sugestão por dia (nada de rajadas), sempre de um tipo diferente do dia anterior.
// - Escolhida por data + conta: dois dias seguidos nunca repetem a mensagem; o histórico dos últimos dias é refeito igual (mesma data, mesma sugestão).
// - Usa os temas do Meu plano, materiais REAIS da Biblioteca e ferramentas que a pessoa ainda não abriu.
// - Só sugere. Não afirma que alguém escreveu, que algo aconteceu ou que a pessoa "deixou de fazer" alguma coisa.
// ============================================================
const ConectDaily = (() => {
  const KINDS = ['organizacao', 'biblioteca', 'comunicacao', 'pausa', 'curiosidade', 'conquista', 'ferramenta'];
  const DAY = 86400000;
  const HISTORY_DAYS = 14;

  // [título, texto, link opcional]
  const POOL = {
    organizacao: [
      ['Um passo de cada vez', 'Que tal escolher uma única coisa para hoje e escrevê-la no Checklist? Uma só já ajuda a organizar a cabeça.', 'configuracoes-ferramentas.html?modo=checklist'],
      ['Antes do dia começar', 'No Agora e depois, o modelo “Manhã” mostra uma etapa por vez. Dá para editar do seu jeito.', 'configuracoes-ferramentas.html?modo=agora'],
      ['Deixe o amanhã combinado', 'Um lembrete na Agenda com o que vem amanhã pode tirar peso de hoje.', 'configuracoes-ferramentas.html?modo=agenda'],
      ['Mudança à vista?', 'O Preparador de mudanças organiza o que muda, o que continua igual e as etapas, com contagem de dias.', 'configuracoes-ferramentas.html?modo=mudanca'],
      ['Tempo que dá para ver', 'O Modo foco mostra um disco que encolhe com o tempo, sem sons. Talvez 15 minutos sejam suficientes para começar.', 'configuracoes-ferramentas.html?modo=foco'],
      ['Divida em partes pequenas', 'Uma tarefa grande fica mais leve quando vira três etapas curtas. O Checklist guarda cada uma.', 'configuracoes-ferramentas.html?modo=checklist'],
      ['Quanto tempo leva?', 'O Cronômetro marca o tempo e permite marcar etapas. Saber quanto dura uma tarefa ajuda a planejar a próxima.', 'configuracoes-ferramentas.html?modo=cronometro'],
      ['Rotina com espaço para respirar', 'Se for montar uma rotina, deixe uma folga entre as atividades. O Agora e depois aceita etapas “Mais tarde”.', 'configuracoes-ferramentas.html?modo=agora'],
    ],
    comunicacao: [
      ['Frase pronta para pedir uma pausa', '“Preciso de uns minutos sozinho(a). Já volto.” Você pode deixar assim em um Cartão de comunicação.', 'configuracoes-ferramentas.html?modo=comunicacao'],
      ['Dizer o que precisa, sem explicar tudo', 'Em “O que estou precisando” você monta a frase (silêncio, pausa, ajuda, mais tempo) e mostra ou lê em voz alta.', 'configuracoes-ferramentas.html?modo=precisando'],
      ['Responder com mais calma', 'Pedir mais tempo para responder é uma comunicação válida: “Posso pensar e te responder já já?”.', ''],
      ['Mensagem escrita também vale', 'Se falar está difícil hoje, escrever ou mostrar um cartão comunica do mesmo jeito. Cada pessoa tem o seu caminho.', 'configuracoes-ferramentas.html?modo=comunicacao'],
      ['Treinar uma conversa sem pressão', 'O Simulador tem 18 cenários, com mais de uma resposta possível e sem certo ou errado.', 'simulador.html'],
      ['Combinar um sinal', 'Um gesto ou objeto combinado com alguém de confiança pode avisar que você precisa de uma pausa, sem precisar falar.', ''],
      ['Pedir para repetir', '“Pode explicar de novo, mais devagar?” é um pedido comum e justo. Também está nos cartões prontos.', 'configuracoes-ferramentas.html?modo=precisando'],
      ['Uma pergunta para a Conect IA', 'Quer ensaiar como contar algo difícil a alguém? A Conect IA pode ajudar a organizar as palavras.', 'chat.html?novo=1'],
    ],
    pausa: [
      ['Um respiro de 1 minuto', 'A Respiração guiada tem três ritmos (Suave, Calmante, Em caixa). Dá para começar com um minuto.', 'configuracoes-ferramentas.html?modo=respiracao'],
      ['Menos luz, menos som', 'Se o ambiente estiver intenso, reduzir um estímulo por vez costuma ser mais fácil do que mudar tudo.', 'configuracoes-ferramentas.html?modo=ambiente'],
      ['Seu cantinho do conforto', 'Em “Meu ambiente ideal” você ajusta tema, texto e movimento do site e monta um cartão com o seu perfil sensorial.', 'configuracoes-ferramentas.html?modo=ambiente'],
      ['Como está o seu corpo hoje?', 'O “Como estou” é uma escala de 1 a 5 com sugestões de ferramentas. Os registros ficam só no seu navegador.', 'configuracoes-ferramentas.html?modo=estou'],
      ['Água e uma pausa', 'Beber água e esticar o corpo por um momento pode ser uma pausa pequena e boa entre duas tarefas.', ''],
      ['Mapa do momento', 'Marque no mapa a sua energia e o seu conforto agora e receba sugestões do que pode ajudar.', 'configuracoes-ferramentas.html?modo=mapa'],
      ['Modo Calmo', 'No topo do site, o conforto “Calmo” reduz animações e efeitos. Vale testar se ele deixa a tela mais confortável.', ''],
      ['Fones ou protetores', 'Se o som incomoda, ter protetor auricular ou fones à mão pode ser parte do seu kit de apoio.', 'configuracoes-ferramentas.html?modo=kit'],
    ],
    curiosidade: [
      ['2 de abril', 'Desde 2008, a ONU marca 2 de abril como o Dia Mundial de Conscientização do Autismo.', ''],
      ['Lei Berenice Piana', 'A Lei 12.764/2012 instituiu a Política Nacional de Proteção dos Direitos da Pessoa com TEA no Brasil. Há resumos na Biblioteca.', 'biblioteca.html?categoria=direitos'],
      ['Carteira CIPTEA', 'A Lei 13.977/2020 (Lei Romeo Mion) criou a Carteira de Identificação da Pessoa com TEA. Veja o passo a passo na Biblioteca.', 'biblioteca.html?busca=CIPTEA'],
      ['Cordão de girassol', 'A Lei 14.624/2023 reconhece o cordão de girassol como símbolo de deficiências ocultas.', 'biblioteca.html?busca=girassol'],
      ['Neurodiversidade', 'A ideia é que diferenças neurológicas, como o autismo, fazem parte da variação humana. O termo ficou conhecido nos anos 1990.', 'biblioteca.html?busca=neurodiversidade'],
      ['Um espectro, muitos jeitos', 'Não existe “um autismo só”: cada pessoa tem pontos fortes, necessidades de apoio e formas de se comunicar diferentes.', ''],
      ['Stims têm função', 'Muitas pessoas autistas relatam que movimentos repetitivos (stims) ajudam a se regular. Há um texto sobre isso na Biblioteca.', 'biblioteca.html?busca=estereotipias'],
      ['Voz de quem vive', 'A Biblioteca tem podcasts e vídeos feitos por pessoas autistas. Ouvir quem vive o autismo ajuda a entender além dos livros.', 'biblioteca.html?categoria=vozes'],
    ],
    conquista: [
      ['Pequenas conquistas contam', 'Abrir o Conect TEA já foi um passo. Se quiser, escolha uma coisinha para fazer hoje, do tamanho que couber.', ''],
      ['Do seu jeito e no seu tempo', 'Não existe ritmo certo. O plano é só uma ferramenta de organização: você muda quando quiser.', 'meu-plano.html'],
      ['Um item no Checklist', 'Que tal marcar uma coisa que você já fez hoje? Ver o que deu certo também organiza.', 'configuracoes-ferramentas.html?modo=checklist'],
      ['Descansar também é fazer', 'Se hoje foi um dia mais pesado, parar também é cuidar de si. Nada precisa ser compensado.', ''],
      ['Aprender algo novo, aos poucos', 'Escolher um material curto na Biblioteca já é uma boa meta para hoje.', 'biblioteca.html?duracao=short'],
      ['Contar com alguém', 'Pedir ajuda é uma habilidade. O Meu kit de apoio guarda as pessoas e estratégias que funcionam para você.', 'configuracoes-ferramentas.html?modo=kit'],
      ['Reconhecer o que funcionou', 'Pense em uma situação recente que correu melhor do que o esperado. O que ajudou? Dá para guardar isso no Meu kit de apoio.', 'configuracoes-ferramentas.html?modo=kit'],
      ['Gentileza com você', 'Falar consigo do jeito que falaria com alguém de que gosta é um bom exercício para hoje.', ''],
    ],
  };

  const TOOLS = [
    ['respiracao', 'Respiração guiada', 'um círculo que cresce e diminui para acompanhar a respiração', 'configuracoes-ferramentas.html?modo=respiracao'],
    ['foco', 'Modo foco', 'um disco de tempo sem sons para se concentrar', 'configuracoes-ferramentas.html?modo=foco'],
    ['checklist', 'Checklist', 'uma lista de passos com barra de progresso', 'configuracoes-ferramentas.html?modo=checklist'],
    ['agenda', 'Agenda e lembretes', 'compromissos com data e hora', 'configuracoes-ferramentas.html?modo=agenda'],
    ['agora', 'Agora e depois', 'uma etapa por vez, com modelos de manhã, escola e noite', 'configuracoes-ferramentas.html?modo=agora'],
    ['comunicacao', 'Cartões de comunicação', 'frases prontas para mostrar ou ouvir em voz alta', 'configuracoes-ferramentas.html?modo=comunicacao'],
    ['precisando', 'O que estou precisando', 'uma frase montada sobre o que você precisa agora', 'configuracoes-ferramentas.html?modo=precisando'],
    ['mapa', 'Mapa do meu momento', 'um mapa de energia e conforto com sugestões', 'configuracoes-ferramentas.html?modo=mapa'],
    ['mudanca', 'Preparador de mudanças', 'o que muda, o que continua e as etapas', 'configuracoes-ferramentas.html?modo=mudanca'],
    ['ambiente', 'Meu ambiente ideal', 'ajustes de tema, texto, movimento e perfil sensorial', 'configuracoes-ferramentas.html?modo=ambiente'],
    ['kit', 'Meu kit de apoio', 'o que acalma, o que sobrecarrega e quem pode ajudar', 'configuracoes-ferramentas.html?modo=kit'],
    ['simulador', 'Simulador de situações sociais', '18 cenários de conversa, sem certo ou errado', 'simulador.html'],
  ];
  const GOAL_TOOLS = { sensorial: ['respiracao', 'ambiente', 'mapa'], rotina: ['agora', 'checklist', 'agenda'], autonomia: ['checklist', 'foco', 'mudanca'], comunicacao: ['comunicacao', 'precisando', 'simulador'], educacao: ['foco', 'agora', 'cronometro'], direitos: ['kit'] };
  const BOOK_LEAD = ['Que tal um material para hoje?', 'Uma leitura (ou escuta) para quando der', 'Da Biblioteca para você', 'Um convite da Biblioteca', 'Algo para explorar sem pressa'];
  const FMT = { artigo: 'artigo', video: 'vídeo', livro: 'livro', podcast: 'podcast', cartilha: 'cartilha', pdf: 'material em PDF', link: 'material' };

  // ---------- util ----------
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const localDay = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / DAY);   // número do dia no calendário local
  const dayStamp = (n) => new Date(n * DAY).toISOString().slice(0, 10).replace(/-/g, '');
  const usedKey = (uid) => `conectTea:toolsUsed:${uid}`;
  const firstKey = (uid) => `conectTea:notifFirstDay:${uid}`;
  const readJSON = (k, f) => { try { const v = JSON.parse(localStorage.getItem(k) || ''); return v == null ? f : v; } catch { return f; } };

  function markUsed(uid, toolId) { try { const u = new Set(readJSON(usedKey(uid), [])); if (!u.has(toolId)) { u.add(toolId); localStorage.setItem(usedKey(uid), JSON.stringify([...u])); } } catch (_) { /* sem armazenamento: só não registra */ } }
  const enabled = () => localStorage.getItem('conectTea:dailyTips') !== '0';

  function pickBook(n, seed, goals) {
    const all = (typeof CATALOG_RESOURCES !== 'undefined' ? CATALOG_RESOURCES : []).filter((r) => r && r.title && r.type !== 'link');
    const themes = (typeof ConectExperience !== 'undefined' ? ConectExperience.goalCatalog : []).filter((g) => goals.includes(g.id)).map((g) => g.category);
    const mine = themes.length ? all.filter((r) => themes.includes(r.theme)) : [];
    const pool = mine.length >= 5 ? mine : all;
    if (!pool.length) return null;
    return pool[(hash(`b${seed}`) + n * 7) % pool.length];
  }

  // Sugestão de UM dia. Determinística: mesma data + mesma conta = mesma sugestão (por isso o histórico não "muda" depois).
  function forDay(n, uid, goals, used) {
    const seed = hash(String(uid));
    const kind = KINDS[(n + seed) % KINDS.length];                          // dias seguidos sempre caem em tipos diferentes
    const id = `d${dayStamp(n)}-${kind.slice(0, 4)}`;                         // ≤ 50 caracteres, aceito pela API de leitura
    const base = { id, day: n, kind };
    if (kind === 'biblioteca') {
      const r = pickBook(n, seed, goals); if (!r) return null;
      const lead = BOOK_LEAD[(n + seed) % BOOK_LEAD.length];
      return { ...base, title: lead, text: (FMT[r.type] || 'Material').replace(/^./, (c) => c.toUpperCase()) + ': “' + (r.title.length > 90 ? r.title.slice(0, 88) + '…' : r.title) + '”.', href: 'biblioteca.html?busca=' + encodeURIComponent(r.title.slice(0, 80)) };
    }
    if (kind === 'ferramenta') {
      const mineIds = goals.flatMap((g) => GOAL_TOOLS[g] || []);
      let cands = TOOLS.filter((t) => !used.includes(t[0]));
      const pref = cands.filter((t) => mineIds.includes(t[0]));
      if (pref.length) cands = pref;
      if (!cands.length) cands = TOOLS;                                      // já abriu todas: lembra de uma, sem dizer que é nova
      const t = cands[(hash(`t${seed}`) + Math.floor(n / KINDS.length)) % cands.length];
      const fresh = !used.includes(t[0]);
      return { ...base, title: fresh ? `Ainda não abriu: ${t[1]}` : `Um lembrete: ${t[1]}`, text: `${t[1][0].toUpperCase() + t[1].slice(1)} oferece ${t[2]}. Abra quando e se fizer sentido para você.`, href: t[3] };
    }
    const list = POOL[kind];
    const round = Math.floor(n / KINDS.length);                               // anda pela lista antes de repetir
    const it = list[(round + seed) % list.length];
    return { ...base, title: it[0], text: it[1], href: it[2] || '' };
  }

  function whenLabel(n, today) { const d = today - n; return d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : `Há ${d} dias`; }

  // Sugestões desde o primeiro dia em que a conta usou o site (no máximo 14 dias), da mais nova para a mais antiga.
  function items(user, goals = [], interests = []) {
    if (!enabled() || !user) return [];
    const today = localDay();
    let first = Number(localStorage.getItem(firstKey(user.id)));
    if (!first || first > today) { first = today; try { localStorage.setItem(firstKey(user.id), String(first)); } catch (_) { /* ok */ } }
    const used = readJSON(usedKey(user.id), []);
    const cacheKey = `conectTea:dailyCache:${user.id}`; const cache = readJSON(cacheKey, {});   // guarda o que já foi mostrado: o histórico não muda depois
    const out = [];
    for (let n = today; n >= Math.max(first, today - (HISTORY_DAYS - 1)); n--) {
      const k = dayStamp(n);
      const it = cache[k] || forDay(n, user.id, [...new Set([...goals, ...interests])], used);
      if (it) { cache[k] = it; out.push({ ...it, when: whenLabel(n, today) }); }
    }
    try { const keep = {}; Object.keys(cache).sort().slice(-30).forEach((k2) => { keep[k2] = cache[k2]; }); localStorage.setItem(cacheKey, JSON.stringify(keep)); } catch (_) { /* ok */ }
    return out;
  }
  // O catálogo da Biblioteca é carregado sob demanda (js/catalog-loader.js). Ele só faz falta se algum dia da lista
  // ainda não foi calculado (os dias já mostrados ficam guardados e não mudam).
  function precisaCatalogo(user) {
    if (!enabled() || !user || typeof CATALOG_RESOURCES !== 'undefined') return false;
    const today = localDay();
    const first = Math.min(today, Number(localStorage.getItem(firstKey(user.id))) || today);
    const cache = readJSON(`conectTea:dailyCache:${user.id}`, {});
    for (let n = today; n >= Math.max(first, today - (HISTORY_DAYS - 1)); n--) if (!cache[dayStamp(n)]) return true;
    return false;
  }
  return { items, markUsed, forDay, precisaCatalogo, KINDS, enabled, _pool: POOL, _tools: TOOLS };
})();
