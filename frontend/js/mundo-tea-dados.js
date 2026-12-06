// ============================================================
// Mundo TEA — conteúdo e regras (arquivo ÚNICO, usado no navegador E no servidor).
//   · No navegador vira a variável global MundoTEA (mundo-tea.html e o modo demonstração de api.js).
//   · No servidor é carregado com require() (backend/src/controllers/mundoController.js): os PONTOS são sempre
//     calculados a partir das escolhas, nunca aceitos prontos do navegador.
//
// Princípios do conteúdo:
//   · Educativo. NÃO é teste de diagnóstico, triagem nem classificação de autismo, de ninguém.
//   · Personagens fictícios e diversos (idades, gêneros, jeitos de se comunicar). Cada pessoa autista é única:
//     nenhum personagem representa "como pessoas autistas são".
//   · Nos desafios há uma atitude MAIS ACOLHEDORA em cada situação, e todas as alternativas trazem explicação.
//   · Nas histórias todos os finais ensinam algo; nenhum final é "fracasso".
//
// Para acrescentar conteúdo: inclua um item em DESAFIOS ou HISTORIAS seguindo o formato dos demais.
// O id nunca deve mudar depois de publicado (o progresso das pessoas fica ligado a ele).
// ============================================================
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.MundoTEA = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- categorias (cores da marca) ----------
  const CATEGORIAS = [
    { id: 'comunicacao', nome: 'Comunicação', cor: '#3F72E0', icone: 'messageCircle', desc: 'Jeitos diferentes de falar, escutar e se entender.' },
    { id: 'inclusao', nome: 'Inclusão', cor: '#2E9B64', icone: 'users', desc: 'Espaços onde todo mundo pode participar do seu jeito.' },
    { id: 'rotina', nome: 'Rotina', cor: '#D99218', icone: 'calendarClock', desc: 'Previsibilidade, mudanças e organização do dia a dia.' },
    { id: 'acolhimento', nome: 'Acolhimento', cor: '#E5604C', icone: 'heart', desc: 'Apoio com respeito, sem expor e sem julgar.' },
  ];

  // ---------- personagens (fictícios) ----------
  // look: pele, cabelo (estilo e cor), roupa e acessório, para a ilustração em SVG (js/pages/mundo-tea.js).
  const PERSONAGENS = [
    { id: 'lia', nome: 'Lia', idade: '13 anos', autista: true, cor: '#6C7CF0',
      sobre: 'Está no 8º ano e acabou de mudar de escola. Ama astronomia e desenha mapas de constelações nos cadernos.',
      comunica: 'Fala bastante quando o assunto é o espaço. Para combinados importantes, prefere receber as informações por escrito.',
      ajuda: 'Saber das mudanças com antecedência e instruções claras, sem duplo sentido.',
      look: { pele: '#C68B62', cabelo: 'longo', corCabelo: '#2B1B14', roupa: '#6C7CF0', acessorio: 'oculos' } },
    { id: 'davi', nome: 'Davi', idade: '8 anos', autista: true, cor: '#1FA2B8',
      sobre: 'Adora música, tambores e documentários sobre animais marinhos. Entende muito do que acontece à sua volta.',
      comunica: 'Usa um aplicativo de comunicação alternativa (CAA) no tablet, gestos e algumas palavras faladas.',
      ajuda: 'Que falem diretamente com ele, ofereçam opções visíveis e esperem a resposta com calma.',
      look: { pele: '#8A5A3C', cabelo: 'cacheado', corCabelo: '#1A1110', roupa: '#1FA2B8', acessorio: null } },
    { id: 'rafa', nome: 'Rafa', idade: '34 anos', autista: true, cor: '#E07A3F',
      sobre: 'Cozinheiro em um restaurante do bairro. Descobriu que é autista na vida adulta. Pedala todo fim de semana.',
      comunica: 'É direto e sincero. Gosta de perguntas e respostas específicas: o quê, quando e como.',
      ajuda: 'Avisos com pauta, combinados por escrito e lugares mais silenciosos quando o ambiente fica intenso.',
      look: { pele: '#F1C7A5', cabelo: 'curto', corCabelo: '#6B4A2E', roupa: '#E07A3F', acessorio: 'barba' } },
    { id: 'bruna', nome: 'Bruna', idade: '26 anos', autista: true, cor: '#B0569A',
      sobre: 'Ilustradora, cuida de muitas plantas e coleciona cadernos. Às vezes o rosto dela parece sério mesmo quando está feliz.',
      comunica: 'Prefere mensagens escritas a ligações. Diz o que pensa de forma objetiva.',
      ajuda: 'Planos combinados com antecedência e tempo sozinha para descansar depois de encontros cheios.',
      look: { pele: '#5E3B2A', cabelo: 'afro', corCabelo: '#1C1412', roupa: '#B0569A', acessorio: null } },
    { id: 'theo', nome: 'Theo', idade: '14 anos', autista: false, cor: '#2E9B64',
      sobre: 'Colega de turma da Lia. Joga vôlei, faz piada com tudo e quer ser um bom amigo, mesmo quando não sabe bem como.',
      comunica: 'Fala rápido e usa muitas gírias. Está aprendendo a perguntar em vez de adivinhar.',
      ajuda: 'Explicarem o que funciona para cada pessoa, sem medo de errar e aprender.',
      look: { pele: '#E8B48F', cabelo: 'raspado', corCabelo: '#3A2A1E', roupa: '#2E9B64', acessorio: null } },
    { id: 'helena', nome: 'Profª Helena', idade: 'professora', autista: false, cor: '#D99218',
      sobre: 'Professora de Ciências há 20 anos. Acredita que cada estudante aprende de um jeito.',
      comunica: 'Explica com exemplos, desenhos e passo a passo no quadro.',
      ajuda: 'Escutar estudantes e famílias para adaptar as aulas.',
      look: { pele: '#F3D2B8', cabelo: 'coque', corCabelo: '#9A9A9A', roupa: '#D99218', acessorio: 'oculos' } },
    { id: 'marina', nome: 'Marina', idade: 'mãe do Davi', autista: false, cor: '#3F72E0',
      sobre: 'Enfermeira e mãe do Davi. Aprendeu com ele que comunicação vai muito além da fala.',
      comunica: 'Calma e prática. Gosta de planejar com o Davi, e não só para ele.',
      ajuda: 'Uma rede de apoio que pergunte antes de opinar.',
      look: { pele: '#A8714F', cabelo: 'longo', corCabelo: '#2A1712', roupa: '#3F72E0', acessorio: null } },
  ];

  // ---------- desafios do cotidiano ----------
  // Cada pergunta: situacao, pergunta, alternativas [{ t, melhor, retorno }], explicacao, dica.
  // Exatamente UMA alternativa por pergunta tem melhor:true (a atitude mais acolhedora naquela situação).
  const DESAFIOS = [
    {
      id: 'tempo-de-resposta', cat: 'comunicacao', titulo: 'Cada um no seu tempo', minutos: 4, personagens: ['davi', 'marina'],
      resumo: 'Na festa junina da escola, você conversa com o Davi, que se comunica com um aplicativo no tablet.',
      perguntas: [
        { quem: 'davi', situacao: 'Na barraca de sucos, você quer saber qual sabor o Davi prefere. A mãe dele, Marina, está ao lado.',
          pergunta: 'Qual é o jeito mais respeitoso de perguntar?',
          alternativas: [
            { t: 'Perguntar para a Marina qual suco o Davi quer.', retorno: 'A Marina pode ajudar, mas a pergunta é sobre o Davi. Falar dele como se ele não estivesse ali tira dele a chance de escolher.' },
            { t: 'Falar diretamente com o Davi, mostrar os sabores e esperar a resposta dele no tablet.', melhor: true, retorno: 'Isso mesmo. Dirigir-se à própria pessoa e mostrar as opções reconhece que ela tem algo a dizer.' },
            { t: 'Escolher o sabor mais pedido para não incomodar.', retorno: 'A intenção é boa, mas decidir por ele tira sua autonomia. Perguntar não incomoda: inclui.' },
          ],
          explicacao: 'A Comunicação Aumentativa e Alternativa (CAA), como pranchas e aplicativos, é comunicação de verdade. Quem usa CAA tem opiniões e preferências como qualquer pessoa.',
          dica: 'Se não tiver certeza de como a pessoa se comunica, pergunte a ela, ou a quem está junto, como prefere conversar.' },
        { quem: 'davi', situacao: 'O Davi começa a montar a resposta no aplicativo. Ele leva alguns segundos e a fila atrás de vocês cresce.',
          pergunta: 'O que você faz enquanto ele responde?',
          alternativas: [
            { t: 'Completar a frase por ele para agilizar.', retorno: 'Completar a frase pode trocar a ideia dele pela sua. A resposta dele vale a espera.' },
            { t: 'Esperar com calma, sem pressionar, e mostrar que você está atento.', melhor: true, retorno: 'Exato. O tempo de resposta varia de pessoa para pessoa, e esperar com tranquilidade é uma forma de respeito.' },
            { t: 'Fazer outras perguntas enquanto ele monta a resposta.', retorno: 'Muitas perguntas ao mesmo tempo podem confundir e fazer a pessoa recomeçar. Uma pergunta por vez ajuda.' },
          ],
          explicacao: 'Processar e organizar uma resposta pode levar mais tempo para algumas pessoas, autistas ou não. Pressa e interrupções costumam aumentar a dificuldade.',
          dica: 'Uma pausa de alguns segundos depois de perguntar parece longa para quem espera, mas é curta para quem está respondendo.' },
        { quem: 'davi', situacao: 'O Davi toca no símbolo "música" no aplicativo. Você não tem certeza do que ele quis dizer.',
          pergunta: 'Como você confirma?',
          alternativas: [
            { t: 'Perguntar: "Você quer ir até onde está tocando a música?" e mostrar as opções possíveis.', melhor: true, retorno: 'Ótimo. Confirmar com uma pergunta simples evita mal-entendidos e mostra que a mensagem dele importa.' },
            { t: 'Fingir que entendeu e seguir com o que você tinha planejado.', retorno: 'Fingir que entendeu deixa o Davi sem resposta de verdade. Confirmar é melhor do que adivinhar.' },
            { t: 'Dizer que não entendeu e parar de perguntar.', retorno: 'Desistir passa a mensagem de que a comunicação dele não funciona. Vale tentar de outro jeito, com calma.' },
          ],
          explicacao: 'Em qualquer conversa, confirmar o que entendemos é natural. Com a CAA também: perguntas fechadas e opções visíveis facilitam.',
          dica: 'Perguntas de "sim ou não" e escolhas entre duas opções ajudam a confirmar sem cansar.' },
      ],
    },
    {
      id: 'mensagem-clara', cat: 'comunicacao', titulo: 'Falar claro na cozinha', minutos: 4, personagens: ['rafa'],
      resumo: 'No restaurante, a equipe do Rafa vive correndo. Como evitar mal-entendidos no meio da pressa?',
      perguntas: [
        { quem: 'rafa', situacao: 'Você coordena a cozinha e precisa que o Rafa prepare a torta de limão mais cedo hoje.',
          pergunta: 'Qual mensagem é mais clara?',
          alternativas: [
            { t: '"Vê se adianta aquela coisa lá, tá?"', retorno: '"Aquela coisa" e "adianta" podem significar muitas coisas. A mensagem depende de adivinhação.' },
            { t: '"Rafa, hoje a torta de limão precisa estar pronta às 17h, e não às 19h."', melhor: true, retorno: 'Perfeito: diz o quê, quando e o que mudou. Mensagens assim ajudam toda a equipe.' },
            { t: 'Não falar nada e só mudar o horário no quadro da cozinha.', retorno: 'O quadro ajuda, mas mudar sem avisar pode passar despercebido. Avisar e registrar por escrito é a dupla ideal.' },
          ],
          explicacao: 'Informações específicas (o quê, quando, como) diminuem erros e ansiedade. Comunicação clara não é só para pessoas autistas: facilita a vida de todo mundo.',
          dica: 'Antes de pedir algo, pense: alguém que chegou agora entenderia exatamente o que eu quero?' },
        { quem: 'rafa', situacao: 'Um colega comenta: "Lá fora está chovendo canivete!". O Rafa pergunta: "Canivete?"',
          pergunta: 'Como o colega pode responder?',
          alternativas: [
            { t: 'Rir e dizer: "Você leva tudo ao pé da letra, hein?"', retorno: 'A piada pode soar como deboche. A dúvida dele é legítima.' },
            { t: 'Explicar com naturalidade: "É uma expressão, quer dizer que está chovendo muito."', melhor: true, retorno: 'Isso. Explicar sem ironia mantém a conversa leve e respeitosa.' },
            { t: 'Mudar de assunto para evitar constrangimento.', retorno: 'Mudar de assunto deixa a dúvida sem resposta. Explicar é rápido e simples.' },
          ],
          explicacao: 'Algumas pessoas autistas entendem expressões de forma literal, outras não. Expressões e ironias variam de região para região e confundem muita gente.',
          dica: 'Quando alguém perguntar o significado de algo, responda como responderia a qualquer pergunta: com clareza e sem julgamento.' },
        { quem: 'rafa', situacao: 'Provando um molho novo, o Rafa diz ao colega que o criou: "Não gostei desse tempero." O colega fica chateado.',
          pergunta: 'Qual é a leitura mais justa da situação?',
          alternativas: [
            { t: 'O Rafa foi grosseiro de propósito.', retorno: 'Pode ter parecido duro, mas não há sinal de intenção de magoar. Ele respondeu o que pensava.' },
            { t: 'O Rafa precisa aprender a sempre suavizar o que diz.', retorno: 'Ajustes podem ser combinados, mas exigir que só um lado mude coloca toda a responsabilidade nele.' },
            { t: 'São estilos diferentes. Vale conversar sobre como cada um prefere dar e receber opiniões.', melhor: true, retorno: 'Exato. Mal-entendidos acontecem dos dois lados, e combinar formas de conversar ajuda a equipe toda.' },
          ],
          explicacao: 'Pesquisadores chamam isso de "dupla empatia": quando pessoas com jeitos diferentes de se comunicar se desentendem, a dificuldade é dos dois lados, não de um só.',
          dica: 'Uma pergunta como "Você prefere que eu seja direto ou que eu comece pelo que funcionou?" evita muitos atritos.' },
      ],
    },
    {
      id: 'trabalho-em-grupo', cat: 'inclusao', titulo: 'O trabalho em grupo', minutos: 4, personagens: ['lia', 'theo', 'helena'],
      resumo: 'A Profª Helena pediu um trabalho em grupo. A Lia é nova na turma e o Theo quer ajudar.',
      perguntas: [
        { quem: 'lia', situacao: 'Os grupos se formam rápido e a Lia fica sem grupo, olhando para o caderno.',
          pergunta: 'O que o Theo pode fazer?',
          alternativas: [
            { t: 'Convidar a Lia para o grupo e perguntar como ela prefere participar.', melhor: true, retorno: 'Isso. Convidar abre a porta, e perguntar como ela prefere participar respeita o jeito dela.' },
            { t: 'Esperar a professora resolver.', retorno: 'A professora pode ajudar, mas colegas também constroem a inclusão. Um convite simples faz diferença.' },
            { t: 'Convidar, mas avisar que ela vai fazer só a capa.', retorno: 'Decidir a parte dela sem perguntar limita a participação. Ela pode ter muito mais a oferecer.' },
          ],
          explicacao: 'Inclusão não é só estar no mesmo lugar: é participar de verdade, com espaço para contribuir.',
          dica: 'Perguntas como "O que você gosta de fazer em trabalhos assim?" ajudam a dividir as tarefas de forma justa.' },
        { quem: 'lia', situacao: 'No grupo, a Lia sugere fazer o trabalho sobre o Sistema Solar e explica, animada, tudo o que sabe sobre Saturno.',
          pergunta: 'Como o grupo pode reagir?',
          alternativas: [
            { t: 'Pedir para ela parar de falar de planetas.', retorno: 'Cortar o assunto pode fazer a Lia se sentir rejeitada justamente no que ela mais gosta.' },
            { t: 'Valorizar o que ela sabe e combinar como todos terão tempo para falar.', melhor: true, retorno: 'Ótimo. O conhecimento dela vira força do grupo, e o combinado garante espaço para todos.' },
            { t: 'Votar outro tema rapidamente, sem conversar.', retorno: 'Decidir sem conversar exclui. O tema pode até mudar, mas todos precisam ser ouvidos.' },
          ],
          explicacao: 'Interesses intensos são comuns em pessoas autistas e podem trazer alegria, foco e muito conhecimento. Eles não precisam ser "corrigidos".',
          dica: 'Combinados claros, como "cada um fala por 2 minutos", ajudam grupos com estilos diferentes de conversa.' },
        { quem: 'theo', situacao: 'O grupo quer se reunir no sábado na praça de alimentação de um shopping, que costuma ser muito barulhenta.',
          pergunta: 'Qual é a melhor forma de decidir o local?',
          alternativas: [
            { t: 'Marcar lá mesmo; com o tempo a Lia se acostuma.', retorno: 'Ambientes barulhentos podem causar muito desconforto. Não é questão de "se acostumar".' },
            { t: 'Perguntar a todos que lugar funciona e sugerir opções mais tranquilas, como a biblioteca ou uma chamada online.', melhor: true, retorno: 'Isso. Perguntar a todos evita expor a Lia e chega a uma escolha boa para o grupo.' },
            { t: 'Fazer sem ela e mandar a parte dela depois.', retorno: 'Resolver sem ela a exclui do grupo. Ajustar o local é mais simples do que parece.' },
          ],
          explicacao: 'Muitas pessoas autistas têm sensibilidade a sons, luzes ou multidões. Escolher ambientes confortáveis é uma forma concreta de inclusão.',
          dica: 'Perguntar "Que lugar funciona para todo mundo?" inclui sem colocar ninguém em evidência.' },
      ],
    },
    {
      id: 'lugar-para-todos', cat: 'inclusao', titulo: 'Uma oficina para todos', minutos: 4, personagens: ['bruna'],
      resumo: 'Você organiza uma oficina de desenho no centro cultural e quer que todas as pessoas se sintam bem-vindas.',
      perguntas: [
        { quem: 'bruna', situacao: 'Faltam duas semanas para a oficina e as inscrições acabaram de abrir.',
          pergunta: 'Qual atitude torna a oficina mais acolhedora desde o começo?',
          alternativas: [
            { t: 'Divulgar com antecedência como vai ser: horário, duração, nível de barulho e se haverá um espaço para pausas.', melhor: true, retorno: 'Isso. Informação antecipada diminui a incerteza e ajuda cada pessoa a se preparar.' },
            { t: 'Não mudar nada: inclusão é tratar todo mundo igual.', retorno: 'Tratar igual nem sempre é justo. Equidade é oferecer o que cada pessoa precisa para participar.' },
            { t: 'Criar uma turma separada só para pessoas autistas, sem consultar ninguém.', retorno: 'Separar sem perguntar pode excluir em vez de incluir. Quando há dúvida, pergunte às próprias pessoas.' },
          ],
          explicacao: 'Previsibilidade ajuda muitas pessoas autistas, e também quem é tímido, ansioso ou está indo pela primeira vez.',
          dica: 'No formulário de inscrição, um campo opcional "Precisa de algo para participar melhor?" faz muita diferença.' },
        { quem: 'bruna', situacao: 'No meio da oficina, a Bruna sai da sala por alguns minutos e depois volta.',
          pergunta: 'O que você faz?',
          alternativas: [
            { t: 'Perguntar na frente de todos se ela está bem.', retorno: 'A preocupação é boa, mas perguntar em público expõe. Uma conversa em particular é mais respeitosa.' },
            { t: 'Deixar claro desde o início que pausas são bem-vindas e, se fizer sentido, conversar com ela em particular depois.', melhor: true, retorno: 'Exato. Pausas fazem parte e não precisam de justificativa.' },
            { t: 'Concluir que ela perdeu o interesse.', retorno: 'Fazer uma pausa não significa desinteresse. Muitas vezes é o que permite continuar participando.' },
          ],
          explicacao: 'Pausas ajudam a regular o cansaço e o excesso de estímulos. Um ambiente que aceita pausas permite que mais gente participe até o fim.',
          dica: 'Um aviso como "Fiquem à vontade para sair e voltar quando precisarem" tira a pressão de todo mundo.' },
        { quem: 'bruna', situacao: 'No fim, a Bruna mostra o desenho com uma expressão séria. Você não sabe se ela gostou da oficina.',
          pergunta: 'Como descobrir?',
          alternativas: [
            { t: 'Concluir pela expressão que ela não gostou.', retorno: 'Expressões faciais não são iguais para todo mundo. Rosto sério não quer dizer insatisfação.' },
            { t: 'Perguntar de forma simples: "Como foi a oficina para você?"', melhor: true, retorno: 'Isso. Quando há dúvida, a pergunta direta é o caminho mais confiável.' },
            { t: 'Pedir para ela sorrir na foto do grupo.', retorno: 'Pedir que alguém mude a expressão para parecer feliz pode ser desconfortável. Cada pessoa demonstra alegria de um jeito.' },
          ],
          explicacao: 'Algumas pessoas autistas expressam emoções de formas diferentes das esperadas, pelo rosto, pela voz ou pelos gestos. Isso não diminui o que sentem.',
          dica: 'Um formulário curto de opinião ao final permite que cada pessoa responda do jeito que preferir.' },
      ],
    },
    {
      id: 'quando-o-plano-muda', cat: 'rotina', titulo: 'Quando o plano muda', minutos: 4, personagens: ['lia', 'helena'],
      resumo: 'O passeio da turma ao planetário foi adiado por causa da chuva. A Lia esperava por esse dia há semanas.',
      link: { href: 'configuracoes-ferramentas.html?modo=mudanca', rotulo: 'Abrir o Preparador de mudanças' },
      perguntas: [
        { quem: 'helena', situacao: 'A Profª Helena fica sabendo do adiamento na noite anterior ao passeio.',
          pergunta: 'Como avisar a turma, incluindo a Lia?',
          alternativas: [
            { t: 'Avisar só no dia, na hora em que o ônibus sairia.', retorno: 'Avisar em cima da hora aumenta a frustração e não dá tempo de se preparar.' },
            { t: 'Avisar assim que souber, explicando o motivo e a nova data, também por escrito.', melhor: true, retorno: 'Ótimo. Motivo, nova data e registro por escrito tornam a mudança mais previsível.' },
            { t: 'Não falar do passeio e fazer uma atividade surpresa no lugar.', retorno: 'Surpresas podem ser difíceis para quem conta com o planejado. Explicar a mudança é mais respeitoso.' },
          ],
          explicacao: 'Mudanças inesperadas podem ser muito difíceis para algumas pessoas autistas. Avisar cedo e com clareza ajuda a reorganizar as expectativas.',
          dica: 'O "o quê, por quê e quando" de uma mudança, por escrito, vira uma referência para consultar depois.' },
        { quem: 'lia', situacao: 'Mesmo avisada, a Lia fica muito chateada e diz que não quer falar com ninguém.',
          pergunta: 'Qual é a resposta mais acolhedora?',
          alternativas: [
            { t: '"É só um passeio, não precisa ficar assim."', retorno: 'Diminuir o sentimento não ajuda a passar. Para ela, era algo muito importante.' },
            { t: 'Reconhecer o sentimento e oferecer tempo e um lugar tranquilo.', melhor: true, retorno: 'Isso. Validar o que ela sente e dar espaço ajuda a se reorganizar.' },
            { t: 'Avisar que, se continuar chateada, vai perder outra atividade.', retorno: 'Ameaças aumentam a pressão. Frustração não é desobediência.' },
          ],
          explicacao: 'Sentir frustração com uma mudança é legítimo. O acolhimento vem antes de qualquer conversa sobre "seguir em frente".',
          dica: 'Frases curtas como "Faz sentido ficar chateada. Quando quiser, a gente vê a nova data juntas" acolhem sem pressionar.' },
        { quem: 'lia', situacao: 'Na semana seguinte, a turma precisa se organizar para o passeio remarcado.',
          pergunta: 'O que pode ajudar a Lia nos próximos dias?',
          alternativas: [
            { t: 'Montar com ela um quadro visual do novo plano, com a nova data do passeio.', melhor: true, retorno: 'Exato. Ver o plano e participar dele traz segurança.' },
            { t: 'Evitar falar do passeio para ela não lembrar.', retorno: 'Evitar o assunto pode aumentar a incerteza. Falar com clareza costuma ajudar mais.' },
            { t: 'Deixar a agenda em aberto para ela se acostumar com imprevistos.', retorno: 'Imprevistos acontecem, mas deixar tudo incerto de propósito não ensina flexibilidade: só gera ansiedade.' },
          ],
          explicacao: 'Apoios visuais, como calendários e quadros de rotina, ajudam a antecipar o que vai acontecer. Eles servem para crianças, adolescentes e adultos.',
          dica: 'O Preparador de mudanças, nas Ferramentas do Conect TEA, ajuda a montar esse passo a passo.' },
      ],
    },
    {
      id: 'manha-organizada', cat: 'rotina', titulo: 'Uma manhã organizada', minutos: 4, personagens: ['davi', 'marina'],
      resumo: 'As manhãs antes da escola andam corridas na casa do Davi. A Marina quer deixar tudo mais tranquilo.',
      link: { href: 'configuracoes-ferramentas.html?modo=agora', rotulo: 'Abrir a ferramenta Agora e depois' },
      perguntas: [
        { quem: 'marina', situacao: 'Toda manhã há pressa, e o Davi fica agitado sem saber o que vem depois.',
          pergunta: 'O que pode ajudar?',
          alternativas: [
            { t: 'Uma sequência visual das etapas (acordar, banho, café, mochila) que ele possa acompanhar.', melhor: true, retorno: 'Ótimo. Ver as etapas ajuda a antecipar o que vem e a ganhar autonomia.' },
            { t: 'Dar todas as instruções de uma vez, bem rápido.', retorno: 'Muitas instruções juntas podem confundir. Uma etapa de cada vez é mais fácil de seguir.' },
            { t: 'Fazer tudo por ele para ganhar tempo.', retorno: 'Pode até ser mais rápido hoje, mas tira dele a chance de aprender e participar.' },
          ],
          explicacao: 'Rotinas visuais tornam o dia mais previsível e ajudam muitas crianças, autistas ou não, a se organizar com mais independência.',
          dica: 'Use imagens ou símbolos que a criança já conhece, e deixe que ela marque cada etapa concluída.' },
        { quem: 'davi', situacao: 'Hoje acabou o pão que o Davi come todos os dias no café da manhã.',
          pergunta: 'Como lidar com a mudança?',
          alternativas: [
            { t: 'Trocar por outro sem dizer nada.', retorno: 'A troca sem aviso pode pegar o Davi de surpresa. Avisar antes dá tempo de entender.' },
            { t: 'Avisar com calma e mostrar duas opções para ele escolher.', melhor: true, retorno: 'Isso. Avisar e oferecer escolhas transforma a mudança em algo que ele pode controlar.' },
            { t: 'Dizer que ele vai comer o que tiver e pronto.', retorno: 'Impor a mudança costuma aumentar a resistência. Escolhas ajudam a atravessar o imprevisto.' },
          ],
          explicacao: 'Pequenas mudanças podem pesar para quem se apoia em rotinas. Oferecer escolhas devolve parte do controle à criança.',
          dica: 'Mostrar as opções (as embalagens ou fotos) costuma funcionar melhor do que só falar.' },
        { quem: 'davi', situacao: 'Pela primeira vez, o Davi segue todas as etapas do quadro sozinho.',
          pergunta: 'Como reconhecer a conquista?',
          alternativas: [
            { t: 'Não comentar, porque é obrigação dele.', retorno: 'Reconhecer o esforço motiva. Não precisa ser exagerado, mas vale celebrar.' },
            { t: 'Elogiar de forma específica: "Você seguiu todas as etapas do quadro!"', melhor: true, retorno: 'Exato. O elogio específico mostra exatamente o que ele fez bem, sem exageros.' },
            { t: 'Pedir que amanhã ele faça tudo mais rápido.', retorno: 'Pedir mais logo após a conquista tira o brilho do momento. Uma coisa de cada vez.' },
          ],
          explicacao: 'Reconhecer conquistas de forma clara e específica ajuda a criança a entender o que deu certo. Para algumas, uma comemoração calma funciona melhor do que festa e barulho.',
          dica: 'Pergunte à criança como ela gosta de comemorar: um adesivo, uma música, um "toca aqui" ou só um sorriso.' },
      ],
    },
    {
      id: 'sobrecarga-no-mercado', cat: 'acolhimento', titulo: 'Sobrecarga no mercado', minutos: 4, personagens: ['rafa'],
      resumo: 'Sábado de manhã, mercado lotado. Perto da saída, você percebe que o Rafa não parece bem.',
      link: { href: 'biblioteca.html?categoria=sensorial', rotulo: 'Ver materiais sobre bem-estar sensorial' },
      perguntas: [
        { quem: 'rafa', situacao: 'O Rafa está parado perto da saída, com as mãos nos ouvidos e a respiração acelerada. O mercado está muito barulhento.',
          pergunta: 'Qual é a melhor forma de se aproximar?',
          alternativas: [
            { t: 'Chamar outras pessoas para ajudar também.', retorno: 'Mais gente ao redor pode aumentar o excesso de estímulos. Menos é mais neste momento.' },
            { t: 'Chegar com calma, manter alguma distância e perguntar em poucas palavras se ele precisa de algo.', melhor: true, retorno: 'Isso. Calma, distância e poucas palavras respeitam o momento.' },
            { t: 'Tocar no ombro dele para chamar atenção.', retorno: 'O toque inesperado pode ser muito desconfortável numa sobrecarga. Pergunte antes.' },
          ],
          explicacao: 'Sobrecarga sensorial acontece quando há estímulos demais (sons, luzes, cheiros, gente). Pode acontecer com pessoas autistas em qualquer idade.',
          dica: 'Fale baixo, devagar e com frases curtas. E respeite se a pessoa não quiser ajuda.' },
        { quem: 'rafa', situacao: 'Ele responde: "Só preciso de um lugar mais quieto."',
          pergunta: 'O que você faz?',
          alternativas: [
            { t: 'Indicar um lugar mais calmo por perto e perguntar se ele quer que você avise alguém.', melhor: true, retorno: 'Ótimo. Você atendeu exatamente o que ele pediu e ofereceu mais apoio sem impor.' },
            { t: 'Fazer várias perguntas para entender o que aconteceu.', retorno: 'Perguntas demais pedem energia que ele não tem agora. A conversa pode ficar para depois, se ele quiser.' },
            { t: 'Dizer que é só ele se acalmar.', retorno: 'Pedir calma não ajuda a se acalmar. Mudar o ambiente, sim.' },
          ],
          explicacao: 'Quando a pessoa diz do que precisa, a melhor ajuda é seguir o pedido dela. Lugares mais silenciosos costumam ajudar a recuperar o equilíbrio.',
          dica: 'Se você trabalha em um comércio, saiba onde fica o lugar mais tranquilo do estabelecimento.' },
        { quem: 'rafa', situacao: 'Algumas pessoas param para olhar e comentar o que está acontecendo.',
          pergunta: 'Como proteger o Rafa?',
          alternativas: [
            { t: 'Explicar aos curiosos o que você acha que ele tem.', retorno: 'Falar sobre a condição de alguém sem permissão expõe a pessoa. A história é dela.' },
            { t: 'Respeitar a privacidade dele e, se for preciso, pedir com gentileza que deem espaço.', melhor: true, retorno: 'Exato. Proteger a privacidade é parte do acolhimento.' },
            { t: 'Filmar para mostrar depois como você ajudou.', retorno: 'Gravar alguém num momento difícil expõe e pode magoar. Nunca é necessário.' },
          ],
          explicacao: 'Crises e sobrecargas são momentos vulneráveis. Discrição e respeito valem mais do que qualquer explicação ao público.',
          dica: 'Um simples "Ele está bem, só precisa de espaço" costuma bastar.' },
      ],
    },
    {
      id: 'contar-sobre-si', cat: 'acolhimento', titulo: 'Quando alguém conta que é autista', minutos: 4, personagens: ['bruna'],
      resumo: 'Num café, a Bruna conta a uma amiga que descobriu ser autista. Como acolher essa conversa?',
      link: { href: 'biblioteca.html', rotulo: 'Buscar materiais confiáveis na Biblioteca' },
      perguntas: [
        { quem: 'bruna', situacao: 'A Bruna diz: "Recebi meu diagnóstico. Eu sou autista."',
          pergunta: 'Qual resposta acolhe?',
          alternativas: [
            { t: '"Mas você nem parece autista!"', retorno: 'A frase pode soar como elogio, mas invalida a experiência dela. Não existe uma "cara" de autismo.' },
            { t: '"Obrigada por me contar. Quer falar sobre o que isso significa para você?"', melhor: true, retorno: 'Isso. Agradecer a confiança e deixar a pessoa conduzir a conversa é acolher.' },
            { t: '"Ah, todo mundo é um pouco autista."', retorno: 'Essa frase diminui as experiências reais das pessoas autistas. O autismo não é um "pouquinho" que todo mundo tem.' },
          ],
          explicacao: 'Contar sobre um diagnóstico é uma escolha pessoal e, muitas vezes, um passo importante. A reação de quem ouve faz diferença.',
          dica: 'Quando não souber o que dizer, agradecer e ouvir já é muito.' },
        { quem: 'bruna', situacao: 'Ela explica que encontros em lugares cheios e barulhentos a deixam muito cansada.',
          pergunta: 'O que a amiga pode fazer?',
          alternativas: [
            { t: 'Perguntar que tipo de encontro funciona melhor e ajustar os planos juntas.', melhor: true, retorno: 'Ótimo. A amizade continua, agora com combinados que funcionam para as duas.' },
            { t: 'Parar de convidá-la, para não incomodar.', retorno: 'Deixar de convidar pode isolar. O melhor é perguntar como incluir.' },
            { t: 'Insistir que ela precisa se acostumar.', retorno: 'O cansaço é real e não some com insistência. Adaptar é mais respeitoso.' },
          ],
          explicacao: 'Ajustes simples, como horários mais tranquilos, lugares menores e combinados de saída, permitem manter os laços sem sobrecarga.',
          dica: 'Combinar antes "como e quando vamos embora" tira a ansiedade do encontro.' },
        { quem: 'bruna', situacao: 'Depois da conversa, a amiga quer aprender mais sobre autismo.',
          pergunta: 'Qual é o melhor caminho?',
          alternativas: [
            { t: 'Pedir que a Bruna explique tudo sobre autismo sempre que surgir uma dúvida.', retorno: 'A Bruna pode compartilhar a experiência dela, mas não precisa ser professora o tempo todo.' },
            { t: 'Buscar fontes confiáveis, ouvir pessoas autistas e perguntar à Bruna só sobre a experiência dela.', melhor: true, retorno: 'Isso. Assim a amiga aprende sem sobrecarregar a Bruna.' },
            { t: 'Assistir a um filme sobre autismo e considerar que entendeu tudo.', retorno: 'Filmes podem despertar interesse, mas muitas vezes mostram estereótipos. O autismo é diverso.' },
          ],
          explicacao: 'O autismo é um espectro: cada pessoa tem suas próprias características, forças e necessidades. Ouvir pessoas autistas é uma das melhores formas de aprender.',
          dica: 'A Biblioteca do Conect TEA reúne materiais com fonte original para começar.' },
      ],
    },
    // ---------- Fase 2: novos desafios do cotidiano ----------
    {
      id: 'na-consulta', cat: 'comunicacao', titulo: 'Na consulta médica', minutos: 4, personagens: ['rafa'], novo: true,
      resumo: 'O Rafa vai a uma consulta por causa de uma dor no ombro. Você trabalha na recepção e no atendimento da clínica.',
      perguntas: [
        { quem: 'rafa', situacao: 'O Rafa chega dez minutos antes. A sala de espera está cheia, com TV ligada e um bebê chorando. Ele pergunta se há outro lugar para esperar.',
          pergunta: 'Como você responde?',
          alternativas: [
            { t: 'Explicar que todos esperam no mesmo lugar e pedir que ele se sente.', retorno: 'Regras iguais nem sempre são justas. Um ajuste simples pode tornar a espera possível para quem sente o ambiente de forma mais intensa.' },
            { t: 'Oferecer um canto mais calmo ou avisar por mensagem quando for a vez dele.', melhor: true, retorno: 'Isso. Pequenas adaptações, como esperar em outro lugar, reduzem a sobrecarga antes mesmo da consulta começar.' },
            { t: 'Diminuir o volume da TV sem dizer nada a ele.', retorno: 'Ajuda um pouco, mas o pedido dele era outro. Responder ao que a pessoa pediu mostra que ela foi ouvida.' },
          ],
          explicacao: 'Salas de espera reúnem barulho, luz forte e imprevisibilidade. Para muitas pessoas autistas, esperar em um lugar mais calmo faz diferença.',
          dica: 'Perguntar “prefere esperar aqui ou em outro lugar?” custa pouco e evita sofrimento.' },
        { quem: 'rafa', situacao: 'No consultório, o médico pergunta “de zero a dez, quanto dói?”. O Rafa fica em silêncio, pensando.',
          pergunta: 'O que ajuda nesse momento?',
          alternativas: [
            { t: 'Dar tempo e oferecer outra forma de responder, como uma escala com figuras ou apontar onde dói.', melhor: true, retorno: 'Ótimo. Algumas pessoas têm dificuldade em transformar sensações em números. Outras formas de resposta ajudam a comunicar melhor.' },
            { t: 'Concluir que não deve ser nada grave, já que ele não respondeu.', retorno: 'O silêncio não indica ausência de dor. Muitas pessoas autistas percebem ou expressam a dor de um jeito diferente.' },
            { t: 'Repetir a pergunta mais alto.', retorno: 'Ele ouviu. Repetir mais alto aumenta a pressão e não ajuda a pensar.' },
          ],
          explicacao: 'A interocepção — perceber sinais internos como dor e fome — pode funcionar de forma diferente no autismo. Escalas visuais e perguntas concretas ajudam.',
          dica: 'Perguntas como “dói mais quando você levanta o braço?” costumam ser mais fáceis do que números.' },
        { quem: 'rafa', situacao: 'O médico vai examinar o ombro e já estende a mão.',
          pergunta: 'Qual é a atitude mais respeitosa?',
          alternativas: [
            { t: 'Examinar rápido, para acabar logo.', retorno: 'Rapidez sem aviso pode assustar. Toques inesperados são especialmente difíceis para quem tem sensibilidade ao toque.' },
            { t: 'Pedir para a pessoa que acompanha segurar o Rafa.', retorno: 'Conter alguém sem necessidade de segurança é desrespeitoso e pode ser traumático.' },
            { t: 'Explicar o que vai fazer, mostrar onde vai tocar e perguntar se pode começar.', melhor: true, retorno: 'Exato. Avisar antes e pedir permissão dá previsibilidade e controle à pessoa.' },
          ],
          explicacao: 'Saber o que vai acontecer e poder dizer “espera” torna exames muito mais tranquilos.',
          dica: 'Combine um sinal para pausa, como levantar a mão.' },
      ],
    },
    {
      id: 'festa-da-turma', cat: 'inclusao', titulo: 'A festa da turma', minutos: 4, personagens: ['lia', 'theo', 'helena'], novo: true,
      resumo: 'A turma da Lia e do Theo vai organizar a festa de fim de ano. Você faz parte da comissão.',
      perguntas: [
        { quem: 'theo', situacao: 'A comissão sugere música bem alta e luzes piscando a festa toda. A Lia diz que talvez não consiga ficar.',
          pergunta: 'O que a comissão pode fazer?',
          alternativas: [
            { t: 'Manter o plano: a maioria quer assim.', retorno: 'Quando a festa é da turma toda, pensar só na maioria deixa pessoas de fora.' },
            { t: 'Combinar um volume moderado, avisar antes das luzes e reservar uma sala tranquila para pausas.', melhor: true, retorno: 'Isso. Ajustes simples permitem que mais gente participe e aproveite.' },
            { t: 'Sugerir que a Lia venha só no começo.', retorno: 'Pode ser uma escolha dela, mas não deve ser a única opção oferecida.' },
          ],
          explicacao: 'Ambientes com menos estímulos (“sensory-friendly”) beneficiam pessoas autistas e muitas outras pessoas.',
          dica: 'Pergunte a quem vai participar o que tornaria a festa melhor para cada um.' },
        { quem: 'helena', situacao: 'A Profª Helena propõe divulgar um roteiro da festa com horários.',
          pergunta: 'Por que isso ajuda?',
          alternativas: [
            { t: 'Porque dá previsibilidade: cada pessoa sabe o que vai acontecer e pode se planejar.', melhor: true, retorno: 'Exato. Saber o que vem a seguir reduz a ansiedade e ajuda a decidir como participar.' },
            { t: 'Porque assim ninguém pode mudar nada.', retorno: 'O roteiro pode mudar; o importante é avisar quando mudar.' },
            { t: 'Não ajuda; festa boa é festa de surpresa.', retorno: 'Surpresas podem ser divertidas para alguns e muito difíceis para outros. Dá para ter surpresas combinadas.' },
          ],
          explicacao: 'Programações visíveis permitem chegar depois, sair antes ou se preparar para os momentos mais barulhentos.',
          dica: 'Um aviso do tipo “às 16h vai ter música alta por 20 minutos” já ajuda muito.' },
        { quem: 'lia', situacao: 'No dia da festa, a Lia passa um tempo na sala tranquila. Um colega comenta: “Ela não está aproveitando”.',
          pergunta: 'Como você responde?',
          alternativas: [
            { t: 'Concordar e chamar a Lia de volta para a pista.', retorno: 'Insistir pode tirar dela justamente o que a está ajudando a ficar na festa.' },
            { t: 'Ignorar o comentário.', retorno: 'Às vezes basta, mas aqui havia uma chance de explicar com tranquilidade.' },
            { t: 'Explicar que cada pessoa aproveita do seu jeito, e que a pausa ajuda a Lia a continuar na festa.', melhor: true, retorno: 'Isso. Participar não precisa ser igual para todo mundo.' },
          ],
          explicacao: 'Pausas são uma estratégia de regulação, não um sinal de que a pessoa está infeliz ou excluída.',
          dica: 'Respeitar o jeito de participar de cada um é parte da inclusão.' },
      ],
    },
    {
      id: 'feriado-diferente', cat: 'rotina', titulo: 'Um feriado diferente', minutos: 4, personagens: ['davi', 'marina'], novo: true,
      resumo: 'Amanhã é feriado e a família vai visitar a avó. O Davi gosta muito da rotina da escola. Você ajuda a Marina a preparar o dia.',
      perguntas: [
        { quem: 'marina', situacao: 'É véspera do feriado. A Marina pensa em contar sobre a viagem só na hora de sair, “para ele não ficar ansioso”.',
          pergunta: 'O que você sugere?',
          alternativas: [
            { t: 'Contar na véspera, mostrando a sequência do dia com figuras.', melhor: true, retorno: 'Isso. Antecipar com apoio visual permite que o Davi se prepare e faça perguntas.' },
            { t: 'Contar só na hora, como ela pensou.', retorno: 'A surpresa costuma causar mais ansiedade do que o aviso. Saber antes dá tempo para se preparar.' },
            { t: 'Não contar e dizer que vão à escola.', retorno: 'Enganar quebra a confiança e torna a mudança ainda mais difícil.' },
          ],
          explicacao: 'Antecipar mudanças, dizendo o que muda e o que continua igual, é uma das estratégias que mais ajudam.',
          dica: 'Ferramentas como a Minha Rotina e o Preparador de mudanças ajudam a montar a sequência.' },
        { quem: 'davi', situacao: 'Na rotina visual, o Davi aponta para a figura da escola e balança a cabeça, preocupado.',
          pergunta: 'Como continuar?',
          alternativas: [
            { t: 'Dizer que ele é grande e não precisa se preocupar.', retorno: 'A preocupação é real. Diminuí-la com palavras não ajuda a entender o que vai acontecer.' },
            { t: 'Explicar que amanhã não tem escola, mostrar quando a escola volta e incluir algo de que ele gosta no dia.', melhor: true, retorno: 'Ótimo. Mostrar quando a rotina volta e incluir algo conhecido traz segurança.' },
            { t: 'Tirar a rotina visual para ele esquecer a escola.', retorno: 'A rotina visual é o que ajuda o Davi a entender. Tirá-la deixa tudo mais confuso.' },
          ],
          explicacao: 'Saber que a rotina vai voltar e ter algo previsível no meio do novo diminui a insegurança.',
          dica: 'Levar um objeto ou atividade conhecida para a viagem pode ajudar.' },
        { quem: 'marina', situacao: 'Na casa da avó, os primos querem que o Davi brinque de pega-pega. Ele está sentado com o tablet.',
          pergunta: 'O que a Marina pode fazer?',
          alternativas: [
            { t: 'Obrigar o Davi a brincar com os primos.', retorno: 'Obrigar costuma gerar desconforto. A participação pode acontecer de outros jeitos.' },
            { t: 'Perguntar ao Davi como ele quer participar e sugerir aos primos uma brincadeira mais calma junto com ele.', melhor: true, retorno: 'Isso. Oferecer escolhas respeita o Davi e abre espaço para a convivência.' },
            { t: 'Pedir que os primos deixem o Davi sozinho o tempo todo.', retorno: 'Ele pode precisar de tempo sozinho, mas talvez também queira participar de outro jeito.' },
          ],
          explicacao: 'Convivência não precisa seguir um único formato. Brincadeiras com regras claras e menos agitação podem ser boas para todos.',
          dica: 'Combine pausas e um lugar tranquilo para o Davi na casa.' },
      ],
    },
    {
      id: 'pedir-espaco', cat: 'acolhimento', titulo: 'Quando alguém precisa de espaço', minutos: 4, personagens: ['bruna'], novo: true,
      resumo: 'Você divide apartamento com a Bruna. Ela chega de um dia longo de trabalho.',
      perguntas: [
        { quem: 'bruna', situacao: 'A Bruna entra, diz “oi” baixinho e vai direto para o quarto com os fones de ouvido.',
          pergunta: 'O que você faz?',
          alternativas: [
            { t: 'Bater na porta para perguntar se ela está brava com você.', retorno: 'Buscar espaço depois de um dia cheio é uma forma de descansar, não um sinal de raiva.' },
            { t: 'Deixá-la descansar e combinar depois um jeito de ela avisar quando quiser conversar.', melhor: true, retorno: 'Isso. Respeitar o tempo de recuperação é cuidado.' },
            { t: 'Ligar a TV bem alto para animar o ambiente.', retorno: 'Mais estímulo pode piorar o cansaço.' },
          ],
          explicacao: 'Interação, barulho e adaptação gastam energia. Um tempo sozinha ajuda muitas pessoas autistas a recuperar.',
          dica: 'Um sinal combinado, como uma mensagem ou uma placa na porta, evita mal-entendidos.' },
        { quem: 'bruna', situacao: 'Mais tarde, a Bruna conta que teve um dia difícil, com reuniões longas e barulho no escritório.',
          pergunta: 'Qual resposta acolhe melhor?',
          alternativas: [
            { t: '“Todo mundo cansa no trabalho, é normal.”', retorno: 'Comparar pode soar como se o cansaço dela não importasse.' },
            { t: '“Você precisa se acostumar.”', retorno: 'Adaptação constante tem um custo. Mudar o ambiente às vezes é mais justo do que exigir que a pessoa se acostume.' },
            { t: '“Parece que foi muito cansativo. Quer conversar sobre isso ou prefere só descansar?”', melhor: true, retorno: 'Ótimo. Você reconhece o que ela sente e deixa a escolha com ela.' },
          ],
          explicacao: 'Validar a experiência da pessoa é diferente de concordar com tudo: é reconhecer que o que ela sente é real.',
          dica: 'Oferecer opções (“conversar ou descansar?”) ajuda quando a energia está baixa.' },
        { quem: 'bruna', situacao: 'A Bruna pensa em pedir à empresa para trabalhar num canto mais silencioso.',
          pergunta: 'Como você pode apoiar?',
          alternativas: [
            { t: 'Ajudar a pensar em como fazer o pedido, se ela quiser, lembrando que a decisão é dela.', melhor: true, retorno: 'Isso. Apoio é estar disponível sem tomar a decisão pela pessoa.' },
            { t: 'Ligar para a empresa e pedir por ela.', retorno: 'Fazer por ela, sem que peça, tira sua autonomia.' },
            { t: 'Dizer que pedir ajustes pode prejudicar a carreira dela.', retorno: 'Ajustes razoáveis são um direito e costumam melhorar o trabalho de todos.' },
          ],
          explicacao: 'A Lei Brasileira de Inclusão prevê adaptações razoáveis no trabalho. Muitas são simples, como um lugar mais calmo ou instruções por escrito.',
          dica: 'Fazer o pedido por escrito ajuda a deixar claro o que foi combinado.' },
      ],
    },
  ];

  // ---------- histórias interativas ----------
  // nos: { cena: [[quem, texto]] (quem = id de personagem ou 'narrador'), pergunta, escolhas: [{ t, consequencia, prox }] }
  // prox aponta para outro nó ou para um final. finais: { titulo, tipo: 'acolhedor' | 'aprendizado', texto, licao }
  const HISTORIAS = [
    {
      id: 'primeiro-dia', cat: 'inclusao', titulo: 'O primeiro dia na escola nova', minutos: 5, personagens: ['lia', 'theo', 'helena'],
      papel: 'Você é o Theo', resumo: 'É o primeiro dia da Lia na escola. Suas escolhas vão mostrar como uma turma pode receber alguém novo.',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'Segunda-feira, 7h. O sinal toca alto e o corredor fica lotado. Perto da escada, uma menina segura um papel com o horário das aulas.'], ['lia', 'Sala 7… Sala 7… Tem gente demais aqui.']],
          pergunta: 'O que o Theo faz?',
          escolhas: [
            { t: 'Se apresentar e oferecer ajuda para chegar à sala 7.', consequencia: 'A Lia olha para o papel e depois para você. "Pode ser. Dá para ir por um caminho com menos gente?" Vocês vão pela escada dos fundos.', prox: 'b' },
            { t: 'Chamar a turma toda para conhecer a novata.', consequencia: 'Em segundos, seis colegas cercam a Lia, todos falando ao mesmo tempo. Ela dá um passo para trás e cobre os ouvidos.', prox: 'c' },
            { t: 'Seguir para a aula. Alguém deve ajudar.', consequencia: 'Ninguém ajuda. A Lia se perde e chega dez minutos atrasada, com a respiração acelerada. A Profª Helena percebe.', prox: 'd' },
          ] },
        b: { cena: [['helena', 'Bom dia, turma! Hoje cada pessoa vai se apresentar contando um assunto de que gosta muito.'], ['narrador', 'Chega a vez da Lia. Ela fala por três minutos sobre os anéis de Saturno, sem parar, com os olhos brilhando. Dois colegas no fundo começam a rir baixinho.']],
          pergunta: 'Quando a Lia termina, o que o Theo faz?',
          escolhas: [
            { t: 'Levantar a mão e perguntar: "Do que os anéis são feitos?"', consequencia: 'A Lia se anima: "Gelo e poeira! Alguns pedaços são do tamanho de uma casa." A turma toda presta atenção e os risos param.', prox: 'f1' },
            { t: 'Ficar quieto para não chamar atenção.', consequencia: 'A Lia percebe os risos, abaixa a cabeça e se senta rápido. O resto da aula ela não fala mais nada.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', 'A Lia está encostada na parede, de olhos fechados. Os colegas continuam perguntando de onde ela veio.']],
          pergunta: 'E agora?',
          escolhas: [
            { t: 'Pedir para o grupo dar espaço e perguntar baixinho se ela quer ir para a sala.', consequencia: 'O grupo se afasta. A Lia respira fundo e acena que sim. "Obrigada. Era muito barulho." Vocês seguem juntos.', prox: 'b' },
            { t: 'Dizer: "Calma, eles só querem ser legais!"', consequencia: 'A Lia não responde. Ela sai andando rápido pelo corredor e só aparece na sala depois que a aula já começou.', prox: 'd' },
          ] },
        d: { cena: [['helena', 'Lia, que bom que você chegou. A escola é grande mesmo. Turma, alguém pode ajudar a Lia a conhecer os caminhos esta semana?'], ['narrador', 'A turma fica em silêncio.']],
          pergunta: 'O Theo…',
          escolhas: [
            { t: 'Se oferece e propõe combinar um ponto de encontro tranquilo antes das aulas.', consequencia: 'A Lia pensa um pouco. "Pode ser na biblioteca? Lá é silencioso." Vocês anotam o combinado no caderno dela.', prox: 'f3' },
            { t: 'Não se oferece; alguém deve aceitar.', consequencia: 'Ninguém aceita. A professora diz que vai pensar em outra solução, e a Lia passa o intervalo sozinha.', prox: 'f2' },
          ] },
      },
      finais: {
        f1: { titulo: 'Uma amizade em órbita', tipo: 'acolhedor', texto: 'No intervalo, a Lia mostra ao Theo os mapas de constelações que desenha. Ele conta que nunca viu Saturno pelo telescópio. Na sexta-feira, os dois se inscrevem juntos no clube de ciências.', licao: 'Demonstrar interesse genuíno pelo que a pessoa ama abre portas. Uma pergunta sincera pode transformar risadas em admiração.' },
        f2: { titulo: 'Um dia para repensar', tipo: 'aprendizado', texto: 'À noite, o Theo lembra da Lia sozinha e percebe que ficar quieto também foi uma escolha. Ele decide que amanhã vai falar com ela.', licao: 'Silêncio e omissão também comunicam. Sempre há uma nova chance de agir diferente: que tal tentar outro caminho nesta história?' },
        f3: { titulo: 'Um ponto de encontro', tipo: 'acolhedor', texto: 'Na manhã seguinte, a Lia está na biblioteca no horário combinado, com um mapa da escola que ela mesma desenhou à noite. Em uma semana, ela já conhece todos os caminhos e ensina um atalho para o Theo.', licao: 'Ajuda prática, combinada com antecedência e do jeito da pessoa, traz segurança e autonomia.' },
      },
    },
    {
      id: 'aniversario-do-davi', cat: 'acolhimento', titulo: 'O aniversário do Davi', minutos: 5, personagens: ['davi', 'marina'],
      papel: 'Você é a Marina', resumo: 'O Davi vai fazer 8 anos. Como organizar uma festa que seja boa de verdade para ele?',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'Faltam três semanas para o aniversário do Davi. Os primos sempre têm festas grandes, com muitos convidados, som alto e surpresas.'], ['marina', 'Quero que este aniversário seja do jeito do Davi.']],
          pergunta: 'Como a Marina planeja a festa?',
          escolhas: [
            { t: 'Perguntar ao Davi, com imagens no aplicativo, o que ele quer na festa.', consequencia: 'O Davi escolhe: "música", "tambor", "baleia", "bolo azul" e mostra três fotos de amigos. Depois aponta para o desenho de uma casa: ele quer a festa em casa.', prox: 'b' },
            { t: 'Fazer uma festa surpresa grande, igual à dos primos.', consequencia: 'A Marina aluga um salão, contrata som e convida quarenta pessoas. Tudo será surpresa.', prox: 'c' },
          ] },
        b: { cena: [['narrador', 'O dia chega. Poucos convidados, música de que o Davi gosta e um bolo azul de baleia. A Marina também preparou um cantinho calmo no quarto, com fones e os brinquedos favoritos dele.'], ['narrador', 'De repente, um balão estoura com um estalo alto. O Davi se assusta e começa a chorar.']],
          pergunta: 'O que a Marina faz?',
          escolhas: [
            { t: 'Oferecer o cantinho calmo, mostrando o símbolo "pausa" no aplicativo.', consequencia: 'O Davi toca em "pausa" e vai para o quarto. Dez minutos depois, ele volta sozinho, com o tambor na mão.', prox: 'f1' },
            { t: 'Pedir que ele volte logo para a mesa, porque os convidados estão esperando.', consequencia: 'O Davi chora mais alto e se joga no chão. Os convidados ficam sem saber o que fazer.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', '"Surpresa!" Quarenta pessoas gritam ao mesmo tempo quando o Davi entra no salão. A música está alta e há luzes coloridas piscando.'], ['narrador', 'O Davi tampa os ouvidos, dá meia-volta e corre para um corredor vazio.']],
          pergunta: 'E agora?',
          escolhas: [
            { t: 'Ir até ele, pedir que baixem o som e perguntar como ele quer continuar.', consequencia: 'No corredor, o Davi aponta no aplicativo: "casa" e depois "bolo". A Marina combina: o som fica baixo e ele entra só para o parabéns, com fones.', prox: 'f3' },
            { t: 'Trazê-lo de volta para cantar parabéns com todo mundo.', consequencia: 'O Davi resiste, chorando. O parabéns é cantado às pressas e ele não chega perto do bolo.', prox: 'f2' },
          ] },
      },
      finais: {
        f1: { titulo: 'Parabéns no ritmo do Davi', tipo: 'acolhedor', texto: 'O Davi toca tambor com os amigos e todos acompanham a batida dele no parabéns. No fim, ele procura um símbolo no aplicativo e mostra para a Marina: "feliz".', licao: 'Planejar com a pessoa, e não só para ela, e prever pausas antes de precisar delas transforma uma festa.' },
        f2: { titulo: 'Uma festa para quem?', tipo: 'aprendizado', texto: 'A festa termina mais cedo. À noite, a Marina percebe que o choro do Davi não era birra: era o jeito de ele dizer que estava sobrecarregado.', licao: 'Comportamentos também são comunicação. Sobrecarga não é birra, e pausas ajudam mais do que insistência. Tente outro caminho para ver a diferença.' },
        f3: { titulo: 'Mudando a rota', tipo: 'acolhedor', texto: 'Com o som baixo e os fones, o Davi assopra as velas e come o bolo sentado ao lado da mãe. Para o próximo ano, ele já escolheu: festa em casa.', licao: 'Mesmo quando o plano não funciona, dá para ajustar no meio do caminho ouvindo a pessoa.' },
      },
    },
    {
      id: 'mudanca-no-restaurante', cat: 'rotina', titulo: 'Mudanças no restaurante', minutos: 5, personagens: ['rafa'],
      papel: 'Você é a gerente do restaurante', resumo: 'O cardápio e os horários vão mudar no mês que vem. Como comunicar isso à equipe da cozinha, onde o Rafa trabalha?',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'O restaurante vai abrir também para o almoço, e o cardápio terá pratos novos. A mudança começa em quatro semanas.'], ['rafa', 'Ouvi um boato de que vai mudar alguma coisa. É verdade?']],
          pergunta: 'Como você comunica a mudança?',
          escolhas: [
            { t: 'Marcar uma reunião com aviso prévio, pauta e um resumo por escrito para todos.', consequencia: 'Você responde ao Rafa: "É verdade. Na quinta, às 15h, explico tudo numa reunião, e depois mando um resumo por escrito." Ele anota no celular.', prox: 'b' },
            { t: 'Avisar rapidamente no corredor, no meio do expediente.', consequencia: 'Entre um pedido e outro você diz: "Vai mudar o horário e o cardápio, depois a gente vê os detalhes." O Rafa fica parado, com várias perguntas.', prox: 'c' },
          ] },
        b: { cena: [['narrador', 'Na reunião, o Rafa faz muitas perguntas: o horário exato de entrada, quem prepara cada prato novo, onde ficarão os ingredientes. Dois colegas suspiram e olham o relógio.']],
          pergunta: 'Como você reage?',
          escolhas: [
            { t: 'Responder e agradecer: "Essas perguntas ajudam a deixar tudo claro para todo mundo."', consequencia: 'Uma colega aproveita: "Eu também tinha dúvida sobre os ingredientes." A reunião termina com um quadro de tarefas completo.', prox: 'f1' },
            { t: 'Pedir que ele guarde as perguntas para uma conversa em particular depois.', consequencia: 'O Rafa concorda, mas fica quieto o resto da reunião. Mais tarde, vocês conversam e esclarecem tudo.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', 'No dia seguinte, o Rafa prepara a massa no horário antigo e ela não fica pronta a tempo. Ele parece muito ansioso e repete que ninguém explicou direito.']],
          pergunta: 'O que você faz?',
          escolhas: [
            { t: 'Conversar com ele em particular, reconhecer a falha na comunicação e enviar as mudanças por escrito.', consequencia: 'O Rafa lê o documento duas vezes e faz três perguntas. "Agora sim, entendi. Obrigado por escrever."', prox: 'f3' },
            { t: 'Chamar a atenção dele na frente da equipe pelo atraso.', consequencia: 'A cozinha fica em silêncio. O Rafa termina o turno sem falar com ninguém e, na semana seguinte, pede para mudar de equipe.', prox: 'f4' },
          ] },
      },
      finais: {
        f1: { titulo: 'Receita clara', tipo: 'acolhedor', texto: 'Na estreia do almoço, a cozinha funciona como um relógio. O Rafa sugere uma tabela de preparo que toda a equipe passa a usar.', licao: 'Aviso prévio, pauta e registro por escrito ajudam a todos. Perguntas específicas não atrasam: evitam erros.' },
        f2: { titulo: 'Funcionou, mas dava para ser melhor', tipo: 'aprendizado', texto: 'Tudo fica esclarecido, mas o Rafa sentiu que as perguntas dele eram um incômodo. Ele passa a falar menos nas reuniões.', licao: 'Conversas em particular são úteis, mas valorizar as perguntas em público evita que alguém se sinta "o problema". Experimente o outro caminho.' },
        f3: { titulo: 'Ajustando o tempero', tipo: 'acolhedor', texto: 'Depois do recomeço, o Rafa se adapta bem aos novos horários. A partir dali, toda mudança no restaurante passa a ser enviada também por escrito.', licao: 'Reconhecer uma falha de comunicação e corrigi-la com clareza reconstrói a confiança.' },
        f4: { titulo: 'Uma cozinha em silêncio', tipo: 'aprendizado', texto: 'O restaurante perde a parceria com um ótimo cozinheiro. O problema não era o Rafa: era a forma como a mudança foi comunicada.', licao: 'Expor alguém por um erro que veio de uma comunicação confusa afasta as pessoas. Volte e veja como poderia ter sido.' },
      },
    },
    {
      id: 'grupo-de-mensagens', cat: 'comunicacao', titulo: 'O grupo de mensagens', minutos: 5, personagens: ['bruna'],
      papel: 'Você é a Júlia, amiga da Bruna', resumo: 'As amigas combinam uma viagem pelo celular, e uma mensagem curta da Bruna é mal interpretada.',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'No grupo "Viagem das amigas", todas mandam figurinhas animadas sobre a casa na praia. A Bruna responde apenas: "Ok."'], ['narrador', 'A Paula escreve no privado para você: "Acho que a Bruna ficou brava com a ideia."']],
          pergunta: 'O que a Júlia faz?',
          escolhas: [
            { t: 'Mandar uma mensagem privada para a Bruna perguntando diretamente como ela está se sentindo sobre a viagem.', consequencia: 'A Bruna responde: "Não estou brava! Gostei da ideia. Só estou pensando em uma coisa sobre os quartos."', prox: 'b' },
            { t: 'Escrever no grupo: "Gente, acho que a Bruna ficou brava."', consequencia: 'O grupo fica em silêncio. Alguns minutos depois, aparece o aviso: "Bruna saiu do grupo".', prox: 'c' },
          ] },
        b: { cena: [['bruna', 'Eu preciso de um tempo sozinha à noite para descansar. Dividir quarto com todo mundo seria difícil para mim. Fiquei sem saber como falar isso.']],
          pergunta: 'Como a Júlia ajuda?',
          escolhas: [
            { t: 'Sugerir no grupo, sem expor a Bruna, que cada uma diga o que precisa para a viagem ser boa.', consequencia: 'Uma amiga diz que precisa dormir cedo, outra que quer uma tarde livre. A Bruna pede um quarto pequeno só para ela, e ninguém estranha.', prox: 'f1' },
            { t: 'Contar ao grupo exatamente o que a Bruna disse no privado.', consequencia: 'As amigas concordam com o quarto separado, mas a Bruna fica desconfortável: ela queria contar do jeito dela.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', 'A Bruna não respondeu mais ninguém. A viagem ficou sem data.']],
          pergunta: 'E agora?',
          escolhas: [
            { t: 'Pedir desculpas a ela no privado e perguntar como prefere conversar sobre a viagem.', consequencia: 'Horas depois, ela responde: "Obrigada por perguntar. Eu não estava brava, só sou objetiva. Prefiro falar por mensagem."', prox: 'f3' },
            { t: 'Deixar pra lá. Se ela quiser, volta.', consequencia: 'A viagem acontece sem a Bruna. Ninguém sabe ao certo por que ela saiu.', prox: 'f4' },
          ] },
      },
      finais: {
        f1: { titulo: 'Uma viagem do jeito de cada uma', tipo: 'acolhedor', texto: 'A viagem é ótima. Todas descobrem que tinham pequenas necessidades e que falar delas deixou tudo mais leve.', licao: 'Perguntar diretamente evita interpretações erradas. Criar espaço para todas falarem inclui sem expor ninguém.' },
        f2: { titulo: 'Confiança é delicada', tipo: 'aprendizado', texto: 'A viagem acontece, mas a Bruna passa a contar menos coisas para a Júlia.', licao: 'O que alguém conta em particular pertence a essa pessoa. Ajudar inclui perguntar antes de compartilhar. Tente outro caminho.' },
        f3: { titulo: 'Reconectando', tipo: 'acolhedor', texto: 'A Bruna volta ao grupo. Ela explica que "Ok." era só "ok". As amigas riem juntas e combinam que, na dúvida, é só perguntar.', licao: 'Mensagens curtas não são sinal de raiva. Quando erramos, pedir desculpas e perguntar como a pessoa prefere se comunicar reconstrói pontes.' },
        f4: { titulo: 'Mensagens sem resposta', tipo: 'aprendizado', texto: 'A amizade esfria. Meses depois, a Júlia ainda pensa no "Ok." que ninguém perguntou o que significava.', licao: 'Supor o que o outro sente, em vez de perguntar, pode afastar pessoas. Volte e veja outro caminho.' },
      },
    },
    // ---------- Fase 2: novas histórias ----------
    {
      id: 'onibus-lotado', cat: 'acolhimento', titulo: 'O ônibus lotado', minutos: 5, personagens: ['lia'], novo: true,
      papel: 'Você é um passageiro', resumo: 'O ônibus está cheio e barulhento. Uma adolescente perto de você parece passar mal. Suas escolhas mudam a viagem.',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'Seis da tarde. O ônibus freia, buzina e todo mundo se aperta. Perto da porta, a Lia cobre os ouvidos e fecha os olhos.'], ['lia', '…muito barulho… muito barulho…']],
          pergunta: 'O que você faz?',
          escolhas: [
            { t: 'Perguntar com calma, de longe, se ela precisa de alguma coisa.', consequencia: 'A Lia abre um olho e balança a cabeça devagar. Ela aponta para o banco vazio do fundo, perto da janela.', prox: 'b' },
            { t: 'Tocar no ombro dela para chamar sua atenção.', consequencia: 'A Lia leva um susto e se encolhe ainda mais. Algumas pessoas começam a olhar.', prox: 'c' },
            { t: 'Comentar com outra pessoa que ela está fazendo drama.', consequencia: 'A pessoa ao lado ri. A Lia ouve e aperta mais as mãos contra os ouvidos.', prox: 'c' },
          ] },
        b: { cena: [['narrador', 'O banco do fundo está ao seu lado. Uma mulher ia se sentar nele.']],
          pergunta: 'E agora?',
          escolhas: [
            { t: 'Pedir gentilmente se a Lia pode se sentar ali, porque ela não está bem.', consequencia: 'A mulher sorri e cede o lugar. A Lia se senta perto da janela, coloca o capuz e respira devagar.', prox: 'f1' },
            { t: 'Deixar quieto; não é da sua conta.', consequencia: 'A mulher se senta. A Lia continua de pé, cada vez mais tensa, até descer no ponto seguinte, antes do dela.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', 'A Lia está tremendo. As pessoas em volta continuam olhando e alguém pega o celular para filmar.']],
          pergunta: 'O que você faz?',
          escolhas: [
            { t: 'Pedir para não filmarem e abrir espaço em volta dela.', consequencia: 'O rapaz guarda o celular. Com mais espaço, a Lia consegue se apoiar no ferro e respirar.', prox: 'b' },
            { t: 'Filmar também; pode viralizar.', consequencia: 'A Lia percebe as câmeras, esconde o rosto e desce correndo no próximo ponto.', prox: 'f2' },
          ] },
      },
      finais: {
        f1: { titulo: 'Uma viagem possível', tipo: 'acolhedor', texto: 'Dois pontos depois, a Lia tira o capuz e diz baixinho: “Obrigada. Era barulho demais.” Ela desce no ponto certo, mais tranquila.', licao: 'Perguntar de forma calma, sem tocar, e diminuir estímulos — como um lugar mais afastado — pode transformar uma sobrecarga em algo suportável.' },
        f2: { titulo: 'O ponto errado', tipo: 'aprendizado', texto: 'A Lia desce longe de casa e precisa ligar para alguém buscá-la. Você fica pensando no que poderia ter feito diferente.', licao: 'Sobrecarga não é drama. Filmar, comentar ou ignorar aumenta o sofrimento. Que tal voltar e tentar outro caminho?' },
      },
    },
    {
      id: 'colega-nova', cat: 'inclusao', titulo: 'A colega nova no trabalho', minutos: 5, personagens: ['bruna'], novo: true,
      papel: 'Você trabalha na mesma equipe', resumo: 'A Bruna começa hoje na sua equipe. Suas escolhas podem facilitar — ou dificultar — a primeira semana dela.',
      inicio: 'a',
      nos: {
        a: { cena: [['narrador', 'Segunda de manhã. O gestor apresenta a Bruna e sai para uma reunião. Ela está com o notebook novo e uma lista de tarefas sem explicação.'], ['bruna', 'Desculpa… o que significa “alinhar com o time até EOD”?']],
          pergunta: 'Como você responde?',
          escolhas: [
            { t: 'Explicar de forma direta: “Até o fim do dia, combinar com a equipe o que você vai fazer. Posso te mostrar como.”', consequencia: 'A Bruna anota tudo. “Obrigada. Prefiro assim, bem explicado.”', prox: 'b' },
            { t: 'Rir: “Logo você aprende o nosso dialeto.”', consequencia: 'A Bruna sorri sem graça e não pergunta mais nada pelo resto da manhã.', prox: 'c' },
          ] },
        b: { cena: [['narrador', 'À tarde, a equipe marca uma reunião de última hora numa sala pequena e barulhenta. A Bruna fica visivelmente desconfortável.']],
          pergunta: 'O que você sugere?',
          escolhas: [
            { t: 'Propor uma pauta escrita e a opção de a Bruna mandar as contribuições por mensagem.', consequencia: 'A reunião fica mais curta e organizada. A Bruna manda três ideias por escrito — duas são adotadas.', prox: 'f1' },
            { t: 'Não dizer nada; reunião é assim mesmo.', consequencia: 'A Bruna quase não fala. No fim, alguém comenta que ela parece desinteressada.', prox: 'f2' },
          ] },
        c: { cena: [['narrador', 'No fim do dia, a Bruna entrega uma tarefa diferente do que o gestor queria. Ela não tinha entendido o pedido.']],
          pergunta: 'O que você faz?',
          escolhas: [
            { t: 'Ajudar a esclarecer o pedido e sugerir que as instruções venham por escrito.', consequencia: 'O gestor concorda em mandar as tarefas por escrito. No dia seguinte, a Bruna entrega tudo certo e antes do prazo.', prox: 'f1' },
            { t: 'Comentar com a equipe que ela não está dando conta.', consequencia: 'O comentário se espalha. A Bruna percebe e passa a evitar a equipe.', prox: 'f2' },
          ] },
      },
      finais: {
        f1: { titulo: 'Uma equipe mais clara', tipo: 'acolhedor', texto: 'No fim da semana, a equipe adota pautas escritas e instruções claras para todo mundo. Até quem não é autista diz que ficou mais fácil trabalhar.', licao: 'Comunicação direta e por escrito, sem jargões, é um ajuste simples que ajuda colegas autistas — e a equipe inteira.' },
        f2: { titulo: 'Uma semana difícil', tipo: 'aprendizado', texto: 'A Bruna termina a semana exausta e pensando se deve continuar. A equipe perde uma colega competente sem nem perceber por quê.', licao: 'Interpretar diferenças de comunicação como falta de interesse ou de capacidade exclui. Experimente voltar e fazer outra escolha.' },
      },
    },
  ];

  // ---------- pontos, níveis e medalhas ----------
  // Pontos premiam a PARTICIPAÇÃO e a reflexão. Em cada atividade vale a MELHOR conclusão (refazer não acumula pontos sem fim).
  const PONTOS = { desafioConcluido: 10, escolhaAcolhedora: 10, historiaConcluida: 20, finalAcolhedor: 20, finalAprendizado: 10 };
  const NIVEIS = [
    { n: 1, nome: 'Primeiros passos', min: 0 },
    { n: 2, nome: 'Curiosidade', min: 60 },
    { n: 3, nome: 'Escuta atenta', min: 150 },
    { n: 4, nome: 'Ponte de inclusão', min: 260 },
    { n: 5, nome: 'Embaixada do acolhimento', min: 380 },
  ];

  // Medalhas criadas antes da Fase 2 valem para o conjunto ORIGINAL de atividades: acrescentar conteúdo novo não pode
  // tirar de ninguém uma medalha já conquistada. As atividades novas (novo: true) têm medalhas próprias.
  const ORIGINAIS = (lista) => lista.filter((a) => !a.novo);
  const porCat = (cat) => ORIGINAIS(DESAFIOS).filter((d) => d.cat === cat).map((d) => d.id);
  const NOVAS = () => [...DESAFIOS, ...HISTORIAS].filter((a) => a.novo).map((a) => a.id);
  const MEIO_CAMINHO = 240;   // metade dos 480 pontos do conjunto original
  // check(estado) recebe o resumo acumulado até aquele momento (veja resumo()).
  const MEDALHAS = [
    { id: 'primeira-peca', nome: 'Primeira peça', desc: 'Concluiu a primeira atividade do Mundo TEA.', icone: 'puzzlePiece', cor: '#1F5FE0', check: (s) => s.concluidas >= 1 },
    { id: 'voz-e-escuta', nome: 'Voz e escuta', desc: 'Concluiu todos os desafios de Comunicação.', icone: 'messageCircle', cor: '#3F72E0', check: (s) => porCat('comunicacao').every((id) => s.feitas.has(id)) },
    { id: 'todo-mundo-junto', nome: 'Todo mundo junto', desc: 'Concluiu todos os desafios de Inclusão.', icone: 'users', cor: '#2E9B64', check: (s) => porCat('inclusao').every((id) => s.feitas.has(id)) },
    { id: 'dia-previsivel', nome: 'Dia previsível', desc: 'Concluiu todos os desafios de Rotina.', icone: 'calendarClock', cor: '#D99218', check: (s) => porCat('rotina').every((id) => s.feitas.has(id)) },
    { id: 'porto-seguro', nome: 'Porto seguro', desc: 'Concluiu todos os desafios de Acolhimento.', icone: 'heart', cor: '#E5604C', check: (s) => porCat('acolhimento').every((id) => s.feitas.has(id)) },
    { id: 'olhar-atento', nome: 'Olhar atento', desc: 'Escolheu a atitude mais acolhedora em todas as perguntas de um desafio.', icone: 'eye', cor: '#0B84A5', check: (s) => s.desafiosPerfeitos >= 1 },
    { id: 'contadora-de-historias', nome: 'Contador(a) de histórias', desc: 'Chegou ao final de todas as histórias.', icone: 'bookOpen', cor: '#B0569A', check: (s) => ORIGINAIS(HISTORIAS).every((h) => s.feitas.has(h.id)) },
    { id: 'outros-caminhos', nome: 'Outros caminhos', desc: 'Descobriu dois finais diferentes na mesma história.', icone: 'compass', cor: '#6C7CF0', check: (s) => Object.values(s.finais).some((f) => f.size >= 2) },
    { id: 'tentar-de-novo', nome: 'Tentar de novo', desc: 'Refez uma atividade para ver o que mudava.', icone: 'rotate', cor: '#2E9B64', check: (s) => s.refeitas >= 1 },
    { id: 'meio-caminho', nome: 'Meio do caminho', desc: 'Alcançou metade dos pontos do Mundo TEA.', icone: 'target', cor: '#D99218', check: (s) => s.pontos >= MEIO_CAMINHO },
    { id: 'mundo-completo', nome: 'Mundo completo', desc: 'Concluiu os 8 primeiros desafios e as 4 primeiras histórias.', icone: 'star', cor: '#E5604C', check: (s) => [...ORIGINAIS(DESAFIOS), ...ORIGINAIS(HISTORIAS)].every((a) => s.feitas.has(a.id)) },
    // Fase 2
    { id: 'quatro-cantos', nome: 'Quatro cantos', desc: 'Concluiu pelo menos um desafio de cada categoria.', icone: 'compass', cor: '#0B84A5', check: (s) => CATEGORIAS.every((c) => DESAFIOS.some((d) => d.cat === c.id && s.feitas.has(d.id))) },
    { id: 'cotidiano-em-cena', nome: 'Cotidiano em cena', desc: 'Concluiu os novos desafios: consulta, festa, feriado e pedir espaço.', icone: 'calendar', cor: '#2E9B8A', check: (s) => DESAFIOS.filter((d) => d.novo).every((d) => s.feitas.has(d.id)) },
    { id: 'novas-historias', nome: 'Novas histórias', desc: 'Chegou ao final das histórias do ônibus e da colega nova.', icone: 'bookOpen', cor: '#6C7CF0', check: (s) => HISTORIAS.filter((h) => h.novo).every((h) => s.feitas.has(h.id)) },
    { id: 'tudo-explorado', nome: 'Tudo explorado', desc: 'Concluiu todas as atividades do Mundo TEA, inclusive as novas.', icone: 'starFilled', cor: '#D99218', check: (s) => [...DESAFIOS, ...HISTORIAS].every((a) => s.feitas.has(a.id)) },
  ];

  // ---------- regras ----------
  // Para saber mais: materiais REAIS da Biblioteca (ids de js/catalog*.js, com link conferido; testado em conteudos.test.js).
  const MATERIAIS = {
    'tempo-de-resposta': [313, 674], 'mensagem-clara': [344, 646], 'trabalho-em-grupo': [654, 630], 'lugar-para-todos': [645, 650],
    'quando-o-plano-muda': [211, 323], 'manha-organizada': [205, 211], 'sobrecarga-no-mercado': [318, 206], 'contar-sobre-si': [527, 574],
    'na-consulta': [135, 585], 'festa-da-turma': [650, 338], 'feriado-diferente': [208, 323], 'pedir-espaco': [615, 344],
    'primeiro-dia': [338, 130], 'aniversario-do-davi': [317, 311], 'mudanca-no-restaurante': [616, 344], 'grupo-de-mensagens': [625, 624],
    'onibus-lotado': [318, 218], 'colega-nova': [637, 512],
  };
  const materiais = (id) => MATERIAIS[id] || [];
  const desafio = (id) => DESAFIOS.find((d) => d.id === id) || null;
  const historia = (id) => HISTORIAS.find((h) => h.id === id) || null;
  const atividade = (id) => desafio(id) || historia(id);
  const tipoDe = (id) => (desafio(id) ? 'desafio' : historia(id) ? 'historia' : null);
  const personagem = (id) => PERSONAGENS.find((p) => p.id === id) || null;
  const categoria = (id) => CATEGORIAS.find((c) => c.id === id) || null;
  const maxDesafio = (d) => PONTOS.desafioConcluido + d.perguntas.length * PONTOS.escolhaAcolhedora;
  const maxHistoria = () => PONTOS.historiaConcluida + PONTOS.finalAcolhedor;
  function pontosMaximos() { return DESAFIOS.reduce((n, d) => n + maxDesafio(d), 0) + HISTORIAS.length * maxHistoria(); }
  const nivelDe = (pontos) => NIVEIS.reduce((a, n) => (pontos >= n.min ? n : a), NIVEIS[0]);

  // Desafio: respostas = índice da alternativa ESCOLHIDA PRIMEIRO em cada pergunta (na ordem).
  function pontuarDesafio(id, respostas) {
    const d = desafio(id);
    if (!d) return { erro: 'Desafio não encontrado.', status: 404 };
    if (!Array.isArray(respostas) || respostas.length !== d.perguntas.length) return { erro: 'Responda todas as perguntas do desafio.', status: 400 };
    let acolhedoras = 0;
    for (let i = 0; i < d.perguntas.length; i++) {
      const r = respostas[i], alts = d.perguntas[i].alternativas;
      if (!Number.isInteger(r) || r < 0 || r >= alts.length) return { erro: 'Resposta inválida.', status: 400 };
      if (alts[r].melhor) acolhedoras++;
    }
    return { kind: 'desafio', ref: id, score: acolhedoras, total: d.perguntas.length, outcome: null,
      points: PONTOS.desafioConcluido + acolhedoras * PONTOS.escolhaAcolhedora, max: maxDesafio(d) };
  }

  // História: caminho = índices das escolhas feitas, do início até um final.
  function percorrerHistoria(id, caminho) {
    const h = historia(id);
    if (!h) return { erro: 'História não encontrada.', status: 404 };
    if (!Array.isArray(caminho) || caminho.length < 1 || caminho.length > 12) return { erro: 'Caminho inválido.', status: 400 };
    let atual = h.inicio;
    for (let i = 0; i < caminho.length; i++) {
      const no = h.nos[atual], c = caminho[i];
      if (!no || !Number.isInteger(c) || c < 0 || c >= no.escolhas.length) return { erro: 'Caminho inválido.', status: 400 };
      atual = no.escolhas[c].prox;
      if (h.finais[atual]) {
        if (i !== caminho.length - 1) return { erro: 'Caminho inválido.', status: 400 };
        const f = h.finais[atual];
        return { kind: 'historia', ref: id, score: null, total: null, outcome: atual, tipo: f.tipo,
          points: PONTOS.historiaConcluida + (f.tipo === 'acolhedor' ? PONTOS.finalAcolhedor : PONTOS.finalAprendizado), max: maxHistoria() };
      }
    }
    return { erro: 'A história ainda não chegou a um final.', status: 400 };
  }

  // Resumo a partir dos registros de conclusão [{ kind, ref, points, score, total, outcome, created_at }] (qualquer ordem).
  // Registros de atividades que não existem mais são ignorados. Medalhas trazem a data em que foram conquistadas.
  function resumo(registros) {
    const lista = (Array.isArray(registros) ? registros : [])
      .filter((r) => r && tipoDe(r.ref) === r.kind)
      .map((r) => ({ ...r, points: Number(r.points) || 0, at: r.created_at ? new Date(r.created_at).toISOString() : null }))
      .sort((a, b) => String(a.at).localeCompare(String(b.at)) || (Number(a.id) || 0) - (Number(b.id) || 0));
    const s = { pontos: 0, concluidas: 0, feitas: new Set(), melhor: {}, vezes: {}, finais: {}, refeitas: 0, desafiosPerfeitos: 0 };
    const medalhas = {};
    for (const r of lista) {
      s.vezes[r.ref] = (s.vezes[r.ref] || 0) + 1;
      if (s.vezes[r.ref] === 2) s.refeitas++;
      if (!s.feitas.has(r.ref)) { s.feitas.add(r.ref); s.concluidas++; }
      const antes = s.melhor[r.ref] || 0;
      if (r.points > antes) { s.pontos += r.points - antes; s.melhor[r.ref] = r.points; }
      if (r.kind === 'historia' && r.outcome) (s.finais[r.ref] ||= new Set()).add(r.outcome);
      if (r.kind === 'desafio' && Number(r.total) > 0 && Number(r.score) === Number(r.total) && !s[`perf:${r.ref}`]) { s[`perf:${r.ref}`] = true; s.desafiosPerfeitos++; }
      for (const m of MEDALHAS) if (!medalhas[m.id] && m.check(s)) medalhas[m.id] = r.at;
    }
    const nivel = nivelDe(s.pontos);
    const prox = NIVEIS.find((n) => n.min > s.pontos) || null;
    const atividades = {};
    for (const a of [...DESAFIOS, ...HISTORIAS]) {
      const tipo = tipoDe(a.id);
      const feitos = lista.filter((r) => r.ref === a.id);
      atividades[a.id] = { tipo, concluida: feitos.length > 0, vezes: feitos.length, melhor: s.melhor[a.id] || 0,
        max: tipo === 'desafio' ? maxDesafio(a) : maxHistoria(), ultima: feitos.length ? feitos[feitos.length - 1].at : null,
        finais: tipo === 'historia' ? [...(s.finais[a.id] || [])] : undefined,
        totalFinais: tipo === 'historia' ? Object.keys(a.finais).length : undefined };
    }
    return {
      pontos: s.pontos, pontosMaximos: pontosMaximos(), concluidas: s.concluidas, totalAtividades: DESAFIOS.length + HISTORIAS.length,
      nivel: { n: nivel.n, nome: nivel.nome, min: nivel.min, proximo: prox ? { n: prox.n, nome: prox.nome, min: prox.min, faltam: prox.min - s.pontos } : null },
      medalhas: MEDALHAS.map((m) => ({ id: m.id, nome: m.nome, desc: m.desc, icone: m.icone, cor: m.cor, conquistada: !!medalhas[m.id], em: medalhas[m.id] || null })),
      atividades,
    };
  }

  // Medalhas conquistadas por uma nova conclusão (compara o resumo antes e depois).
  function novasMedalhas(antes, depois) {
    const tinha = new Set(antes.medalhas.filter((m) => m.conquistada).map((m) => m.id));
    return depois.medalhas.filter((m) => m.conquistada && !tinha.has(m.id)).map(({ id, nome, desc, icone, cor }) => ({ id, nome, desc, icone, cor }));
  }

  // Histórico legível (mais recentes primeiro, até 50) a partir dos registros.
  function historico(registros) {
    return (Array.isArray(registros) ? registros : []).filter((r) => r && tipoDe(r.ref) === r.kind)
      .map((r) => ({ ...r, at: r.created_at ? new Date(r.created_at).toISOString() : null }))
      .sort((a, b) => String(b.at).localeCompare(String(a.at)) || (Number(b.id) || 0) - (Number(a.id) || 0))
      .slice(0, 50)
      .map((r) => {
        const h = r.kind === 'historia' ? historia(r.ref) : null;
        const f = h && h.finais[r.outcome] ? h.finais[r.outcome] : null;
        return { id: r.id, tipo: r.kind, ref: r.ref, titulo: atividade(r.ref).titulo, pontos: Number(r.points) || 0,
          acolhedoras: r.score === null || r.score === undefined ? null : Number(r.score), perguntas: r.total === null || r.total === undefined ? null : Number(r.total),
          final: f ? { id: r.outcome, titulo: f.titulo, tipo: f.tipo } : null, em: r.at };
      });
  }

  // Progresso completo (formato de GET /api/mundo/progresso).
  const progresso = (registros, persisted = true) => ({ persisted, ...resumo(registros), historico: historico(registros) });

  // Resposta de uma conclusão (formato de POST .../concluir): compara antes e depois do novo registro.
  function respostaConclusao(antes, resultado, depois) {
    const ra = resumo(antes), rd = resumo(depois);
    const melhorAntes = ra.atividades[resultado.ref].melhor;
    return {
      resultado: { tipo: resultado.kind, ref: resultado.ref, pontos: resultado.points, max: resultado.max,
        acolhedoras: resultado.score, perguntas: resultado.total, final: resultado.outcome, tipoFinal: resultado.tipo || null,
        ganhou: Math.max(0, resultado.points - melhorAntes),   // quanto o TOTAL subiu: em cada atividade vale a melhor conclusão
        recorde: resultado.points > melhorAntes && melhorAntes > 0 },
      novasMedalhas: novasMedalhas(ra, rd),
      progresso: progresso(depois),
    };
  }

  return { CATEGORIAS, PERSONAGENS, DESAFIOS, HISTORIAS, PONTOS, NIVEIS, MEDALHAS, desafio, historia, atividade, tipoDe, personagem, categoria,
    pontosMaximos, nivelDe, MATERIAIS, materiais, pontuarDesafio, percorrerHistoria, resumo, novasMedalhas, historico, progresso, respostaConclusao };
});
