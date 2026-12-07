// ============================================================
// Central de Conhecimento sobre autismo — conteúdo (arquivo único, usado no navegador E no servidor).
//   · Navegador: variável global ConectConhecimento (conhecimento.html, área Famílias e Educadores, busca global).
//   · Servidor: require() — a Conect IA usa os resumos e os pontos principais para explicar conceitos e indicar
//     a página certa; a API de progresso valida que o tema existe.
// Texto original do Conect TEA, em linguagem simples. Não substitui avaliação nem acompanhamento profissional.
// FONTES: só materiais REAIS do catálogo da Biblioteca (ids de js/catalog*.js, com links conferidos). Nenhum link é
// escrito aqui; a página busca título, autoria e endereço no catálogo. O teste backend/tests/conteudos.test.js
// confere que toda fonte existe no catálogo e tem link.
// Sem estatísticas: números mudam com o tempo e variam entre estudos; para dados, consulte as fontes.
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.ConectConhecimento = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const GRUPOS = [
    { id: 'entender', nome: 'Entender o espectro' },
    { id: 'dia-a-dia', nome: 'No dia a dia' },
    { id: 'inclusao', nome: 'Inclusão e direitos' },
    { id: 'vida', nome: 'Família e fases da vida' },
  ];
  const PUBLICOS = [
    { id: 'todos', nome: 'Para todos' }, { id: 'autista', nome: 'Pessoas autistas' }, { id: 'familia', nome: 'Famílias' },
    { id: 'educador', nome: 'Educadores' }, { id: 'trabalho', nome: 'Trabalho e empresas' },
  ];
  // Ferramentas e páginas do próprio Conect TEA que os conteúdos podem indicar.
  const FERRAMENTAS = {
    rotina: { nome: 'Minha Rotina', href: 'minha-rotina.html' },
    comunicacao: { nome: 'Cartões de comunicação', href: 'configuracoes-ferramentas.html?modo=comunicacao' },
    agora: { nome: 'Agora e depois', href: 'configuracoes-ferramentas.html?modo=agora' },
    mudanca: { nome: 'Preparador de mudanças', href: 'configuracoes-ferramentas.html?modo=mudanca' },
    precisando: { nome: 'O que estou precisando', href: 'configuracoes-ferramentas.html?modo=precisando' },
    respiracao: { nome: 'Respiração guiada', href: 'configuracoes-ferramentas.html?modo=respiracao' },
    crise: { nome: 'Modo crise', href: 'configuracoes-ferramentas.html?modo=crise' },
    ambiente: { nome: 'Meu ambiente ideal', href: 'configuracoes-ferramentas.html?modo=ambiente' },
    kit: { nome: 'Meu kit de apoio', href: 'configuracoes-ferramentas.html?modo=kit' },
    simulador: { nome: 'Simulador de situações sociais', href: 'simulador.html' },
    mundo: { nome: 'Mundo TEA', href: 'mundo-tea.html' },
    biblioteca: { nome: 'Biblioteca', href: 'biblioteca.html' },
    situacoes: { nome: 'Como agir no dia a dia', href: 'conhecimento.html?grupo=guias' },
    apoio: { nome: 'Famílias e Educadores', href: 'familias-educadores.html' },
  };

  const TEMAS = [
    {
      id: 'o-que-e-autismo', titulo: 'O que é o autismo?', grupo: 'entender', publicos: ['todos'],
      resumo: 'Uma forma diferente de perceber, sentir e se comunicar, que acompanha a pessoa por toda a vida.',
      intro: 'O Transtorno do Espectro Autista (TEA) é uma condição do neurodesenvolvimento: ela está ligada à forma como o cérebro se desenvolve e funciona. Não é uma doença que “pega”, não é culpa de ninguém e não é algo que a pessoa escolhe.',
      explicacao: [
        'Pessoas autistas costumam ter diferenças em duas grandes áreas: na comunicação e na interação social, e em padrões de comportamento, interesses e sensações — por exemplo, preferir rotinas previsíveis, ter interesses muito intensos ou sentir sons, luzes e toques de um jeito mais forte ou mais fraco do que outras pessoas.',
        'A palavra “espectro” lembra que o autismo aparece de muitas formas. Há pessoas que falam muito e pessoas que se comunicam sem fala; pessoas que precisam de pouco apoio e pessoas que precisam de apoio intenso em várias áreas da vida. Duas pessoas autistas podem ser muito diferentes entre si.',
        'Os sinais aparecem desde o início do desenvolvimento, mas algumas pessoas só são identificadas na adolescência ou na vida adulta, especialmente quando aprenderam a disfarçar dificuldades. O diagnóstico é clínico: é feito por profissionais de saúde a partir da história e da observação, e não por um exame de sangue ou de imagem.',
        'A ciência indica que o autismo resulta de uma combinação de fatores, com forte participação genética. Vacinas não causam autismo, e o jeito de os pais criarem os filhos também não.',
      ],
      exemplos: [
        'Uma criança que ainda não fala usa figuras para pedir o que quer — ela está se comunicando.',
        'Um adulto que trabalha bem, mas sai exausto de reuniões longas e barulhentas, e precisa de um tempo sozinho depois.',
        'Uma adolescente que conversa por horas sobre o assunto preferido e tem dificuldade em entender ironias.',
      ],
      orientacoes: [
        'Pergunte à pessoa (ou à família, quando ela não puder responder) o que ajuda e o que atrapalha. Ninguém conhece melhor a própria experiência.',
        'Evite comparar com outras pessoas autistas: “conheço um autista que…” não diz nada sobre quem está na sua frente.',
        'Prefira informação de fontes confiáveis, como órgãos de saúde, universidades e organizações de pessoas autistas.',
        'Lembre que apoio e adaptação do ambiente fazem diferença em qualquer idade.',
      ],
      fontes: [300, 216, 223, 412],
      relacionados: { conhecimento: ['caracteristicas-do-espectro', 'diversidade', 'mitos-e-verdades'], situacoes: ['ajudar-sem-invadir'], ferramentas: ['biblioteca', 'mundo'] },
      palavras: 'tea transtorno do espectro autista definição neurodesenvolvimento causa diagnóstico',
    },
    {
      id: 'caracteristicas-do-espectro', titulo: 'Características do espectro', grupo: 'entender', publicos: ['todos', 'familia', 'educador'],
      resumo: 'Comunicação social, padrões de comportamento e sensorialidade — e por que cada pessoa combina isso de um jeito.',
      intro: 'As características do autismo se organizam em dois grandes grupos. Entender esses grupos ajuda a perceber necessidades sem transformar a pessoa em uma lista de sintomas.',
      explicacao: [
        'Comunicação e interação social: pode haver diferenças em iniciar ou manter conversas, em usar e entender gestos, expressões faciais e tom de voz, em perceber regras sociais que não são ditas e em fazer ou manter amizades do jeito que outras pessoas esperam.',
        'Padrões de comportamento, interesses e atividades: movimentos ou falas repetidas, apego a rotinas e dificuldade com mudanças, interesses muito intensos e focados, e respostas diferentes a estímulos sensoriais (sons, luzes, texturas, cheiros, dor, temperatura).',
        'Essas características aparecem em intensidades diferentes e podem mudar conforme o ambiente, o cansaço, o estresse e a fase da vida. Uma mesma pessoa pode lidar bem com algo num dia tranquilo e ter muita dificuldade num dia sobrecarregado.',
        'Muitas pessoas autistas também têm pontos fortes ligados a essas características, como atenção a detalhes, memória para temas de interesse, honestidade e persistência. Isso não é regra: cada pessoa tem seu próprio perfil.',
      ],
      exemplos: [
        'Responder de forma literal a “você tem horas?” com “tenho”.',
        'Balançar as mãos quando está feliz ou ansioso — o movimento ajuda a regular.',
        'Ficar muito incomodado com a etiqueta da roupa ou com o barulho do liquidificador.',
      ],
      orientacoes: [
        'Observe o comportamento como comunicação: o que a pessoa pode estar tentando dizer ou evitar?',
        'Fale de forma clara e direta, e confirme se a mensagem foi entendida.',
        'Não tente “eliminar” comportamentos que não causam dano só porque parecem diferentes.',
        'Considere o ambiente antes de concluir que a dificuldade é “da pessoa”.',
      ],
      fontes: [301, 302, 412, 568],
      relacionados: { conhecimento: ['comunicacao-e-interacao', 'sensibilidades-sensoriais', 'comportamentos-e-interesses'], situacoes: ['sobrecarga-sensorial', 'dificuldade-de-comunicacao'], ferramentas: ['simulador'] },
      palavras: 'sinais sintomas critérios dsm comunicação social comportamento repetitivo estereotipia',
    },
    {
      id: 'diversidade', titulo: 'Diversidade entre pessoas autistas', grupo: 'entender', publicos: ['todos', 'autista'],
      resumo: 'Não existe um “jeito autista” único: gênero, idade, cultura e outras condições mudam a experiência.',
      intro: 'Quando se fala em autismo, muita gente imagina um único tipo de pessoa. Na realidade, pessoas autistas são tão diversas quanto qualquer grupo humano.',
      explicacao: [
        'O autismo pode estar presente em pessoas de qualquer gênero, idade, cor, classe social e cultura. Mulheres e meninas, por exemplo, muitas vezes recebem o diagnóstico mais tarde, porque os sinais podem ser menos percebidos ou mais camuflados.',
        'Camuflagem (ou “masking”) é quando a pessoa imita comportamentos sociais, esconde movimentos ou ensaia conversas para se encaixar. Pode ajudar em alguns momentos, mas costuma gerar muito cansaço e, com o tempo, sofrimento.',
        'É comum que pessoas autistas tenham também outras condições, como TDAH, ansiedade, epilepsia ou deficiência intelectual. Isso não define a pessoa, mas muda o tipo de apoio que pode ajudar.',
        'O movimento da neurodiversidade propõe ver o autismo como parte da variação humana, valorizando a voz das próprias pessoas autistas, sem negar que muitas precisam de apoio e cuidado.',
      ],
      exemplos: [
        'Uma mulher que recebeu o diagnóstico aos 35 anos e passou a entender por que sempre se sentia exausta depois de eventos sociais.',
        'Um menino autista que também tem TDAH e precisa de apoio tanto para a organização quanto para a comunicação.',
        'Uma pessoa que se identifica como “autista” e outra que prefere “pessoa com autismo” — vale respeitar a escolha de cada uma.',
      ],
      orientacoes: [
        'Não diga “você nem parece autista”: a frase invalida a experiência da pessoa.',
        'Pergunte como a pessoa prefere ser chamada e respeite.',
        'Procure ouvir pessoas autistas falando de si mesmas (há palestras, podcasts e textos na Biblioteca).',
        'Lembre que o cansaço de se adaptar o tempo todo é real, mesmo quando não aparece.',
      ],
      fontes: [518, 519, 527, 574],
      relacionados: { conhecimento: ['o-que-e-autismo', 'adolescencia-e-vida-adulta', 'mitos-e-verdades'], situacoes: ['interacao-com-outras-pessoas'], ferramentas: ['biblioteca'] },
      palavras: 'neurodiversidade mulheres meninas diagnóstico tardio camuflagem masking tdah comorbidade identidade',
    },
    {
      id: 'necessidades-de-apoio', titulo: 'Necessidades de apoio', grupo: 'entender', publicos: ['todos', 'familia'],
      resumo: 'O que significam os níveis de suporte e por que o apoio deve ser pensado para cada pessoa e situação.',
      intro: 'O diagnóstico de autismo costuma indicar um “nível de suporte” (1, 2 ou 3). Esse número descreve quanto apoio a pessoa precisa, mas não conta a história inteira.',
      explicacao: [
        'Nível 1 indica necessidade de apoio; nível 2, de apoio substancial; nível 3, de apoio muito substancial. A avaliação considera separadamente a comunicação social e os comportamentos repetitivos e restritos.',
        'A necessidade de apoio pode variar de acordo com o ambiente e o momento. Uma pessoa pode ser muito independente em casa e precisar de bastante ajuda num lugar novo e barulhento. Rótulos como “autismo leve” podem esconder dificuldades reais.',
        'Apoio pode ser muitas coisas: terapias (como fonoaudiologia, terapia ocupacional e psicologia), comunicação alternativa, adaptações na escola ou no trabalho, ajuda em tarefas do dia a dia e, principalmente, um ambiente que compreende e respeita.',
        'No SUS, o cuidado de pessoas autistas é organizado em uma rede, que inclui a atenção primária (Unidades Básicas de Saúde), centros especializados e serviços de saúde mental. A porta de entrada costuma ser a UBS.',
      ],
      exemplos: [
        'Uma estudante que acompanha bem as aulas, mas precisa de avisos antes de mudanças e de um lugar calmo no intervalo.',
        'Um adulto que usa um aplicativo de comunicação para conversas importantes, como consultas médicas.',
        'Uma criança que precisa de ajuda para se vestir e comer, e também tem muitos interesses e preferências próprias.',
      ],
      orientacoes: [
        'Pergunte “em que momentos você precisa de mais apoio?” em vez de supor pelo nível do laudo.',
        'Combine o apoio com a pessoa e reavalie de tempos em tempos: necessidades mudam.',
        'Busque a Unidade Básica de Saúde para orientação sobre avaliação e acompanhamento no SUS.',
        'Valorize o que a pessoa já faz sozinha e ofereça ajuda só no passo em que ela precisa.',
      ],
      fontes: [223, 221, 413, 135],
      relacionados: { conhecimento: ['autonomia', 'direitos-e-acessibilidade'], situacoes: ['ajudar-sem-invadir', 'consultas-medicas'], ferramentas: ['kit'] },
      palavras: 'nível de suporte 1 2 3 leve moderado severo laudo terapias sus ubs caps centro especializado',
    },
    {
      id: 'comunicacao-e-interacao', titulo: 'Comunicação e interação social', grupo: 'dia-a-dia', publicos: ['todos', 'familia', 'educador'],
      resumo: 'Fala, escrita, gestos, figuras e aplicativos: toda forma de comunicação vale.',
      intro: 'Comunicar não é só falar. Pessoas autistas podem usar fala, escrita, gestos, figuras, cartões, aplicativos e outros recursos — e muitas combinam vários deles.',
      explicacao: [
        'Algumas pessoas autistas não falam, falam pouco ou perdem a fala em momentos de estresse. Outras falam com fluência, mas têm dificuldade com o lado social da conversa, como saber a vez de falar, entender indiretas ou perceber quando o outro perdeu o interesse.',
        'A Comunicação Alternativa e Aumentativa (CAA) reúne recursos que complementam ou substituem a fala: pranchas com figuras, sistemas de troca de figuras, aplicativos que falam em voz alta, escrita. Usar CAA não atrapalha o desenvolvimento da fala; ela dá à pessoa um meio de se expressar.',
        'Muitas pessoas autistas precisam de mais tempo para processar o que ouviram e preparar a resposta. Silêncio não significa que a pessoa não entendeu ou não quer responder.',
        'Contato visual pode ser desconfortável. Muitas pessoas prestam mais atenção quando não precisam olhar nos olhos.',
      ],
      exemplos: [
        'Esperar alguns segundos depois de uma pergunta, sem repetir com outras palavras logo em seguida.',
        'Oferecer escolhas visuais (“suco ou água?” com duas figuras) para quem se comunica melhor assim.',
        'Mandar uma mensagem escrita em vez de ligar, quando a pessoa prefere.',
      ],
      orientacoes: [
        'Use frases curtas e concretas; evite ironias, metáforas e duplo sentido quando a clareza for importante.',
        'Dê tempo para a resposta e aceite respostas em qualquer formato.',
        'Não exija contato visual como prova de atenção.',
        'Respeite o recurso de comunicação da pessoa: ele é a voz dela. Não tire nem esconda.',
        'Quando não entender, diga com calma e peça para mostrar de outro jeito.',
      ],
      fontes: [313, 506, 315, 674],
      relacionados: { conhecimento: ['caracteristicas-do-espectro', 'inclusao-escolar'], situacoes: ['dificuldade-de-comunicacao', 'interacao-com-outras-pessoas'], ferramentas: ['comunicacao', 'precisando', 'simulador'] },
      palavras: 'fala não verbal caa comunicação alternativa aumentativa pecs prancha figuras contato visual tempo de resposta',
    },
    {
      id: 'sensibilidades-sensoriais', titulo: 'Sensibilidades sensoriais', grupo: 'dia-a-dia', publicos: ['todos', 'familia', 'educador'],
      resumo: 'Sons, luzes, cheiros, texturas e toques podem ser sentidos com muito mais (ou menos) intensidade.',
      intro: 'Muitas pessoas autistas processam os estímulos dos sentidos de forma diferente. O que é um ruído de fundo para uns pode ser doloroso para outros.',
      explicacao: [
        'Hipersensibilidade é quando o estímulo parece forte demais: o barulho do shopping, a luz fluorescente, o cheiro de perfume, a costura da meia. Hipossensibilidade é o contrário: a pessoa sente menos e pode buscar estímulos, como apertar, girar ou tocar objetos.',
        'Além dos cinco sentidos conhecidos, há o equilíbrio e a noção do próprio corpo no espaço, e a interocepção — perceber sinais internos, como fome, sede, cansaço, dor e vontade de ir ao banheiro.',
        'Quando os estímulos se acumulam, pode acontecer uma sobrecarga sensorial. A pessoa pode ficar irritada, querer sair, cobrir os ouvidos, parar de falar ou ter uma crise. Isso é uma reação a um ambiente difícil, não “manha”.',
        'Pequenas adaptações ajudam muito: abafadores de ruído, óculos escuros, roupas sem etiqueta, pausas em lugar calmo, luz mais baixa e aviso antes de barulhos previsíveis.',
      ],
      exemplos: [
        'Usar fones com cancelamento de ruído no supermercado.',
        'Escolher um lugar no canto da sala de aula, longe da porta e da janela.',
        'Combinar com a família um sinal para sair de uma festa quando o barulho ficar demais.',
      ],
      orientacoes: [
        'Leve a sério quando a pessoa disser que um estímulo incomoda, mesmo que você não perceba nada.',
        'Pergunte quais estímulos ajudam e quais atrapalham, e anote em um perfil sensorial.',
        'Não force a exposição a estímulos que causam sofrimento.',
        'Permita objetos e movimentos que ajudam a regular, quando forem seguros.',
      ],
      fontes: [317, 320, 509, 645],
      relacionados: { conhecimento: ['comportamentos-e-interesses', 'rotina-e-previsibilidade'], situacoes: ['sobrecarga-sensorial', 'ambientes-barulhentos', 'alimentacao-e-sensibilidades'], ferramentas: ['ambiente', 'respiracao', 'crise'] },
      palavras: 'sensorial hipersensibilidade hipossensibilidade barulho som luz textura toque cheiro interocepção abafador sobrecarga',
    },
    {
      id: 'comportamentos-e-interesses', titulo: 'Comportamentos e interesses', grupo: 'dia-a-dia', publicos: ['todos', 'familia', 'educador'],
      resumo: 'Movimentos repetitivos, interesses intensos e crises: o que podem significar e como apoiar.',
      intro: 'Alguns comportamentos de pessoas autistas são mal interpretados. Entender a função de cada um ajuda a apoiar em vez de punir.',
      explicacao: [
        'Movimentos repetitivos (também chamados de “stims” ou estereotipias), como balançar o corpo, mexer as mãos ou repetir sons, geralmente ajudam a pessoa a se acalmar, se concentrar ou expressar emoções. Em geral, só é preciso intervir quando causam machucado.',
        'Interesses intensos são fonte de alegria, conforto e aprendizado. Eles podem servir de ponte para ensinar outros conteúdos, fazer amizades e até construir uma carreira.',
        'Crises não são birra. No meltdown, a pessoa perde temporariamente o controle diante de uma sobrecarga (pode chorar, gritar, se debater). No shutdown, ela “desliga”: para de responder, fica imóvel ou em silêncio. Nos dois casos, o mais importante é segurança, calma e menos estímulos.',
        'Comportamentos difíceis costumam ter um motivo: dor, cansaço, fome, ambiente sobrecarregado, mudança inesperada, dificuldade de se comunicar. Procurar esse motivo é mais útil do que só reagir ao comportamento.',
      ],
      exemplos: [
        'Um aluno que balança a perna durante a prova está, muitas vezes, se ajudando a manter a atenção.',
        'Usar o interesse por trens para ensinar matemática com horários e distâncias.',
        'Depois de um dia cheio, a pessoa para de falar e precisa ficar em silêncio no quarto — um shutdown.',
      ],
      orientacoes: [
        'Não ridicularize nem proíba movimentos que não causam dano.',
        'Durante uma crise, fale pouco, reduza estímulos, garanta segurança e espere. Explicações ficam para depois.',
        'Depois que passar, pense junto (quando a pessoa puder) no que levou à crise e no que pode ajudar da próxima vez.',
        'Valorize os interesses: pergunte sobre eles e use-os como ponte.',
      ],
      fontes: [252, 318, 28, 206],
      relacionados: { conhecimento: ['sensibilidades-sensoriais', 'rotina-e-previsibilidade'], situacoes: ['sobrecarga-sensorial', 'precisa-de-espaco'], ferramentas: ['crise', 'kit'] },
      palavras: 'stim estereotipia movimento repetitivo hiperfoco interesse crise meltdown shutdown birra comportamento',
    },
    {
      id: 'rotina-e-previsibilidade', titulo: 'Rotina e previsibilidade', grupo: 'dia-a-dia', publicos: ['todos', 'familia', 'educador'],
      resumo: 'Saber o que vem a seguir reduz a ansiedade. Rotinas visuais e avisos antecipados ajudam muito.',
      intro: 'Para muitas pessoas autistas, previsibilidade é segurança. Quando o dia segue um roteiro conhecido, sobra energia para aprender, trabalhar e conviver.',
      explicacao: [
        'Mudanças inesperadas podem causar muita ansiedade, mesmo quando parecem pequenas para os outros: um caminho diferente, um professor substituto, um passeio cancelado.',
        'Rotinas visuais (com figuras, palavras ou horários) mostram a sequência das atividades e permitem que a pessoa acompanhe o que já fez e o que falta. Elas podem ser simples, com poucos passos.',
        'Transições — terminar uma atividade e começar outra — também podem ser difíceis. Avisar com antecedência (“daqui a 5 minutos vamos guardar”) e usar sinais visuais de tempo ajuda.',
        'Previsibilidade não significa rigidez total. Uma boa rotina pode incluir “momentos de surpresa” combinados e um plano para quando algo mudar.',
      ],
      exemplos: [
        'Um quadro na porta da geladeira com as etapas da manhã.',
        'Avisar no dia anterior que a consulta mudou de horário, explicando o que continua igual.',
        'Usar um cronômetro visual para mostrar quanto tempo falta para o fim do recreio.',
      ],
      orientacoes: [
        'Monte a rotina junto com a pessoa, com o tipo de apoio visual que funciona para ela.',
        'Antecipe mudanças sempre que possível, explicando o que muda e o que fica igual.',
        'Quando uma mudança for inevitável, dê tempo e ofereça algo previsível no meio do imprevisto.',
        'Revise a rotina de tempos em tempos para que ela continue ajudando.',
      ],
      fontes: [323, 211, 205, 616],
      relacionados: { conhecimento: ['autonomia', 'sensibilidades-sensoriais'], situacoes: ['mudancas-inesperadas'], ferramentas: ['rotina', 'agora', 'mudanca'] },
      palavras: 'rotina visual previsibilidade agenda quadro transição mudança antecipar cronograma',
    },
    {
      id: 'autonomia', titulo: 'Autonomia', grupo: 'dia-a-dia', publicos: ['todos', 'familia', 'educador', 'autista'],
      resumo: 'Fazer escolhas e cuidar de si, com o apoio necessário — sem que outros decidam tudo pela pessoa.',
      intro: 'Autonomia não é fazer tudo sozinho. É ter voz sobre a própria vida, fazer escolhas e contar com apoio quando precisa.',
      explicacao: [
        'Toda pessoa autista, inclusive quem precisa de muito apoio, pode participar das decisões sobre si mesma — do que vestir até onde estudar ou trabalhar —, de acordo com suas possibilidades.',
        'Habilidades do dia a dia (higiene, alimentação, organização, uso de dinheiro, transporte) podem ser ensinadas em pequenos passos, com apoios visuais e prática em situações reais.',
        'Fazer pela pessoa o que ela já consegue fazer, mesmo devagar, pode diminuir a confiança e a independência. O apoio ideal é “o mínimo necessário”, retirado aos poucos.',
        'Na adolescência e na vida adulta, autonomia também envolve saber explicar as próprias necessidades (autodefesa ou autoadvocacia) e conhecer os próprios direitos.',
      ],
      exemplos: [
        'Oferecer duas opções de roupa em vez de escolher sozinho.',
        'Dividir “arrumar a mochila” em etapas com figuras, até a pessoa fazer sem ajuda.',
        'Ensaiar como pedir uma pausa ao professor ou ao chefe.',
      ],
      orientacoes: [
        'Pergunte antes de ajudar: “quer ajuda ou prefere tentar?”.',
        'Dê tempo para a pessoa fazer do jeito dela.',
        'Use apoios visuais e diminua a ajuda gradualmente.',
        'Inclua a pessoa nas conversas sobre ela, inclusive em consultas e reuniões escolares.',
      ],
      fontes: [347, 125, 410, 644],
      relacionados: { conhecimento: ['necessidades-de-apoio', 'adolescencia-e-vida-adulta'], situacoes: ['ajudar-sem-invadir'], ferramentas: ['rotina', 'agora'] },
      palavras: 'autonomia independência escolha autodefesa autoadvocacia habilidades vida diária tarefas',
    },
    {
      id: 'inclusao-escolar', titulo: 'Inclusão escolar', grupo: 'inclusao', publicos: ['educador', 'familia'],
      resumo: 'Matrícula garantida, adaptações, AEE e um plano individual: como a escola pode incluir de verdade.',
      intro: 'Toda criança e todo adolescente autista tem direito de estudar em escola comum, aprendendo junto com os colegas, com os apoios de que precisa.',
      explicacao: [
        'No Brasil, a lei proíbe que a escola recuse a matrícula de estudantes autistas, e as escolas particulares não podem cobrar valores adicionais por isso. Quando comprovada a necessidade, o estudante tem direito a acompanhante especializado em sala.',
        'O Atendimento Educacional Especializado (AEE) complementa o ensino comum, geralmente em salas de recursos, e ajuda a identificar barreiras e recursos de acessibilidade.',
        'Um plano individual (como o Plano Educacional Individualizado, PEI) registra objetivos, adaptações e formas de avaliação pensadas para aquele estudante, construído com a família e, quando possível, com o próprio aluno.',
        'Adaptações comuns: avisar mudanças com antecedência, instruções curtas e por escrito, rotina visual da aula, lugar calmo para pausas, mais tempo nas provas, avaliação em outros formatos e combinados claros para o recreio.',
      ],
      exemplos: [
        'Mostrar no quadro a sequência da aula: chamada, explicação, exercício, intervalo.',
        'Permitir que o aluno responda a prova oralmente ou digitando.',
        'Criar um “cantinho da calma” acessível a qualquer estudante.',
      ],
      orientacoes: [
        'Converse com a família e com o estudante sobre o que ajuda e o que atrapalha.',
        'Planeje com a equipe (professor, AEE, coordenação) e registre o combinado.',
        'Trabalhe a turma: inclusão envolve todos os colegas, não só o aluno autista.',
        'Avalie o progresso do estudante em relação a ele mesmo, e não só em comparação com a turma.',
      ],
      fontes: [334, 338, 130, 336],
      relacionados: { conhecimento: ['direitos-e-acessibilidade', 'comunicacao-e-interacao'], situacoes: ['dificuldades-na-escola'], ferramentas: ['apoio', 'rotina'] },
      palavras: 'escola matrícula aee pei plano educacional individualizado acompanhante professor sala de recursos adaptação prova',
    },
    {
      id: 'inclusao-no-trabalho', titulo: 'Inclusão no trabalho', grupo: 'inclusao', publicos: ['trabalho', 'autista'],
      resumo: 'Processos seletivos acessíveis, ajustes simples no ambiente e comunicação clara fazem a diferença.',
      intro: 'Pessoas autistas trabalham em muitas áreas. Muitas vezes, o que impede a inclusão não é a capacidade, mas barreiras no processo seletivo e no ambiente.',
      explicacao: [
        'Entrevistas tradicionais valorizam conversa informal, contato visual e respostas rápidas — o que pode prejudicar candidatos autistas competentes. Testes práticos, perguntas por escrito e informações antecipadas sobre a seleção tornam o processo mais justo.',
        'A Lei Brasileira de Inclusão prevê adaptações razoáveis: ajustes que permitem à pessoa com deficiência trabalhar em igualdade de condições. Para fins legais, a pessoa autista é considerada pessoa com deficiência, o que inclui a reserva de vagas prevista em lei para empresas maiores.',
        'Ajustes simples costumam ajudar: instruções por escrito, prioridades claras, lugar mais silencioso, uso de fones, horários previsíveis, reuniões com pauta e uma pessoa de referência para dúvidas.',
        'Contar ou não sobre o diagnóstico é uma decisão pessoal. Quem conta pode pedir ajustes formalmente; quem não conta pode, ainda assim, pedir mudanças concretas no ambiente.',
      ],
      exemplos: [
        'Enviar as perguntas da entrevista com antecedência.',
        'Combinar que mudanças de tarefa sejam avisadas por mensagem, com o prazo.',
        'Oferecer a opção de trabalhar em um canto mais calmo do escritório.',
      ],
      orientacoes: [
        'Pergunte à pessoa quais ajustes ajudam; muitos custam pouco ou nada.',
        'Dê feedback direto e específico, sem indiretas.',
        'Informe a equipe sobre inclusão de forma geral, sem expor o diagnóstico de ninguém.',
        'Valorize as habilidades e ajuste as tarefas ao perfil da pessoa.',
      ],
      fontes: [637, 344, 346, 512],
      relacionados: { conhecimento: ['direitos-e-acessibilidade', 'adolescencia-e-vida-adulta'], situacoes: ['interacao-com-outras-pessoas', 'ambientes-barulhentos'], ferramentas: ['biblioteca'] },
      palavras: 'trabalho emprego empresa entrevista seleção cota adaptação razoável carreira chefe colegas',
    },
    {
      id: 'familia-e-convivencia', titulo: 'Família e convivência', grupo: 'vida', publicos: ['familia'],
      resumo: 'Acolher, se informar, dividir o cuidado e cuidar também de quem cuida.',
      intro: 'A família é, muitas vezes, a principal rede de apoio de uma pessoa autista. Para cuidar bem, quem cuida também precisa de informação, descanso e apoio.',
      explicacao: [
        'Receber um diagnóstico pode trazer alívio, dúvidas e preocupações. É comum precisar de tempo para entender. Informação de qualidade e contato com outras famílias costumam ajudar.',
        'Irmãos, avós e outros familiares também precisam entender o que é o autismo, para que a convivência seja respeitosa e ninguém se sinta deixado de lado.',
        'Dividir as tarefas de cuidado, buscar a rede de saúde e de assistência social e reservar momentos de descanso não é egoísmo: é o que torna o cuidado possível a longo prazo.',
        'Brincar e conviver do jeito da pessoa — entrando nos interesses dela — fortalece o vínculo e abre caminhos para a comunicação.',
      ],
      exemplos: [
        'Explicar para o irmão mais novo, com palavras simples, por que o irmão autista precisa de silêncio às vezes.',
        'Combinar um rodízio entre familiares para que a pessoa cuidadora principal tenha uma tarde livre.',
        'Participar de um grupo de apoio de famílias na cidade ou online.',
      ],
      orientacoes: [
        'Procure informação em fontes confiáveis e desconfie de promessas de “cura”.',
        'Converse com a família ampliada sobre como apoiar.',
        'Busque apoio na UBS, no CRAS e em associações locais.',
        'Cuide da sua saúde física e emocional — peça ajuda quando estiver sobrecarregado.',
      ],
      fontes: [405, 311, 515, 309],
      relacionados: { conhecimento: ['autonomia', 'necessidades-de-apoio'], situacoes: ['eventos-e-festas', 'mudancas-inesperadas'], ferramentas: ['apoio', 'kit'] },
      palavras: 'família pais mães irmãos avós cuidador sobrecarga rede de apoio diagnóstico grupo de apoio convivência',
    },
    {
      id: 'adolescencia-e-vida-adulta', titulo: 'Adolescência e vida adulta', grupo: 'vida', publicos: ['autista', 'familia', 'todos'],
      resumo: 'Mudanças do corpo, amizades, estudos, trabalho, diagnóstico tardio e a construção da independência.',
      intro: 'O autismo não acaba na infância. Adolescentes e adultos autistas vivem desafios e conquistas próprios de cada fase.',
      explicacao: [
        'Na adolescência, mudanças no corpo, nas relações e nas expectativas da escola podem gerar ansiedade. Falar sobre puberdade, sexualidade e consentimento com clareza e antecedência ajuda a pessoa a se proteger e a entender o que está acontecendo.',
        'Amizades e relacionamentos podem acontecer de muitas formas: com poucos amigos, por interesses em comum, online. O importante é que sejam respeitosos e escolhidos pela pessoa.',
        'A transição para a vida adulta envolve decisões sobre estudo, trabalho, moradia e finanças. Planejar com antecedência, com a participação da pessoa, facilita esse caminho.',
        'Muitos adultos descobrem o autismo tardiamente. O diagnóstico pode trazer compreensão sobre a própria história e acesso a direitos e apoios.',
      ],
      exemplos: [
        'Um adolescente que prefere conversar com amigos por mensagens sobre jogos.',
        'Uma jovem que pede ajustes na faculdade, como fazer provas em sala separada.',
        'Um adulto que, depois do diagnóstico, passa a organizar a semana com pausas para recuperar energia.',
      ],
      orientacoes: [
        'Converse sobre o corpo e a sexualidade de forma direta e adequada à idade.',
        'Inclua o jovem em todas as decisões sobre o futuro dele.',
        'Incentive a pessoa a conhecer e explicar as próprias necessidades.',
        'Lembre que adultos autistas também têm direito a apoio e acompanhamento.',
      ],
      fontes: [129, 668, 410, 414],
      relacionados: { conhecimento: ['autonomia', 'inclusao-no-trabalho', 'diversidade'], situacoes: ['interacao-com-outras-pessoas'], ferramentas: ['biblioteca'] },
      palavras: 'adolescente adolescência puberdade sexualidade adulto vida adulta faculdade universidade diagnóstico tardio amizade namoro',
    },
    {
      id: 'direitos-e-acessibilidade', titulo: 'Direitos e acessibilidade', grupo: 'inclusao', publicos: ['todos', 'familia', 'autista'],
      resumo: 'As principais leis brasileiras, a CIPTEA, o cordão de girassol e onde buscar ajuda.',
      intro: 'Pessoas autistas têm direitos garantidos por lei no Brasil. Conhecer esses direitos ajuda a exigir respeito e acessibilidade.',
      explicacao: [
        'A Lei nº 12.764/2012 (Lei Berenice Piana) instituiu a Política Nacional de Proteção dos Direitos da Pessoa com Transtorno do Espectro Autista e determina que, para todos os efeitos legais, a pessoa autista é considerada pessoa com deficiência.',
        'A Lei Brasileira de Inclusão (Lei nº 13.146/2015) garante acessibilidade, educação inclusiva, adaptações razoáveis e proíbe a discriminação. A Convenção sobre os Direitos das Pessoas com Deficiência tem, no Brasil, força de emenda constitucional.',
        'A Lei nº 13.977/2020 (Lei Romeo Mion) criou a Carteira de Identificação da Pessoa com Transtorno do Espectro Autista (CIPTEA), que facilita o acesso a atendimento prioritário e serviços. A Lei nº 14.624/2023 reconheceu o cordão de fita com desenhos de girassóis como símbolo nacional de identificação de deficiências ocultas (o uso é opcional).',
        'Em caso de desrespeito, é possível buscar a Defensoria Pública, o Ministério Público, conselhos de direitos e, no caso de escolas, a Secretaria de Educação.',
      ],
      exemplos: [
        'Usar a CIPTEA para ter atendimento prioritário em filas.',
        'Pedir à escola o registro das adaptações combinadas.',
        'Procurar a Defensoria quando um plano de saúde nega uma terapia prescrita.',
      ],
      orientacoes: [
        'Guarde documentos importantes (laudos, relatórios, pedidos por escrito).',
        'Faça pedidos por escrito e peça protocolo.',
        'Consulte as leis na fonte oficial (Planalto) e procure orientação jurídica gratuita quando precisar.',
        'Informação sobre direitos não substitui orientação jurídica para casos específicos.',
      ],
      fontes: [27, 330, 218, 329, 403, 131],
      relacionados: { conhecimento: ['inclusao-escolar', 'inclusao-no-trabalho'], situacoes: ['locais-publicos', 'consultas-medicas'], ferramentas: ['biblioteca'] },
      palavras: 'lei direitos berenice piana 12764 lbi 13146 romeo mion ciptea carteira girassol 14624 prioridade defensoria',
    },
    {
      id: 'mitos-e-verdades', titulo: 'Mitos e verdades', grupo: 'entender', publicos: ['todos'],
      resumo: 'Ideias erradas que ainda circulam — e o que a ciência e as pessoas autistas dizem.',
      intro: 'Muitas crenças sobre autismo são falsas e podem prejudicar pessoas autistas e suas famílias. Veja algumas das mais comuns.',
      explicacao: [
        'Mito: “vacinas causam autismo”. Verdade: estudos amplos não encontraram relação entre vacinas e autismo, e a Organização Mundial da Saúde informa que não há evidência dessa ligação.',
        'Mito: “autistas não têm sentimentos nem empatia”. Verdade: pessoas autistas sentem e se importam; às vezes expressam isso de outro jeito ou têm dificuldade de perceber o que o outro sente — o que não é falta de afeto.',
        'Mito: “autismo tem cura” ou “é culpa dos pais”. Verdade: o autismo acompanha a pessoa a vida toda e não é causado pela criação. Apoios e terapias ajudam no desenvolvimento e na qualidade de vida; promessas de cura devem ser vistas com desconfiança.',
        'Mito: “todo autista é gênio” ou “todo autista tem deficiência intelectual”. Verdade: há pessoas autistas com todo tipo de perfil. Generalizar, para cima ou para baixo, apaga a individualidade.',
      ],
      exemplos: [
        'Ouvir “mas ele olha nos olhos, não pode ser autista” — o contato visual varia muito entre pessoas autistas.',
        'Ver um produto vendido como “cura do autismo” — sinal de alerta.',
        'Achar que uma pessoa autista que fala bem “não precisa de apoio”.',
      ],
      orientacoes: [
        'Desconfie de promessas de cura rápida, dietas milagrosas e tratamentos sem comprovação.',
        'Antes de compartilhar uma informação, confira a fonte.',
        'Corrija mitos com gentileza quando ouvir — informação também é inclusão.',
        'Ouça pessoas autistas: elas são as maiores especialistas na própria experiência.',
      ],
      fontes: [300, 577, 662, 591],
      relacionados: { conhecimento: ['o-que-e-autismo', 'diversidade'], situacoes: ['ajudar-sem-invadir'], ferramentas: ['mundo', 'biblioteca'] },
      palavras: 'mito verdade vacina cura culpa dos pais empatia gênio preconceito desinformação fake news',
    },
  ];

  const tema = (id) => TEMAS.find((t) => t.id === id) || null;
  const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
  // Texto de busca de cada tema (título, resumo, palavras-chave e corpo).
  const textoBusca = (t) => fold([t.titulo, t.resumo, t.intro, t.palavras, ...t.explicacao, ...t.exemplos, ...t.orientacoes].join(' '));
  // Busca simples por palavras (todas as palavras com 2+ letras precisam aparecer).
  function buscar(q, lista = TEMAS) {
    const tokens = fold(q).split(/[^a-z0-9]+/).filter((x) => x.length >= 2);
    if (!tokens.length) return lista;
    return lista.filter((t) => { const txt = textoBusca(t); return tokens.every((k) => txt.includes(k)); });
  }
  return { GRUPOS, PUBLICOS, FERRAMENTAS, TEMAS, tema, buscar, textoBusca, fold };
});
