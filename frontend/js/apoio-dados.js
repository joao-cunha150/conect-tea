// ============================================================
// Área para Famílias e Educadores — conteúdo (arquivo único: navegador E servidor).
//   · Navegador: variável global ConectApoio (familias-educadores.html, busca global).
//   · Servidor: require() — a Conect IA usa os resumos; a API de progresso valida os ids das seções.
// Cada seção junta orientações curtas com o que já existe no site (Central de Conhecimento, Situações do Cotidiano,
// ferramentas e materiais da Biblioteca), sem repetir o conteúdo inteiro.
// FONTES: ids do catálogo da Biblioteca (js/catalog*.js), com links conferidos. Nenhum link é escrito aqui.
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.ConectApoio = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PUBLICOS = [
    { id: 'familias', nome: 'Para famílias', curto: 'Famílias', aud: 'familia',
      intro: 'Para mães, pais, irmãos, avós e outras pessoas que convivem e cuidam. Orientações para apoiar sem tirar a autonomia, organizar a rotina e lidar com situações do dia a dia.' },
    { id: 'educadores', nome: 'Para educadores', curto: 'Educadores', aud: 'professor',
      intro: 'Para professores, coordenação, AEE, monitores e demais profissionais da escola. Orientações para incluir de verdade na sala de aula, adaptar atividades e preparar mudanças.' },
  ];

  const SECOES = [
    // ---------- famílias ----------
    { id: 'fam-entender', publico: 'familias', titulo: 'Entender o autismo', simbolo: 'livro',
      resumo: 'O que é o espectro, como ele aparece em cada pessoa e por que não existe um jeito único de ser autista.',
      pontos: ['O autismo é uma condição do neurodesenvolvimento que acompanha a pessoa a vida toda; não é culpa de ninguém.', 'Cada pessoa tem um perfil próprio de comunicação, sensorialidade e interesses: observe e pergunte, em vez de comparar.', 'Informação de qualidade ajuda a família inteira — inclusive irmãos e avós — a conviver com respeito.', 'Desconfie de promessas de cura e de tratamentos sem comprovação.'],
      conhecimento: ['o-que-e-autismo', 'caracteristicas-do-espectro', 'mitos-e-verdades'], situacoes: [], ferramentas: ['mundo'], fontes: [223, 405] },
    { id: 'fam-autonomia', publico: 'familias', titulo: 'Apoiar sem retirar a autonomia', simbolo: 'ajuda',
      resumo: 'Ajudar no que a pessoa precisa, deixar que ela faça o que consegue e incluí-la nas decisões.',
      pontos: ['Pergunte antes de ajudar: “quer ajuda ou prefere tentar?”.', 'Divida tarefas em pequenos passos e retire a ajuda aos poucos.', 'Ofereça escolhas reais no dia a dia (roupa, comida, ordem das tarefas).', 'Inclua a pessoa nas conversas sobre ela, inclusive em consultas e reuniões.'],
      conhecimento: ['autonomia', 'necessidades-de-apoio'], situacoes: ['ajudar-sem-invadir'], ferramentas: ['rotina', 'agora'], fontes: [347, 125] },
    { id: 'fam-comunicacao', publico: 'familias', titulo: 'Comunicação em casa', simbolo: 'conversar',
      resumo: 'Toda forma de comunicação vale: fala, gestos, figuras, escrita e aplicativos.',
      pontos: ['Dê tempo para a resposta e aceite qualquer formato.', 'Use frases curtas e concretas; evite ironias quando a clareza importa.', 'Tenha cartões ou um comunicador à mão para necessidades do dia a dia.', 'A comunicação alternativa não atrapalha a fala: ela dá voz à pessoa.'],
      conhecimento: ['comunicacao-e-interacao'], situacoes: ['dificuldade-de-comunicacao'], ferramentas: ['comunicacao', 'precisando'], fontes: [313, 110] },
    { id: 'fam-rotina', publico: 'familias', titulo: 'Rotina e mudanças', simbolo: 'sol',
      resumo: 'Rotinas visuais trazem segurança; avisar antes ajuda a atravessar mudanças.',
      pontos: ['Monte a rotina junto com a pessoa, com figuras ou palavras.', 'Antecipe mudanças: diga o que muda e o que continua igual.', 'Use contagem de tempo para transições (“daqui a 5 minutos…”).', 'Tenha um plano B para imprevistos comuns.'],
      conhecimento: ['rotina-e-previsibilidade'], situacoes: ['mudancas-inesperadas'], ferramentas: ['rotina', 'mudanca'], fontes: [211, 205] },
    { id: 'fam-cotidiano', publico: 'familias', titulo: 'Situações do dia a dia', simbolo: 'casa',
      resumo: 'Festas, mercado, consultas, alimentação e momentos de sobrecarga.',
      pontos: ['Prepare antes: explique onde vão, quem estará lá e quanto tempo dura.', 'Combine um sinal para pausa ou saída.', 'Leve itens de conforto (fone, objeto, lanche conhecido).', 'Depois, descansem: eventos cansam mesmo quando são bons.'],
      conhecimento: ['sensibilidades-sensoriais', 'familia-e-convivencia'], situacoes: ['eventos-e-festas', 'locais-publicos', 'consultas-medicas', 'alimentacao-e-sensibilidades'], ferramentas: ['kit'], fontes: [311, 309] },
    { id: 'fam-cuidar', publico: 'familias', titulo: 'Cuidar de quem cuida', simbolo: 'pausa',
      resumo: 'Dividir tarefas, buscar rede de apoio e reservar tempo para descansar.',
      pontos: ['Dividir o cuidado entre familiares torna o apoio possível a longo prazo.', 'Procure a UBS, o CRAS e associações locais.', 'Grupos de famílias ajudam a trocar experiências.', 'Pedir ajuda não é fraqueza.'],
      conhecimento: ['familia-e-convivencia', 'direitos-e-acessibilidade'], situacoes: [], ferramentas: ['respiracao'], fontes: [515, 547] },
    // ---------- educadores ----------
    { id: 'edu-entender', publico: 'educadores', titulo: 'Entender o autismo na escola', simbolo: 'escola',
      resumo: 'Como as características do espectro aparecem na sala de aula e no recreio.',
      pontos: ['Comportamentos são, muitas vezes, comunicação: o que o estudante pode estar dizendo?', 'Barulho, mudanças e regras não ditas consomem muita energia.', 'Converse com a família e com o estudante sobre o que ajuda.', 'Evite rótulos: cada aluno autista é diferente.'],
      conhecimento: ['caracteristicas-do-espectro', 'comportamentos-e-interesses'], situacoes: ['dificuldades-na-escola'], ferramentas: [], fontes: [338, 130] },
    { id: 'edu-inclusao', publico: 'educadores', titulo: 'Inclusão em sala de aula', simbolo: 'pessoa',
      resumo: 'Participação real junto com a turma, com os apoios necessários.',
      pontos: ['Planeje com a equipe (professor, AEE, coordenação) e registre o combinado.', 'Trabalhe a turma: inclusão é de todos, não só do aluno autista.', 'Use os interesses do estudante como ponte para o conteúdo.', 'Avalie o progresso em relação ao próprio aluno.'],
      conhecimento: ['inclusao-escolar', 'diversidade'], situacoes: ['interacao-com-outras-pessoas'], ferramentas: ['simulador'], fontes: [334, 654] },
    { id: 'edu-adaptacoes', publico: 'educadores', titulo: 'Adaptações escolares', simbolo: 'lapis',
      resumo: 'Instruções claras, tempo extra, avaliação em outros formatos e lugar para pausas.',
      pontos: ['Instruções curtas e também por escrito.', 'Rotina visual da aula no quadro.', 'Mais tempo nas provas e formatos alternativos (oral, digitado).', 'Lugar calmo para pausas e combinados para o recreio.', 'Plano individual (como o PEI) construído com a família.'],
      conhecimento: ['inclusao-escolar', 'sensibilidades-sensoriais'], situacoes: ['ambientes-barulhentos'], ferramentas: ['ambiente'], fontes: [336, 233] },
    { id: 'edu-comunicacao', publico: 'educadores', titulo: 'Comunicação com o estudante', simbolo: 'conversar',
      resumo: 'Clareza, tempo de resposta e respeito ao recurso de comunicação do aluno.',
      pontos: ['Fale de forma direta e confirme a compreensão.', 'Espere a resposta sem repetir logo em seguida.', 'Não exija contato visual.', 'Permita respostas por gestos, escrita, figuras ou aplicativos.'],
      conhecimento: ['comunicacao-e-interacao'], situacoes: ['dificuldade-de-comunicacao'], ferramentas: ['comunicacao'], fontes: [315, 316] },
    { id: 'edu-mudancas', publico: 'educadores', titulo: 'Preparar mudanças na rotina', simbolo: 'esperar',
      resumo: 'Professor substituto, passeio, prova, troca de sala: avisar antes faz diferença.',
      pontos: ['Avise com antecedência e por escrito quando possível.', 'Explique o que muda e o que continua igual.', 'Mostre fotos de lugares novos (passeios, outra sala).', 'Combine um adulto de referência para o dia da mudança.'],
      conhecimento: ['rotina-e-previsibilidade'], situacoes: ['mudancas-inesperadas'], ferramentas: ['mudanca', 'agora'], fontes: [208, 342] },
    { id: 'edu-crises', publico: 'educadores', titulo: 'Sobrecarga e crises na escola', simbolo: 'silencio',
      resumo: 'Prevenir, acolher com segurança e conversar depois.',
      pontos: ['Observe sinais de sobrecarga e ofereça pausa antes da crise.', 'Durante a crise: fale pouco, reduza estímulos, afaste a plateia.', 'Nunca puna uma crise.', 'Depois, converse com a família sobre o que pode ter desencadeado.'],
      conhecimento: ['comportamentos-e-interesses', 'sensibilidades-sensoriais'], situacoes: ['sobrecarga-sensorial', 'precisa-de-espaco'], ferramentas: ['crise'], fontes: [318, 206] },
  ];

  // Perguntas frequentes (respostas curtas; "links" são ids da Central ou das Situações).
  const FAQ = [
    { id: 'faq-laudo', publico: 'ambos', pergunta: 'Preciso de laudo para pedir adaptações na escola?',
      resposta: 'O laudo ajuda a formalizar direitos, mas a escola deve olhar para as necessidades do estudante. Converse com a coordenação, registre os pedidos por escrito e construa um plano individual junto com a equipe.',
      conhecimento: ['inclusao-escolar', 'direitos-e-acessibilidade'], situacoes: [] },
    { id: 'faq-contar', publico: 'familias', pergunta: 'Devo contar para a criança que ela é autista?',
      resposta: 'Muitas pessoas autistas contam que entender o próprio diagnóstico trouxe alívio. A forma e o momento dependem da idade e do jeito da pessoa: use linguagem simples, positiva e verdadeira, e deixe espaço para perguntas.',
      conhecimento: ['diversidade', 'o-que-e-autismo'], situacoes: [] },
    { id: 'faq-turma', publico: 'educadores', pergunta: 'Como falar sobre autismo com a turma?',
      resposta: 'Fale sobre diferenças de forma geral (cada pessoa aprende e sente de um jeito) e, se a família e o estudante concordarem, sobre o autismo. Nunca exponha o diagnóstico de alguém sem autorização.',
      conhecimento: ['inclusao-escolar', 'mitos-e-verdades'], situacoes: ['interacao-com-outras-pessoas'] },
    { id: 'faq-birra', publico: 'ambos', pergunta: 'Como diferenciar crise de birra?',
      resposta: 'Na crise, a pessoa perde temporariamente o controle diante de uma sobrecarga, e a reação não para quando ela “consegue o que quer”. O mais importante, em qualquer caso, é segurança, calma e menos estímulos.',
      conhecimento: ['comportamentos-e-interesses'], situacoes: ['sobrecarga-sensorial'] },
    { id: 'faq-fala', publico: 'ambos', pergunta: 'A comunicação alternativa atrapalha a fala?',
      resposta: 'Não. Os estudos mostram que a Comunicação Alternativa e Aumentativa não impede o desenvolvimento da fala e dá à pessoa uma forma de se expressar desde já.',
      conhecimento: ['comunicacao-e-interacao'], situacoes: ['dificuldade-de-comunicacao'] },
    { id: 'faq-acompanhante', publico: 'ambos', pergunta: 'O estudante tem direito a acompanhante em sala?',
      resposta: 'A Lei nº 12.764/2012 prevê acompanhante especializado em sala comum quando comprovada a necessidade. Faça o pedido por escrito à escola ou à Secretaria de Educação e guarde o protocolo.',
      conhecimento: ['direitos-e-acessibilidade', 'inclusao-escolar'], situacoes: ['dificuldades-na-escola'] },
    { id: 'faq-ajuda', publico: 'familias', pergunta: 'Onde buscar avaliação e acompanhamento pelo SUS?',
      resposta: 'A porta de entrada costuma ser a Unidade Básica de Saúde (UBS), que pode encaminhar para serviços especializados da rede.',
      conhecimento: ['necessidades-de-apoio'], situacoes: ['consultas-medicas'] },
    { id: 'faq-ia', publico: 'ambos', pergunta: 'A Conect IA pode substituir um profissional?',
      resposta: 'Não. A Conect IA ajuda a entender conceitos, encontrar materiais e organizar ideias, mas não diagnostica nem substitui profissionais de saúde ou de educação.',
      conhecimento: [], situacoes: [] },
  ];

  const IDS = new Set(SECOES.map((s) => s.id));
  const secao = (id) => SECOES.find((s) => s.id === id) || null;
  const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
  const textoBusca = (s) => fold([s.titulo, s.resumo, ...(s.pontos || [])].join(' '));
  return { PUBLICOS, SECOES, FAQ, IDS, secao, textoBusca, fold };
});
