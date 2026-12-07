// ============================================================
// Situações do Cotidiano — "Como agir?" (arquivo único, usado no navegador E no servidor).
//   · Navegador: variável global ConectSituacoes (guias "Como agir" da Central de Conhecimento, Famílias e Educadores, busca global).
//   · Servidor: require() — a Conect IA usa as orientações para explicar situações; a API de progresso valida o id.
// Cada situação tem 7 partes: o que pode estar acontecendo, como perceber sem presumir, como agir, o que evitar,
// frases que podem ajudar, como adaptar o ambiente e quando buscar apoio profissional.
// Orientações gerais e respeitosas: cada pessoa é única, e a melhor fonte é sempre a própria pessoa (ou quem a conhece bem).
// FONTES: ids do catálogo da Biblioteca (js/catalog*.js), com links conferidos. Nenhum link é escrito aqui.
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.ConectSituacoes = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LUGARES = [
    { id: 'qualquer', nome: 'Em qualquer lugar' }, { id: 'casa', nome: 'Em casa' }, { id: 'escola', nome: 'Na escola' },
    { id: 'rua', nome: 'Na rua e em lugares públicos' }, { id: 'saude', nome: 'Na saúde' },
  ];
  const PARTES = [
    { id: 'acontecendo', titulo: 'O que pode estar acontecendo' },
    { id: 'perceber', titulo: 'Como perceber, sem presumir' },
    { id: 'agir', titulo: 'Como agir com respeito' },
    { id: 'evitar', titulo: 'O que evitar' },
    { id: 'frases', titulo: 'Frases que podem ajudar' },
    { id: 'ambiente', titulo: 'Como adaptar o ambiente' },
    { id: 'profissional', titulo: 'Quando buscar apoio profissional' },
  ];
  const SEGURANCA = 'Se houver risco imediato à segurança (ferimento, risco de se machucar, emergência médica), procure ajuda na hora: SAMU 192. Para apoio emocional, o CVV atende pelo 188, 24 horas.';

  const SITUACOES = [
    {
      id: 'sobrecarga-sensorial', titulo: 'Sobrecarga sensorial', lugar: 'qualquer', simbolo: 'silencio',
      resumo: 'Quando sons, luzes, cheiros ou gente demais passam do limite.',
      cena: 'No meio de uma loja cheia, alguém cobre os ouvidos, fecha os olhos e começa a andar de um lado para o outro.',
      acontecendo: 'Os estímulos do ambiente se acumularam e o cérebro não está dando conta de processar tudo. A sensação pode ser de dor, pânico ou de “desligamento”. Não é falta de educação nem drama.',
      perceber: ['Cobrir ouvidos ou olhos, procurar um canto, querer sair.', 'Parar de responder, falar menos ou repetir palavras.', 'Movimentos repetitivos mais intensos, choro, irritação.', 'Cada pessoa tem seus próprios sinais: se você não conhece a pessoa, pergunte de forma simples se ela precisa de algo, em vez de supor.'],
      agir: ['Mantenha a calma e fale pouco, com voz baixa.', 'Ofereça ir para um lugar mais calmo, sem puxar ou tocar sem permissão.', 'Diminua estímulos que estão ao seu alcance: desligar som, apagar uma luz, afastar curiosos.', 'Espere. Recuperar-se leva tempo, às vezes muito mais do que parece.', 'Se a pessoa tiver um recurso (fone, objeto, cartão), facilite o uso.'],
      evitar: ['Fazer muitas perguntas ou dar explicações longas.', 'Tocar, abraçar ou segurar sem permissão.', 'Juntar pessoas em volta ou filmar.', 'Dizer “não é nada”, “para com isso” ou “todo mundo está olhando”.'],
      frases: ['“Você quer ir para um lugar mais calmo?”', '“Estou aqui. Pode demorar o quanto precisar.”', '“Posso desligar o som?”', '“Você pode só apontar ou acenar, se for mais fácil.”'],
      ambiente: ['Ter um lugar tranquilo disponível (sala, canto, carro).', 'Oferecer abafadores, fones ou óculos escuros.', 'Preferir horários mais vazios para lojas e passeios.', 'Avisar antes de barulhos previsíveis (alarme, festa, liquidificador).'],
      profissional: 'Se as sobrecargas forem frequentes, intensas ou limitarem muito o dia a dia, procure a UBS ou a equipe que acompanha a pessoa. Um terapeuta ocupacional pode ajudar a montar um perfil sensorial e estratégias.',
      fontes: [318, 317, 206, 649],
      relacionados: { conhecimento: ['sensibilidades-sensoriais', 'comportamentos-e-interesses'], situacoes: ['ambientes-barulhentos', 'precisa-de-espaco'], ferramentas: ['crise', 'respiracao', 'ambiente'] },
      palavras: 'sobrecarga crise meltdown shutdown barulho luz loja shopping estímulo demais',
    },
    {
      id: 'dificuldade-de-comunicacao', titulo: 'Dificuldade de comunicação', lugar: 'qualquer', simbolo: 'conversar',
      resumo: 'Quando a pessoa não consegue dizer o que precisa — ou você não consegue entender.',
      cena: 'Uma criança puxa a mão do adulto até a cozinha e começa a chorar quando ele não entende o que ela quer.',
      acontecendo: 'A pessoa quer comunicar algo, mas as palavras não vêm, não são suficientes ou não estão sendo entendidas. Isso gera frustração dos dois lados. Em momentos de estresse, até quem fala bem pode perder a fala.',
      perceber: ['Gestos, apontar, levar você até algum lugar.', 'Repetir uma palavra ou frase que parece fora de contexto (pode ter um sentido para a pessoa).', 'Irritação crescente quando não é entendida.', 'Não presuma que a pessoa não entende só porque não fala.'],
      agir: ['Dê tempo e mostre interesse em entender.', 'Ofereça opções concretas: duas figuras, dois objetos, “sim ou não”.', 'Aceite qualquer forma de comunicação: gesto, escrita, figura, aplicativo.', 'Confira se entendeu: “Você quer água, é isso?”.'],
      evitar: ['Falar pela pessoa ou terminar as frases dela.', 'Falar sobre ela na frente dela como se não estivesse ali.', 'Exigir fala ou contato visual para atender um pedido.', 'Desistir de entender e mudar de assunto.'],
      frases: ['“Me mostra?”', '“Você pode apontar.”', '“Isso ou isso?” (mostrando as opções)', '“Desculpe, não entendi. Vamos tentar de outro jeito.”'],
      ambiente: ['Deixar à mão uma prancha ou um aplicativo de comunicação.', 'Usar figuras para escolhas do dia a dia (comida, atividade, lugar).', 'Diminuir barulho e distrações na hora de conversar.'],
      profissional: 'Um fonoaudiólogo pode avaliar a comunicação e indicar recursos de Comunicação Alternativa e Aumentativa. Procure ajuda se a pessoa perder habilidades de fala que já tinha.',
      fontes: [313, 110, 586, 506],
      relacionados: { conhecimento: ['comunicacao-e-interacao'], situacoes: ['interacao-com-outras-pessoas', 'consultas-medicas'], ferramentas: ['comunicacao', 'precisando'] },
      palavras: 'não fala não verbal entender pedido comunicação alternativa caa figuras gesto',
    },
    {
      id: 'mudancas-inesperadas', titulo: 'Mudanças inesperadas na rotina', lugar: 'qualquer', simbolo: 'esperar',
      resumo: 'Plano cancelado, horário diferente, caminho novo: como ajudar a atravessar o imprevisto.',
      cena: 'A professora favorita faltou, e o aluno se recusa a entrar na sala com a professora substituta.',
      acontecendo: 'A previsibilidade ajuda a pessoa a se sentir segura. Quando o plano muda sem aviso, a sensação pode ser de perder o chão, mesmo que a mudança pareça pequena.',
      perceber: ['Perguntar repetidamente sobre o plano original.', 'Recusar-se a seguir, ficar parado ou irritado.', 'Ansiedade visível ou crise.', 'Pergunte o que mais incomoda na mudança: às vezes é um detalhe específico.'],
      agir: ['Explique a mudança de forma clara e curta, dizendo o que muda e o que continua igual.', 'Mostre a nova sequência, de preferência de forma visual.', 'Ofereça algo previsível no meio do imprevisto (um objeto, uma atividade conhecida).', 'Dê tempo para a pessoa se ajustar antes de seguir.'],
      evitar: ['Dizer “não tem nada de mais”.', 'Esconder a mudança até o último segundo, quando é possível avisar antes.', 'Prometer o que não pode cumprir para acalmar.'],
      frases: ['“Hoje vai ser diferente. Primeiro…, depois…”', '“O que continua igual é…”', '“Você quer ver como vai ser?”', '“Tudo bem ficar chateado com a mudança.”'],
      ambiente: ['Manter uma rotina visual que possa ser atualizada.', 'Combinar um “plano B” para situações comuns (chuva, atraso, feriado).', 'Avisar mudanças conhecidas com antecedência.'],
      profissional: 'Se a dificuldade com mudanças impede atividades importantes ou causa sofrimento intenso e frequente, converse com a equipe de saúde que acompanha a pessoa.',
      fontes: [211, 323, 208, 616],
      relacionados: { conhecimento: ['rotina-e-previsibilidade'], situacoes: ['dificuldades-na-escola'], ferramentas: ['mudanca', 'rotina', 'agora'] },
      palavras: 'mudança imprevisto rotina plano cancelado horário substituto transição ansiedade',
    },
    {
      id: 'ambientes-barulhentos', titulo: 'Ambientes barulhentos', lugar: 'rua', simbolo: 'silencio',
      resumo: 'Restaurantes, festas, transporte, refeitório: como tornar o barulho mais suportável.',
      cena: 'No refeitório da escola, um estudante come muito rápido, de cabeça baixa, e sai antes de todos.',
      acontecendo: 'O barulho pode ser fisicamente desconfortável ou doloroso, e dificulta entender o que as pessoas falam. Ficar num lugar barulhento por muito tempo consome muita energia.',
      perceber: ['Evitar ou sair rápido de certos lugares.', 'Tapar os ouvidos, usar capuz, ficar perto da saída.', 'Ficar mais irritado ou cansado depois.', 'Pergunte: “o barulho daqui te incomoda?”.'],
      agir: ['Ofereça um lugar mais afastado ou um horário mais calmo.', 'Facilite o uso de fones ou abafadores.', 'Combine pausas fora do ambiente.', 'Fale de frente e mais perto, em vez de gritar.'],
      evitar: ['Insistir para a pessoa “se acostumar”.', 'Retirar fones ou abafadores sem combinar.', 'Fazer conversas importantes no meio do barulho.'],
      frases: ['“Quer sentar num lugar mais tranquilo?”', '“Podemos sair um pouco e voltar depois.”', '“Seu fone está liberado aqui.”'],
      ambiente: ['Mesa no canto, longe de caixas de som e da cozinha.', 'Horários alternativos (refeitório antes do horário de pico, por exemplo).', 'Materiais que absorvem som (tapetes, cortinas) em salas de uso diário.'],
      profissional: 'Se a sensibilidade a sons for intensa, um terapeuta ocupacional ou um fonoaudiólogo (audiologia) pode avaliar e orientar.',
      fontes: [319, 645, 510, 120],
      relacionados: { conhecimento: ['sensibilidades-sensoriais'], situacoes: ['sobrecarga-sensorial', 'eventos-e-festas'], ferramentas: ['ambiente', 'respiracao'] },
      palavras: 'barulho som ruído restaurante refeitório transporte fone abafador audição',
    },
    {
      id: 'dificuldades-na-escola', titulo: 'Dificuldades na escola', lugar: 'escola', simbolo: 'escola',
      resumo: 'Recusa em ir, crises em sala, dificuldade com tarefas ou com colegas.',
      cena: 'Todas as manhãs, uma menina diz que está com dor de barriga e pede para não ir à escola.',
      acontecendo: 'A escola reúne muitos desafios ao mesmo tempo: barulho, regras sociais, mudanças, exigências de desempenho. Recusa ou crises costumam indicar que algo no ambiente está pesado demais — ou que há conflitos, como bullying.',
      perceber: ['Queixas físicas antes da escola, choro, insônia.', 'Crises depois da aula (a pessoa “segura” o dia todo e desaba em casa).', 'Isolamento, notas caindo, relatos de conflito.', 'Converse com calma, com perguntas concretas (“o que foi mais difícil hoje?”).'],
      agir: ['Leve a sério e investigue junto com a escola.', 'Identifique os momentos mais difíceis (recreio, troca de sala, provas, refeitório).', 'Combine adaptações por escrito e um ponto de contato na escola.', 'Verifique se há bullying e exija providências.'],
      evitar: ['Tratar como preguiça ou manha.', 'Punir a pessoa pela crise.', 'Expor o aluno diante da turma.'],
      frases: ['“O que deixaria a escola mais fácil para você?”', '“Vamos pensar juntos num plano para o recreio.”', '“Você não está encrencado. Quero entender.”'],
      ambiente: ['Rotina visual da aula e aviso de mudanças.', 'Lugar e tempo para pausas.', 'Avaliações em formatos alternativos e tempo extra.', 'Um adulto de referência na escola.'],
      profissional: 'Converse com a coordenação, o AEE e a equipe de saúde. Se houver sofrimento intenso, recusa prolongada ou sinais de ansiedade e depressão, busque avaliação psicológica.',
      fontes: [338, 342, 130, 587],
      relacionados: { conhecimento: ['inclusao-escolar', 'direitos-e-acessibilidade'], situacoes: ['mudancas-inesperadas', 'interacao-com-outras-pessoas'], ferramentas: ['apoio', 'rotina'] },
      palavras: 'escola aula recusa bullying professor recreio prova colega aee',
    },
    {
      id: 'locais-publicos', titulo: 'Dificuldades em locais públicos', lugar: 'rua', simbolo: 'onibus',
      resumo: 'Filas, transporte, mercado e olhares de estranhos.',
      cena: 'Numa fila longa do banco, um jovem autista começa a balançar o corpo e a falar alto, e as pessoas em volta começam a olhar.',
      acontecendo: 'Lugares públicos combinam espera, barulho, gente e regras não ditas. Além disso, a pessoa pode ser julgada por comportamentos que a ajudam a se regular.',
      perceber: ['Inquietação crescente em filas ou esperas.', 'Busca por saída ou por um lugar mais vazio.', 'Se você é um desconhecido: observe à distância e, se fizer sentido, ofereça ajuda de forma simples, aceitando um “não”.'],
      agir: ['Use o direito ao atendimento prioritário quando aplicável (a CIPTEA facilita).', 'Planeje horários mais vazios e leve itens de conforto.', 'Se for acompanhante, explique brevemente a terceiros quando necessário, sem expor detalhes.', 'Se for um desconhecido: não julgue, não filme, ofereça ajuda só se parecer útil.'],
      evitar: ['Encarar, comentar ou dar “conselhos” à família.', 'Filmar ou postar.', 'Chamar segurança por um comportamento que não oferece risco.'],
      frases: ['“Posso ajudar em algo?” (e aceitar a resposta)', '“Tem um lugar mais calmo ali.”', 'Para acompanhantes: “Ele é autista e precisa de um minuto, obrigado pela compreensão.”'],
      ambiente: ['Filas preferenciais e sinalização clara.', 'Horários com menos estímulos (“hora silenciosa”) em lojas.', 'Equipes treinadas para atender pessoas autistas.'],
      profissional: 'Se sair de casa ficou muito difícil, converse com a equipe de saúde para planejar estratégias graduais e respeitosas.',
      fontes: [218, 329, 134, 333],
      relacionados: { conhecimento: ['direitos-e-acessibilidade', 'sensibilidades-sensoriais'], situacoes: ['sobrecarga-sensorial', 'ambientes-barulhentos'], ferramentas: ['precisando', 'kit'] },
      palavras: 'fila mercado banco transporte ônibus rua prioridade ciptea girassol estranhos olhares',
    },
    {
      id: 'consultas-medicas', titulo: 'Consultas médicas e odontológicas', lugar: 'saude', simbolo: 'remedio',
      resumo: 'Espera, exame, toque e barulho de equipamentos: como preparar e adaptar.',
      cena: 'Na sala de espera do dentista, o barulho do motor faz uma criança se esconder embaixo da cadeira.',
      acontecendo: 'Consultas envolvem lugar novo, espera, cheiros fortes, toque e procedimentos que podem incomodar. A pessoa pode também ter dificuldade de explicar sintomas e dor.',
      perceber: ['Ansiedade antes da consulta, recusa em entrar.', 'Reação forte ao toque, a luzes ou a sons de equipamentos.', 'Dificuldade em dizer onde dói: observe mudanças de comportamento e use recursos visuais.'],
      agir: ['Prepare antes: mostre fotos do lugar, explique a sequência e o que será feito.', 'Avise a equipe sobre as necessidades da pessoa e peça o primeiro horário ou espera em lugar calmo.', 'Peça ao profissional para explicar antes de tocar e mostrar os instrumentos.', 'Use uma escala visual de dor ou figuras para a pessoa indicar o que sente.'],
      evitar: ['Surpresas: procedimentos sem aviso.', 'Conversar só com o acompanhante, ignorando a pessoa.', 'Contenção física sem necessidade real de segurança.'],
      frases: ['“Primeiro o médico vai olhar, depois vai ouvir com o aparelho.”', '“Pode me mostrar onde dói?”', '“Se quiser parar, levante a mão.”'],
      ambiente: ['Espera em sala separada ou no carro, com aviso por mensagem.', 'Luz mais baixa e menos barulho quando possível.', 'Tempo maior de consulta.'],
      profissional: 'Converse com a equipe de saúde sobre adaptações. Em situações de emergência, ligue para o SAMU (192). Mudanças súbitas de comportamento podem indicar dor ou problema de saúde e merecem avaliação.',
      fontes: [135, 411, 585, 332],
      relacionados: { conhecimento: ['necessidades-de-apoio', 'comunicacao-e-interacao'], situacoes: ['dificuldade-de-comunicacao', 'mudancas-inesperadas'], ferramentas: ['mudanca', 'comunicacao'] },
      palavras: 'médico consulta dentista exame hospital vacina dor sus espera procedimento',
    },
    {
      id: 'eventos-e-festas', titulo: 'Eventos e festas', lugar: 'qualquer', simbolo: 'musica',
      resumo: 'Aniversários, casamentos, festas da escola: como participar do jeito possível.',
      cena: 'Na festa de aniversário da prima, um menino fica no carro com fones de ouvido enquanto todos cantam parabéns.',
      acontecendo: 'Festas costumam ter barulho, muita gente, horários imprevisíveis e expectativas sociais (cumprimentar, abraçar, conversar). Participar pode ser bom, mas cansa muito.',
      perceber: ['Ansiedade antes do evento.', 'Busca por lugares vazios durante a festa.', 'Cansaço intenso ou crise depois.', 'Pergunte com antecedência como a pessoa gostaria de participar.'],
      agir: ['Antecipe: quem vai estar, quanto tempo dura, o que vai acontecer.', 'Combine um sinal para pausa ou saída, e um lugar calmo.', 'Aceite participações parciais: chegar depois, sair antes, não cantar parabéns.', 'Leve itens de conforto e comida que a pessoa aceita.'],
      evitar: ['Obrigar a cumprimentar ou abraçar todo mundo.', 'Ficar até o fim “porque é feio sair cedo”.', 'Comentar na frente da pessoa que ela “não aproveita”.'],
      frases: ['“Se ficar demais, é só me mostrar o sinal.”', '“Você pode cumprimentar com um aceno.”', '“Vamos ficar uma hora e depois ir para casa.”'],
      ambiente: ['Um cômodo silencioso disponível.', 'Programação combinada e previsível.', 'Volume moderado e menos luzes piscando.'],
      profissional: 'Se eventos sociais geram sofrimento constante e isolamento, um psicólogo pode ajudar a encontrar formas confortáveis de participação.',
      fontes: [650, 645, 123, 317],
      relacionados: { conhecimento: ['sensibilidades-sensoriais', 'familia-e-convivencia'], situacoes: ['ambientes-barulhentos', 'interacao-com-outras-pessoas'], ferramentas: ['precisando', 'kit'] },
      palavras: 'festa aniversário casamento evento parabéns família reunião música multidão',
    },
    {
      id: 'alimentacao-e-sensibilidades', titulo: 'Alimentação e sensibilidades', lugar: 'casa', simbolo: 'comer',
      resumo: 'Seletividade alimentar, texturas e cheiros: além do “não quer comer”.',
      cena: 'Um adolescente só come alimentos de cor clara e fica nauseado com o cheiro de peixe na mesa.',
      acontecendo: 'Texturas, cheiros, cores e temperaturas podem causar desconforto real. Comer alimentos novos pode ser assustador. Em muitos casos, não é escolha nem birra.',
      perceber: ['Aceitar poucos alimentos, sempre os mesmos.', 'Ânsia ou nojo intenso com certos cheiros e texturas.', 'Preferência por alimentos separados no prato.', 'Observe padrões (textura, cor, marca) e converse sobre eles.'],
      agir: ['Mantenha alimentos seguros sempre presentes em cada refeição.', 'Apresente novidades aos poucos, sem obrigação de comer.', 'Respeite a separação dos alimentos no prato.', 'Faça das refeições um momento tranquilo.'],
      evitar: ['Forçar, chantagear ou punir.', 'Esconder alimentos dentro de outros.', 'Comentários sobre o prato da pessoa na frente dos outros.'],
      frases: ['“Você pode só cheirar, se quiser.”', '“Seu prato de sempre está aqui.”', '“Tudo bem não comer isso hoje.”'],
      ambiente: ['Ambiente de refeição calmo, com menos cheiros fortes.', 'Talheres e pratos de que a pessoa gosta.', 'Lugar à mesa mais afastado da cozinha.'],
      profissional: 'Procure avaliação se houver perda de peso, falta de energia, poucos alimentos aceitos (muito restrito) ou sofrimento grande nas refeições. Nutricionista, terapeuta ocupacional e fonoaudiólogo podem ajudar.',
      fontes: [103, 104, 322, 605],
      relacionados: { conhecimento: ['sensibilidades-sensoriais'], situacoes: ['eventos-e-festas'], ferramentas: ['comunicacao'] },
      palavras: 'comida alimentação seletividade textura cheiro refeição nutrição peso',
    },
    {
      id: 'interacao-com-outras-pessoas', titulo: 'Interação com outras pessoas', lugar: 'qualquer', simbolo: 'pessoa',
      resumo: 'Conversas, amizades, mal-entendidos e regras sociais que ninguém explica.',
      cena: 'No trabalho, um colega autista responde de forma muito direta a uma sugestão, e o grupo fica constrangido.',
      acontecendo: 'Muitas regras sociais não são ditas, e pessoas autistas podem interpretá-las de outro jeito. Ao mesmo tempo, pessoas não autistas também interpretam mal a comunicação autista. O mal-entendido costuma ser dos dois lados.',
      perceber: ['Respostas literais ou muito diretas.', 'Dificuldade em entrar ou sair de conversas em grupo.', 'Preferência por conversar sobre temas de interesse.', 'Não suponha intenção: pergunte o que a pessoa quis dizer.'],
      agir: ['Seja claro e direto, sem indiretas.', 'Explique regras implícitas quando for útil, com respeito.', 'Valorize as formas de interação da pessoa (por interesse, por mensagem, em grupos pequenos).', 'Intervenha se houver exclusão ou deboche.'],
      evitar: ['Interpretar franqueza como grosseria.', 'Rir de respostas literais.', 'Forçar participação em todas as interações.'],
      frases: ['“Quando eu disse X, eu quis dizer Y.”', '“Você quer participar ou prefere só ouvir?”', '“Me conta mais sobre isso que você gosta.”'],
      ambiente: ['Grupos menores e atividades com tema definido.', 'Pautas e combinados escritos em reuniões.', 'Espaços para interação por interesses (clubes, jogos).'],
      profissional: 'Se houver isolamento, sofrimento ou bullying persistente, um psicólogo pode ajudar. Grupos de pessoas autistas também podem ser bons lugares de troca.',
      fontes: [559, 714, 625, 630],
      relacionados: { conhecimento: ['comunicacao-e-interacao', 'inclusao-no-trabalho'], situacoes: ['dificuldade-de-comunicacao'], ferramentas: ['simulador', 'mundo'] },
      palavras: 'amizade conversa social colega grupo regra implícita ironia literal bullying',
    },
    {
      id: 'precisa-de-espaco', titulo: 'Quando a pessoa precisa de espaço', lugar: 'qualquer', simbolo: 'sozinho',
      resumo: 'Ficar sozinha, em silêncio, sem conversa: um pedido que merece respeito.',
      cena: 'Depois de chegar do trabalho, uma mulher autista vai direto para o quarto e não quer conversar por uma hora.',
      acontecendo: 'Interação, barulho e adaptação gastam energia. Um tempo sozinha é uma forma de recuperar — não é rejeição nem falta de afeto.',
      perceber: ['Ir para um lugar isolado, colocar fones, responder pouco.', 'Pedir para não ser incomodada, às vezes com poucas palavras.', 'Se não tiver certeza, pergunte uma vez, de forma simples, e respeite a resposta.'],
      agir: ['Respeite o pedido e combine como a pessoa avisa que já está pronta.', 'Garanta que ela está segura e tem o que precisa (água, comida, banheiro).', 'Combine com a família ou a equipe um “lugar de pausa”.'],
      evitar: ['Insistir em conversar “para resolver”.', 'Levar para o lado pessoal.', 'Entrar no espaço da pessoa sem aviso.'],
      frases: ['“Tudo bem. Estou por aqui quando quiser.”', '“Quer que eu bata na porta daqui a meia hora?”', '“Pode me mandar uma mensagem quando estiver pronta.”'],
      ambiente: ['Um canto ou cômodo de pausa em casa, na escola e no trabalho.', 'Sinal combinado (um cartão, uma cor, uma mensagem) para pedir espaço.'],
      profissional: 'Isolamento total e prolongado, perda de interesse em tudo ou mudanças bruscas de humor podem indicar sofrimento emocional: procure apoio psicológico. Em risco imediato, ligue 192 ou 188 (CVV).',
      fontes: [615, 327, 644, 318],
      relacionados: { conhecimento: ['comportamentos-e-interesses', 'diversidade'], situacoes: ['sobrecarga-sensorial'], ferramentas: ['precisando', 'comunicacao'] },
      palavras: 'espaço sozinho silêncio pausa isolar recuperar energia cansaço social burnout',
    },
    {
      id: 'ajudar-sem-invadir', titulo: 'Como oferecer ajuda sem invadir a autonomia', lugar: 'qualquer', simbolo: 'ajuda',
      resumo: 'Perguntar antes, ajudar no que a pessoa pede e aceitar um “não”.',
      cena: 'Um adulto vê uma jovem autista demorando para pagar no caixa e, querendo ajudar, pega a carteira da mão dela.',
      acontecendo: 'Ajudar é bom, mas fazer pela pessoa o que ela consegue — ou decidir por ela — pode tirar sua autonomia e dignidade. A boa ajuda é a que a pessoa quer, do jeito que ela precisa.',
      perceber: ['A pessoa está tentando e só precisa de tempo?', 'Ela pediu ajuda, verbalmente ou de outra forma?', 'Há risco real se você não intervier?', 'Na dúvida, pergunte.'],
      agir: ['Ofereça ajuda e espere a resposta.', 'Ajude só na parte em que a pessoa precisa.', 'Explique o que vai fazer antes de fazer.', 'Fale com a pessoa, não só com o acompanhante.'],
      evitar: ['Pegar objetos, empurrar cadeira ou conduzir sem perguntar.', 'Falar como se a pessoa fosse uma criança, quando não é.', 'Insistir depois de um “não”, quando não há risco.'],
      frases: ['“Quer ajuda ou prefere fazer sozinha?”', '“Em que parte posso ajudar?”', '“Vou segurar aqui, tudo bem?”'],
      ambiente: ['Informações claras e visuais, que permitam fazer sozinho.', 'Tempo suficiente para cada etapa.', 'Pessoas disponíveis, mas não “em cima”.'],
      profissional: 'Terapeutas ocupacionais e outros profissionais podem ajudar a planejar a retirada gradual de apoios, para que a pessoa ganhe independência com segurança.',
      fontes: [347, 125, 652, 651],
      relacionados: { conhecimento: ['autonomia', 'necessidades-de-apoio'], situacoes: ['locais-publicos', 'interacao-com-outras-pessoas'], ferramentas: ['rotina'] },
      palavras: 'ajudar ajuda autonomia invadir independência respeito perguntar antes',
    },
  ];

  const situacao = (id) => SITUACOES.find((s) => s.id === id) || null;
  const fold = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
  const textoBusca = (s) => fold([s.titulo, s.resumo, s.cena, s.acontecendo, s.palavras, ...s.perceber, ...s.agir, ...s.evitar, ...s.frases, ...s.ambiente, s.profissional].join(' '));
  function buscar(q, lista = SITUACOES) {
    const tokens = fold(q).split(/[^a-z0-9]+/).filter((x) => x.length >= 2);
    if (!tokens.length) return lista;
    return lista.filter((s) => { const txt = textoBusca(s); return tokens.every((k) => txt.includes(k)); });
  }
  return { LUGARES, PARTES, SEGURANCA, SITUACOES, situacao, buscar, textoBusca, fold };
});
