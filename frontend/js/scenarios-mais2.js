// ============================================================
// Simulador — cenários adicionais (parte 2). Usa o auxiliar `_o` definido em scenarios-mais.js.
// ============================================================
SIM_SCENARIOS.push(
  // ------------------------------------------------------------------ 13
  {
    id: 'onibus-desvio', ctx: 'publico', title: 'Imprevisto no transporte público', color: '#54B27A', icon: 'compass', minutes: 5, place: 'Ponto de ônibus, fim da tarde',
    intro: 'Você espera o ônibus de sempre, mas um aviso diz que a linha mudou de trajeto hoje. Ao lado, uma pessoa também parece confusa.',
    cast: [{ id: 'mulher', name: 'Dona Célia', role: 'Passageira', color: '#F2B84B' }, { id: 'fiscal', name: 'Fiscal', role: 'Funcionário do ponto', color: '#4D8DFF' }],
    nodes: {
      a: { step: 1, scene: [['mulher', 'Você também pega este ônibus? Disseram que mudou o caminho hoje.']], prompt: 'Você precisa descobrir como chegar. O que faz?',
        options: [
          _o('Sim. Você sabe por onde ele passa agora?', 'Pergunta a ela', [['mulher', 'Ouvi que vai pela avenida nova. Mas o fiscal ali sabe melhor.']], 'Perguntar a quem está perto é rápido, mas a informação pode estar incompleta. Ela mesma indicou quem confirma.', ['Perguntar só "Sabe o caminho novo?".', 'Olhar o aviso e depois confirmar com o fiscal.'], 'b1'),
          _o('Abrir o aplicativo de trajetos no celular.', 'Consulta sozinho', [['mulher', 'Ah, que bom que você tem isso! Deu alguma coisa?']], 'Usar uma ferramenta que você domina dá autonomia. A informação do aplicativo pode demorar a atualizar, então vale confirmar.', ['Comparar com o aviso do ponto.', 'Mostrar a tela para quem estiver ao lado.'], 'b2'),
          _o('Ir até o fiscal e perguntar.', 'Procura quem trabalha ali', [['fiscal', 'Oi! A linha desvia pela avenida nova hoje, por causa da obra.']], 'Perguntar a quem trabalha no local costuma dar a informação mais segura. Dá para ir direto ao ponto.', ['Pedir para anotar o novo trajeto.', 'Perguntar o tempo extra do desvio.'], 'b1'),
        ] },
      b1: { step: 2, scene: [['fiscal', 'Seu destino fica depois da obra. Você desce no ponto da praça e anda dois quarteirões.']], prompt: 'O trajeto mudou. Como você lida com isso?',
        options: [
          _o('Pode repetir os quarteirões? Quero anotar.', 'Pede para repetir', [['fiscal', 'Claro: praça, depois esquerda, depois direita.']], 'Pedir para repetir e anotar reduz erro e ansiedade. Quem informa normalmente não se incomoda.', ['Tirar uma foto do aviso.', 'Perguntar se há um ponto de referência.'], 'c'),
          _o('Prefiro ficar até o ônibus anterior, que faz o trajeto de sempre.', 'Troca de linha', [['fiscal', 'Tem outra linha que passa em 10 minutos e chega perto.']], 'Escolher uma linha conhecida é uma estratégia válida. Dá para pedir alternativas ao fiscal.', ['Perguntar o horário certo da outra linha.', 'Ligar para alguém da família avisando.'], 'c'),
          _o('Pedir para alguém avisar quando for a minha parada.', 'Pede ajuda no trajeto', [['mulher', 'Eu desço na praça também, te aviso!']], 'Pedir que alguém avise a parada ajuda quando o ambiente está confuso. Muitas pessoas se oferecem de bom grado.', ['Pedir ao motorista para avisar.', 'Usar o alarme de destino do celular.'], 'c'),
        ] },
      b2: { step: 2, scene: [['mulher', 'O que o aplicativo mostrou? Eu fico nervosa com mudança de trajeto.']], prompt: 'Ela também está tensa. O que responde?',
        options: [
          _o('Mostra que vai pela avenida nova. Vamos descer na praça.', 'Compartilha', [['mulher', 'Obrigada, filho. Me sinto mais calma.']], 'Compartilhar uma informação clara ajuda os dois. Ser útil ao outro também pode fazer você se sentir mais seguro.', ['Mostrar a tela do celular.', 'Dizer "Eu também fico nervoso com mudanças".'], 'c'),
          _o('Prefiro conferir com o fiscal antes de dizer.', 'Confirma antes', [['mulher', 'Boa ideia, vou junto.']], 'Conferir antes de afirmar evita passar uma informação errada. É um cuidado válido.', ['Dizer "Ainda estou conferindo".', 'Pedir ao fiscal para falar com ela também.'], 'c'),
          _o('Não sei explicar agora. Estou tentando me organizar.', 'Pede espaço', [['mulher', 'Tudo bem, fica com calma. Eu pergunto lá.']], 'Dizer que está se organizando é uma frase curta e honesta. Muitas pessoas entendem.', ['Oferecer-se para falar quando estiver pronto.', 'Respirar fundo antes de responder.'], 'c'),
        ] },
      c: { step: 3, scene: [['mulher', '(No ônibus.) Está cheio hoje, né? Quer sentar aqui? Tem um lugar.']], prompt: 'O ônibus está lotado. O que você faz?',
        options: [
          _o('Aceito, obrigado. Fico mais tranquilo sentado.', 'Aceita', [['mulher', 'Fica à vontade.']], 'Aceitar um assento ajuda a se organizar em ambiente cheio. Você pode aceitar sem se justificar.', ['Perguntar se ela prefere ficar sentada.', 'Escolher um assento perto da porta.'], 'fim'),
          _o('Prefiro ficar em pé, perto da porta, para sair mais fácil.', 'Escolhe o lugar', [['mulher', 'Tudo bem! Eu aviso quando chegar a praça.']], 'Escolher um lugar perto da saída dá sensação de controle. É uma escolha que costuma funcionar.', ['Segurar o corrimão e usar fones.', 'Pedir licença antes de se mexer.'], 'fim'),
          _o('Peço licença e vou para o fundo, onde é mais silencioso.', 'Busca silêncio', [['mulher', 'Boa viagem!']], 'Procurar um canto mais quieto é um jeito de cuidar de si. Avisar que vai se afastar evita mal-entendidos.', ['Colocar fones de ouvido.', 'Ficar de frente para a janela.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Mudanças inesperadas em lugares públicos pedem informação e calma. Você viu como perguntar, confirmar, anotar e escolher onde ficar.', takeaways: ['Confirmar a informação com quem trabalha no lugar é uma boa estratégia.', 'Anotar e pedir para repetir reduz a ansiedade.', 'Escolher onde ficar no transporte é uma decisão sua.'] },
  },

  // ------------------------------------------------------------------ 14
  {
    id: 'atendimento-loja', ctx: 'publico', title: 'Pedir algo e resolver um problema numa loja', color: '#F2B84B', icon: 'target', minutes: 5, place: 'Loja de lanches',
    intro: 'Você pediu um lanche e veio com um ingrediente que você não come. A fila está grande atrás de você, e o atendente parece apressado.',
    cast: [{ id: 'atendente', name: 'Marcos', role: 'Atendente', color: '#EE6F5A' }],
    nodes: {
      a: { step: 1, scene: [['atendente', 'Seu lanche, pode retirar. Próximo!']], prompt: 'O pedido veio diferente do que você pediu. O que faz?',
        options: [
          _o('Com licença, este pedido veio com cebola. Eu pedi sem.', 'Fala o problema', [['atendente', 'Ops! Desculpa, vou trocar agora.']], 'Dizer o problema de forma objetiva e educada costuma resolver rápido. Atendentes estão acostumados com esse tipo de pedido.', ['Mostrar o comprovante do pedido.', 'Pedir para ele repetir o que anotou.'], 'b1'),
          _o('Mostrar o comprovante e apontar o item sem cebola.', 'Mostra', [['atendente', 'Ah, entendi. Deixe-me trocar.']], 'Mostrar o comprovante dá uma prova clara e evita explicações longas. Muita gente prefere comunicar assim.', ['Escrever num papel.', 'Apontar o item e esperar.'], 'b1'),
          _o('Aceitar o lanche e comer, mesmo sem querer.', 'Aceita', [['atendente', 'Algo mais?']], 'Aceitar para evitar conflito é uma escolha possível, mas pode deixar você desconfortável depois. Dá para voltar e pedir a troca.', ['Voltar ao balcão depois.', 'Avisar o atendente com uma frase curta.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['atendente', 'Vai demorar uns cinco minutos para ficar pronto. Pode esperar ali?']], prompt: 'Ele pediu para esperar. Como responde?',
        options: [
          _o('Posso esperar. Vou me sentar naquela mesa.', 'Aceita', [['atendente', 'Eu chamo pelo nome. Qual é o seu?']], 'Esperar em um lugar escolhido por você ajuda a passar o tempo com calma.', ['Pedir para ser chamado pelo número do comprovante.', 'Ficar perto do balcão.'], 'c'),
          _o('Prefiro esperar aqui mesmo, para ver quando ficar pronto.', 'Fica por perto', [['atendente', 'Tudo bem, fique à vontade.']], 'Ficar por perto pode ser mais confortável quando você não gosta de ser chamado de longe. É uma escolha válida.', ['Perguntar quanto falta.', 'Anotar o horário.'], 'c'),
          _o('Pode ser, mas pode me entregar em mãos? Não escuto bem quando chamam alto.', 'Pede um ajuste', [['atendente', 'Pode deixar, eu levo até você.']], 'Pedir um ajuste simples (entregar em mãos) é razoável e costuma ser atendido. Você não precisa explicar demais.', ['Pedir para chamar pelo número em vez do nome.', 'Dizer "Prefiro uma mensagem no visor".'], 'c'),
        ] },
      b2: { step: 2, scene: [['atendente', '(Você volta ao balcão.) Alguma dúvida?']], prompt: 'Você voltou para pedir a troca. Como diz?',
        options: [
          _o('Desculpa incomodar. Pedi sem cebola, e veio com. Posso trocar?', 'Educado e direto', [['atendente', 'Claro! Desculpa, já troco.']], 'Voltar e pedir é possível a qualquer momento. Educação e clareza costumam bastar.', ['Dizer só "Pode trocar, por favor?".', 'Mostrar o lanche.'], 'c'),
          _o('(Apontar para o lanche e para o comprovante.)', 'Gesto', [['atendente', 'Ah, veio errado! Já troco.']], 'Apontar e mostrar também comunica o problema. O atendente entendeu sem você precisar falar.', ['Falar uma frase depois.', 'Usar um cartão de comunicação.'], 'c'),
          _o('Deixar para lá. Eu como só o pão.', 'Desiste', [['atendente', 'Tem certeza? Posso trocar rapidinho.']], 'Desistir pode ser uma escolha para evitar atrito, mas você pode pedir a troca a qualquer hora. O atendente ofereceu de novo.', ['Aceitar a troca quando oferecida.', 'Combinar de pedir de novo outro dia.'], 'c'),
        ] },
      c: { step: 3, scene: [['atendente', 'Está tudo certo agora? Posso ajudar em mais alguma coisa?']], prompt: 'O problema foi resolvido. O que responde?',
        options: [
          _o('Está tudo certo, obrigado!', 'Agradece', [['atendente', 'Bom proveito!']], 'Agradecer e encerrar é uma resposta completa. Você resolveu o que precisava.', ['Dizer só "Obrigado".', 'Sorrir e sair.'], 'fim'),
          _o('Na próxima vez, posso anotar o pedido no papel?', 'Pensa adiante', [['atendente', 'Pode sim! Anotamos assim sem problema.']], 'Planejar como pedir da próxima vez reduz o desgaste. Escrever o pedido é uma estratégia comum.', ['Fazer o pedido pelo aplicativo.', 'Mostrar a imagem do item.'], 'fim'),
          _o('Só uma dúvida: tem opção sem glúten?', 'Aproveita para perguntar', [['atendente', 'Tem sim, vou te mostrar o cardápio.']], 'Aproveitar para esclarecer dúvidas já na hora é eficiente. Perguntar é parte do atendimento.', ['Pedir o cardápio impresso.', 'Perguntar sobre os ingredientes.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Atendimentos têm pressa, mas pedir o que você precisa é seu direito. Você viu como falar, mostrar, pedir um ajuste e planejar a próxima vez.', takeaways: ['Dizer o problema de forma objetiva costuma resolver.', 'Mostrar o comprovante ou apontar é comunicação válida.', 'Você pode voltar e pedir a troca depois.'] },
  },

  // ------------------------------------------------------------------ 15
  {
    id: 'abraco-e-toque', ctx: 'limites', title: 'Abraços e toque: dizer o que é confortável', color: '#EE6F5A', icon: 'heart', minutes: 5, place: 'Reunião de família',
    intro: 'Os parentes chegam para o almoço e vários querem abraçar e beijar todo mundo na chegada. Você prefere outra forma de cumprimentar.',
    cast: [{ id: 'tio', name: 'Tio Zé', role: 'Tio', color: '#F2B84B' }, { id: 'prima', name: 'Marina', role: 'Prima', color: '#8B6FD6' }],
    nodes: {
      a: { step: 1, scene: [['tio', 'Vem cá dar um abraço no tio! Quanto tempo!']], prompt: 'Você não quer abraçar agora. O que faz?',
        options: [
          _o('Prefiro dar um aperto de mão ou um toque no ombro, tio.', 'Oferece outra forma', [['tio', 'Ha, tá bom! Aperto de mão então!']], 'Propor outra forma de cumprimento respeita você e mostra carinho. Muita gente aceita bem quando você oferece uma alternativa.', ['Acenar e sorrir.', 'Bater de leve no ombro.'], 'b1'),
          _o('Hoje não estou com vontade de abraço. Pode ser só um oi?', 'Diz com clareza', [['tio', 'Opa! Tudo certo, é só um oi então.']], 'Dizer com clareza evita insistência. O tom gentil ajuda a pessoa a não levar para o lado pessoal.', ['Dizer "Mais tarde, talvez".', 'Explicar o motivo, se quiser.'], 'b1'),
          _o('Deixar abraçar, mesmo sem querer.', 'Aceita', [['tio', 'Ah, assim que eu gosto! Você cresceu, hein?']], 'Aceitar um abraço sem querer pode custar energia depois. Você pode mudar de ideia da próxima vez e avisar antes.', ['Combinar um "tempo de abraço" curto.', 'Pedir para ele não apertar.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['prima', 'Eu vi que você preferiu não abraçar. Está tudo bem?']], prompt: 'A Marina percebeu. O que responde?',
        options: [
          _o('Está tudo bem. Só prefiro outras formas de cumprimentar.', 'Tranquiliza', [['prima', 'Entendi, vou lembrar disso.']], 'Explicar em uma frase evita que as pessoas pensem que algo deu errado. Aqui ela acolheu.', ['Dizer "Não é com você".', 'Mostrar o que prefere (um toque de mão).'], 'c'),
          _o('Às vezes o toque me incomoda. Depende do dia.', 'Explica', [['prima', 'Faz sentido. Posso te perguntar antes?']], 'Explicar que depende do dia ajuda os outros a perguntarem antes. Preferências mudam, e isso é normal.', ['Pedir para os outros perguntarem.', 'Combinar um gesto de "hoje sim" e "hoje não".'], 'c'),
          _o('Prefiro não falar sobre isso agora.', 'Guarda', [['prima', 'Tá bom. Se quiser conversar depois, estou aqui.']], 'Você pode adiar a conversa. A Marina deixou a porta aberta.', ['Mandar uma mensagem depois.', 'Dizer "Depois te explico".'], 'c'),
        ] },
      b2: { step: 2, scene: [['prima', 'Você ficou meio tenso depois do abraço. Quer sair um pouco?']], prompt: 'A Marina viu seu desconforto. O que faz?',
        options: [
          _o('Quero sim. Vamos para o quintal?', 'Aceita sair', [['prima', 'Vamos! Eu seguro o bolo para você.']], 'Sair por um tempo ajuda a descansar. Aceitar a oferta de alguém que percebeu é uma boa decisão.', ['Ir ao banheiro por um minuto.', 'Ficar de costas para a mesa.'], 'c'),
          _o('Estou bem, só preciso respirar.', 'Respira', [['prima', 'Respira, tô aqui do lado.']], 'Respirar por um instante pode bastar. Ter alguém por perto sem pressão também ajuda.', ['Contar até dez.', 'Beber um copo de água.'], 'c'),
          _o('Quero avisar os outros que prefiro sem abraço.', 'Decide avisar', [['prima', 'Posso avisar por você, se quiser.']], 'Pedir ajuda para avisar a família evita repetir a mesma conversa várias vezes.', ['Falar com um adulto de confiança.', 'Mandar um recado no grupo da família.'], 'c'),
        ] },
      c: { step: 3, scene: [['tio', 'Da próxima vez eu pergunto antes. Qual cumprimento você prefere?']], prompt: 'O tio perguntou. O que você responde?',
        options: [
          _o('Aperto de mão ou "oi" já está ótimo.', 'Escolhe', [['tio', 'Fechado! Aperto de mão então.']], 'Dizer qual cumprimento prefere dá aos outros uma forma concreta de agir. Evita adivinhar.', ['Dizer duas opções.', 'Mostrar com um gesto.'], 'fim'),
          _o('Depende do dia. Pode perguntar sempre.', 'Deixa aberto', [['tio', 'Pode deixar, eu pergunto.']], 'Pedir que perguntem respeita o fato de que sua preferência muda. É uma regra simples.', ['Combinar um sinal.', 'Avisar antes de chegar.'], 'fim'),
          _o('Obrigado por perguntar, isso já ajuda.', 'Agradece', [['tio', 'De nada, filho!']], 'Agradecer reconhece o esforço. Você pode combinar detalhes depois, se quiser.', ['Contar a outros parentes.', 'Pedir ao tio para avisar os demais.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Cumprimentar é uma convenção, e existem várias formas de fazê-lo. Você viu como propor alternativas, explicar sem se justificar demais e combinar com a família.', takeaways: ['Propor outro cumprimento mostra carinho e respeita seu limite.', 'Você escolhe quanto explicar.', 'Combinar "perguntar antes" costuma resolver.'] },
  },

  // ------------------------------------------------------------------ 16
  {
    id: 'interesse-especial', ctx: 'amizade', title: 'Compartilhar um interesse que você ama', color: '#4D8DFF', icon: 'star', minutes: 6, place: 'Clube de leitura da escola',
    intro: 'No clube, você descobre que o Gabriel também gosta de astronomia, um assunto que você conhece muito. Você quer falar, mas sabe que às vezes empolga demais.',
    cast: [{ id: 'gabriel', name: 'Gabriel', role: 'Colega do clube', color: '#4D8DFF' }, { id: 'leticia', name: 'Letícia', role: 'Colega do clube', color: '#EE6F5A' }],
    nodes: {
      a: { step: 1, scene: [['gabriel', 'Ouvi que você gosta de astronomia. Eu vi um eclipse ano passado!']], prompt: 'Seu assunto favorito apareceu. O que faz?',
        options: [
          _o('Que legal! Eu tenho um livro sobre eclipses. Posso te mostrar um dia?', 'Convida', [['gabriel', 'Quero! Qual o nome do livro?']], 'Convidar para compartilhar algo é uma forma boa de aprofundar. O Gabriel mostrou interesse real.', ['Perguntar qual parte do eclipse foi mais legal.', 'Anotar o nome do livro para ele.'], 'b1'),
          _o('Contar tudo o que sei sobre eclipses.', 'Empolga', [['gabriel', 'Nossa, você sabe muito! Mas... posso falar um pouquinho também?']], 'Compartilhar o que você sabe mostra paixão. O Gabriel pediu um espaço, e isso é uma deixa gentil para alternar.', ['Contar três fatos e perguntar o que ele acha.', 'Perguntar antes se ele quer ouvir mais.'], 'b2'),
          _o('Perguntar como foi ver o eclipse.', 'Pergunta', [['gabriel', 'Foi incrível! Fui com meu pai, num campo aberto.']], 'Perguntar sobre a experiência dele dá espaço para os dois. É uma boa maneira de equilibrar a conversa.', ['Pedir mais detalhes.', 'Contar uma curiosidade em seguida.'], 'b1'),
        ] },
      b1: { step: 2, scene: [['leticia', 'Estão falando de astronomia? Eu também gosto, mas só um pouquinho.']], prompt: 'Outra pessoa entrou na conversa. O que faz?',
        options: [
          _o('Eu sei algumas curiosidades. Querem ouvir uma?', 'Pergunta se querem', [['leticia', 'Quero! Mas curta, tá?'], ['gabriel', 'Eu também!']], 'Perguntar se querem ouvir respeita o interesse dos outros. A resposta ainda deixou claro o tamanho que esperam.', ['Contar só uma curiosidade.', 'Mostrar uma foto.'], 'c'),
          _o('Falar sobre eclipses até acabar o tempo.', 'Fala muito', [['leticia', 'Hmm... a gente pode falar de outra coisa um pouco?']], 'Falar muito do que você ama é natural. Se alguém pedir uma pausa, você pode propor alternar os assuntos.', ['Perguntar sobre o interesse dela.', 'Combinar "um tempo para cada".'], 'b2'),
          _o('Perguntar do que a Letícia gosta e escutar.', 'Muda o foco', [['leticia', 'Eu gosto de música! Toco violão.']], 'Trocar de foco convida outra pessoa para a conversa. Pode ser uma forma de ampliar a amizade.', ['Fazer perguntas sobre o violão.', 'Voltar ao seu interesse depois.'], 'c'),
        ] },
      b2: { step: 2, scene: [['gabriel', 'Que tal cada um contar uma coisa que gosta, só um pouco de cada vez?']], prompt: 'Ele propôs um formato. O que responde?',
        options: [
          _o('Boa ideia! Eu começo com um fato e depois você.', 'Aceita o formato', [['gabriel', 'Fechado! Eu conto o do meu eclipse.']], 'Aceitar um formato de turnos ajuda todo mundo a participar. Você mantém seu interesse e escuta o dele.', ['Usar um cronômetro de 2 minutos.', 'Anotar os fatos para lembrar depois.'], 'c'),
          _o('Posso falar mais um pouquinho primeiro? Depois sua vez.', 'Pede um pouco mais', [['gabriel', 'Pode, mas curto, tá?']], 'Pedir um tempo extra explícito e curto é uma forma honesta de negociar. Combinar o limite dá confiança aos dois.', ['Dizer "mais dois minutos".', 'Pedir que ele avise quando precisar.'], 'c'),
          _o('Tá, mas falar de poucas coisas é difícil para mim.', 'Diz a dificuldade', [['gabriel', 'Sem problema! Eu aviso quando eu quiser falar, tá?']], 'Dizer a dificuldade ajuda o outro a combinar um jeito. Combinar um aviso é uma saída simples.', ['Combinar um sinal.', 'Pedir ajuda para resumir.'], 'c'),
        ] },
      c: { step: 3, scene: [['gabriel', 'Foi legal conversar! Quer fazer um grupo de astronomia aqui no clube?']], prompt: 'Ele propôs algo grande. O que responde?',
        options: [
          _o('Quero! Podemos marcar um dia fixo por semana.', 'Aceita e organiza', [['gabriel', 'Perfeito! Toda quarta, então.']], 'Um dia fixo traz previsibilidade, e isso costuma ajudar. Você ganhou um espaço para seu interesse.', ['Pedir para combinar o tema antes.', 'Montar um quadro com os assuntos.'], 'fim'),
          _o('Gostei, mas prefiro começar com poucos de nós.', 'Define o tamanho', [['gabriel', 'Sem problema! Começamos só eu, você e a Letícia.']], 'Começar pequeno é uma estratégia que reduz a sobrecarga. Dizer o tamanho ajuda a combinar.', ['Combinar de crescer aos poucos.', 'Escolher um lugar mais calmo.'], 'fim'),
          _o('Preciso pensar. Posso responder amanhã?', 'Pede tempo', [['gabriel', 'Claro! Amanhã a gente fala.']], 'Pedir tempo antes de aceitar um compromisso é cuidar do seu ritmo. Dar um prazo ajuda o outro.', ['Responder por mensagem.', 'Dizer que está interessado.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Interesses fortes são um jeito poderoso de criar amizade. Você viu como convidar, alternar a fala, ajustar o tamanho e organizar um grupo.', takeaways: ['Perguntar "querem ouvir?" é uma forma de equilibrar a conversa.', 'Combinar turnos ajuda todos a participar.', 'Interesses compartilhados podem virar rotina com dia fixo.'] },
  },

  // ------------------------------------------------------------------ 17
  {
    id: 'jantar-perguntas', ctx: 'familia', title: 'Perguntas insistentes num jantar de família', color: '#54B27A', icon: 'users', minutes: 5, place: 'Jantar de domingo',
    intro: 'Num jantar com a família toda, uma tia faz várias perguntas seguidas sobre o seu futuro e sobre o que você come. Você se sente pressionado.',
    cast: [{ id: 'tia', name: 'Tia Neide', role: 'Tia', color: '#EE6F5A' }, { id: 'pai', name: 'Pai', role: 'Pai', color: '#4D8DFF' }],
    nodes: {
      a: { step: 1, scene: [['tia', 'E aí, já sabe o que vai fazer depois da escola? E por que você come tão pouco?']], prompt: 'Duas perguntas ao mesmo tempo. O que faz?',
        options: [
          _o('Ainda estou pensando. E eu como do meu jeito, gosto de poucos alimentos.', 'Responde com calma', [['tia', 'Ah, tá! Mas tem que comer mais, hein?']], 'Responder às duas perguntas em uma frase mantém a conversa tranquila. A tia ainda insistiu, o que é comum.', ['Responder só a primeira pergunta.', 'Dizer "Prefiro falar disso depois".'], 'b1'),
          _o('Prefiro não falar sobre isso agora, tia.', 'Põe limite', [['tia', 'Ah, tá bom! Só queria saber!']], 'Dizer que não quer falar de um assunto é um limite claro. Quem pergunta por carinho costuma entender.', ['Dizer com um sorriso.', 'Mudar de assunto com uma pergunta.'], 'b1'),
          _o('(Fico em silêncio e olho para o prato.)', 'Silêncio', [['pai', 'Neide, deixa ele jantar em paz, depois conversamos.']], 'Silêncio é uma resposta possível, mas pode causar dúvida. Aqui o pai percebeu e ajudou.', ['Fazer um gesto para o pai.', 'Dizer "Estou comendo".'], 'b2'),
        ] },
      b1: { step: 2, scene: [['tia', 'Mas você precisa se alimentar bem! Experimenta um pouquinho do meu prato?']], prompt: 'Ela quer que você experimente. O que responde?',
        options: [
          _o('Obrigado, mas eu me alimento do que me faz bem. Já comi.', 'Recusa com firmeza', [['tia', 'Tá bom, tá bom. Só quis oferecer.']], 'Recusar com educação e firmeza é um direito. Explicar o motivo é opcional.', ['Dizer "Hoje não, obrigado".', 'Pedir para o pai ajudar.'], 'c'),
          _o('Posso provar um pedacinho pequeno, mas sem insistir.', 'Negocia', [['tia', 'Claro! Só um pedacinho.']], 'Aceitar provar um pouco, no seu ritmo, pode ser uma saída. Combinar "sem insistir" protege você.', ['Provar e dizer se gostou ou não.', 'Pedir para provar outro dia.'], 'c'),
          _o('Prefiro não, mas obrigado por oferecer.', 'Agradece e recusa', [['tia', 'Tudo bem!']], 'Agradecer e recusar é simples e cordial. Em muitos casos, é tudo que a pessoa precisa ouvir.', ['Oferecer algo do seu prato.', 'Mudar de assunto.'], 'c'),
        ] },
      b2: { step: 2, scene: [['pai', '(Mais tarde, na cozinha.) Ficou chateado com a tia? Posso ajudar a explicar para ela?']], prompt: 'O pai quer ajudar. O que você responde?',
        options: [
          _o('Sim, pode explicar que eu como poucos alimentos e que está tudo bem.', 'Aceita ajuda', [['pai', 'Falo com ela, pode deixar.']], 'Pedir que alguém de confiança explique evita que você tenha de repetir a mesma coisa. É uma boa estratégia.', ['Pedir para dizer também sobre as perguntas.', 'Escrever um recado.'], 'c'),
          _o('Prefiro explicar eu mesmo, mas com você por perto.', 'Quer participar', [['pai', 'Claro, eu fico do seu lado.']], 'Contar com apoio sem perder o controle é uma opção equilibrada.', ['Combinar um sinal para pedir ajuda.', 'Ensaiar o que dizer antes.'], 'c'),
          _o('Não precisa, eu estou bem.', 'Recusa', [['pai', 'Ok. Se mudar de ideia, me fala.']], 'Você pode recusar a ajuda e manter a conversa aberta. O pai respeitou.', ['Pedir para falar depois.', 'Dizer "Obrigado por perguntar".'], 'c'),
        ] },
      c: { step: 3, scene: [['tia', 'Desculpa se fui insistente. Como posso conversar com você sem te incomodar?']], prompt: 'Ela perguntou como se ajustar. O que você diz?',
        options: [
          _o('Prefiro uma pergunta por vez, e sem falar do que eu como.', 'Combina', [['tia', 'Combinado! Uma pergunta por vez.']], 'Uma regra concreta e simples ajuda a pessoa a lembrar. Você pode ajustar depois, se precisar.', ['Pedir perguntas por mensagem.', 'Escolher assuntos de que gosta.'], 'fim'),
          _o('Pode me perguntar sobre meus interesses, como astronomia.', 'Indica um assunto', [['tia', 'Adoro! Me conta sobre as estrelas depois do jantar.']], 'Sugerir um assunto de que você gosta transforma a conversa em algo agradável. É uma forma de se aproximar.', ['Mostrar um desenho ou foto.', 'Combinar um horário calmo para conversar.'], 'fim'),
          _o('Obrigado por perguntar, a gente vai ajustando.', 'Agradece', [['tia', 'Obrigada por entender, querido.']], 'Agradecer e deixar aberto é suficiente. Você não precisa resolver tudo agora.', ['Marcar uma conversa mais calma.', 'Contar a ela outra hora.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Perguntas insistentes costumam vir de carinho, mas podem pesar. Você viu como responder curto, pôr limites, aceitar ajuda e combinar um jeito melhor de conversar.', takeaways: ['Você pode escolher não responder sobre um assunto.', 'Aceitar apoio de alguém de confiança é uma opção.', 'Combinar "uma pergunta por vez" ajuda a família a se ajustar.'] },
  },

  // ------------------------------------------------------------------ 18
  {
    id: 'amigo-secreto', ctx: 'eventos', title: 'Receber um presente que você não esperava', color: '#8B6FD6', icon: 'star', minutes: 5, place: 'Amigo secreto da turma',
    intro: 'Na confraternização, é hora da troca de presentes. Você ganhou uma caixa que parece ser de uma coisa que você não gosta, e todos olham para ver a sua reação.',
    cast: [{ id: 'pedro', name: 'Pedro', role: 'Seu amigo secreto', color: '#F2B84B' }, { id: 'turma', name: 'Turma', role: 'Colegas', color: '#4D8DFF' }],
    nodes: {
      a: { step: 1, scene: [['pedro', 'Abre! Eu escolhi com carinho, espero que goste!'], ['turma', '(Todos olham para você.)']], prompt: 'Você abre e não é o que esperava. O que faz?',
        options: [
          _o('Obrigado, Pedro! Foi uma surpresa.', 'Agradece', [['pedro', 'Que bom! Fiquei com receio de não acertar.']], 'Agradecer a atenção, sem dizer se gostou do item, é verdadeiro e cordial. O que importa é o gesto.', ['Dizer "Obrigado por pensar em mim".', 'Mostrar o presente aos outros com um sorriso.'], 'b1'),
          _o('Eu não gosto muito disso, desculpa.', 'Fala a verdade', [['pedro', 'Ah... tudo bem, eu não sabia.']], 'Dizer a verdade pode ser duro para o outro. Você pode dizer o que sente de forma gentil, e agradecer pelo cuidado.', ['Dizer "Não é do que mais gosto, mas obrigado".', 'Comentar algo que gostou no embrulho.'], 'b2'),
          _o('(Fico em silêncio, olhando o presente.)', 'Silêncio', [['pedro', 'Você gostou? Não precisa dizer nada se não quiser.']], 'Silêncio acontece quando há muita informação. O Pedro percebeu e deu espaço, o que ajuda.', ['Dizer "Estou processando".', 'Mostrar o presente com um gesto.'], 'b1'),
        ] },
      b1: { step: 2, scene: [['pedro', 'Se não for seu estilo, tem o recibo para trocar, tá?']], prompt: 'Ele ofereceu a troca. O que responde?',
        options: [
          _o('Obrigado, vou ver em casa se quero trocar.', 'Decide depois', [['pedro', 'Perfeito, sem pressa.']], 'Decidir em casa tira a pressão do olhar dos outros. A troca fica disponível.', ['Guardar o recibo.', 'Pedir mais detalhes sobre a troca.'], 'c'),
          _o('Quero trocar por algo que eu uso mais. Posso?', 'Pede a troca', [['pedro', 'Pode sim! Eu te acompanho se quiser.']], 'Pedir a troca com educação é normal. Quem presenteia costuma preferir que você use o presente.', ['Sugerir um item específico.', 'Pedir ao Pedro para vir junto.'], 'c'),
          _o('Vou ficar com ele, mesmo assim. Foi legal você lembrar de mim.', 'Fica com o gesto', [['pedro', 'Que bom ouvir isso!']], 'Ficar com o presente pelo gesto pode ser uma escolha afetuosa. Você decide o que fazer com ele depois.', ['Dizer que vai guardar de lembrança.', 'Dar o presente a outra pessoa depois.'], 'c'),
        ] },
      b2: { step: 2, scene: [['turma', '(Alguém ri baixinho.)'], ['pedro', 'Ah... foi mal. Eu devia ter perguntado do que você gosta.']], prompt: 'O clima ficou um pouco estranho. O que faz?',
        options: [
          _o('Não foi sua culpa. Eu também poderia ter dito do que gosto.', 'Divide a responsabilidade', [['pedro', 'Da próxima vez a gente combina!']], 'Reconhecer que ninguém errou ajuda a desfazer o clima. Combinar para a próxima vez resolve.', ['Propor uma lista de desejos.', 'Agradecer de novo.'], 'c'),
          _o('Obrigado por se importar. Vou pensar no que fazer com ele.', 'Reconhece o cuidado', [['pedro', 'Valeu por entender!']], 'Reconhecer o cuidado do Pedro suaviza a situação e mantém o respeito.', ['Perguntar do que ele gosta.', 'Dizer que a ideia foi legal.'], 'c'),
          _o('Preciso de um minuto, já volto.', 'Faz uma pausa', [['pedro', 'Claro, sem problema.']], 'Pedir uma pausa quando o clima pesa é uma opção. Avisar que volta evita preocupação.', ['Ir ao banheiro.', 'Respirar do lado de fora.'], 'c'),
        ] },
      c: { step: 3, scene: [['pedro', 'Para o próximo amigo secreto, como a gente pode escolher melhor?']], prompt: 'Ele quer acertar na próxima. O que sugere?',
        options: [
          _o('Cada um escreve uma lista com três coisas de que gosta.', 'Propõe uma lista', [['pedro', 'Ótima ideia! Vou sugerir isso para a turma.']], 'Uma lista de desejos ajuda todos, não só você. É uma solução simples e justa.', ['Combinar um valor máximo.', 'Fazer uma lista só com ideias.'], 'fim'),
          _o('Pode me perguntar antes. Eu gosto de falar sobre isso.', 'Convida a perguntar', [['pedro', 'Vou lembrar!']], 'Convidar a perguntar deixa claro que você quer participar da escolha. É uma abertura simpática.', ['Dizer do que gosta mais.', 'Dar três pistas.'], 'fim'),
          _o('Prefiro receber algo simples, como um bilhete.', 'Sugere algo simples', [['pedro', 'Posso fazer um bilhete bem pensado!']], 'Dizer o que prefere receber evita surpresas incômodas. Há quem valorize mais o gesto do que o objeto.', ['Pedir um vale de algo que gosta.', 'Pedir um desenho.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Surpresas e presentes são momentos de muita informação social. Você viu como agradecer, pedir troca, fazer uma pausa e combinar melhor da próxima vez.', takeaways: ['Agradecer o gesto é diferente de dizer que gostou do objeto.', 'Pedir uma pausa ou uma troca são opções legítimas.', 'Listas de desejos facilitam o amigo secreto para todos.'] },
  }
);
