// ============================================================
// Simulador — cenários adicionais (parte 1). Mesmo formato de scenarios.js.
// Campo `ctx` = contexto (usado no filtro): amizade, escola, familia, publico, limites, eventos.
// Não há resposta "certa": cada opção traz um tom, uma leitura possível e outras alternativas.
// ============================================================
const _o = (t, tone, say, why, alt, next) => ({ t, tone, say, why, alt, next });
SIM_SCENARIOS.push(
  // ------------------------------------------------------------------ 7
  {
    id: 'mensagem-de-grupo', ctx: 'amizade', title: 'Entrar numa conversa de grupo no celular', color: '#3BB3C4', icon: 'messageCircle', minutes: 5, place: 'Grupo da turma no aplicativo de mensagens',
    intro: 'A turma criou um grupo para combinar o passeio de sábado. As mensagens chegam rápido e você ainda não escreveu nada.',
    cast: [{ id: 'dani', name: 'Dani', role: 'Colega', color: '#EE6F5A' }, { id: 'igor', name: 'Igor', role: 'Colega', color: '#54B27A' }],
    nodes: {
      a: { step: 1, scene: [['dani', 'Gente, sábado às 10h no parque? Quem vai?'], ['igor', 'Eu vou! Alguém leva bola?']], prompt: 'Você quer responder. O que faz?',
        options: [
          _o('Escrever "Eu vou, sim!" e esperar o resto.', 'Curta e direta', [['dani', 'Boa! Anotado, então.']], 'Uma resposta curta confirma a presença e não exige que você acompanhe todas as mensagens. Em grupo, isso costuma ser suficiente.', ['Responder com um emoji de positivo, se escrever cansa.', 'Perguntar o ponto exato de encontro.'], 'b1'),
          _o('Ler tudo com calma e só responder depois.', 'Observa', [['igor', 'E aí, vem ou não vem? Preciso fechar a lista!']], 'Ler antes de responder dá segurança, mas o grupo pode achar que você não viu. Quando existe um prazo, vale avisar que viu.', ['Marcar a mensagem com um "visto" ou uma curtida.', 'Responder só à Dani em particular.'], 'b2'),
          _o('Perguntar quantas pessoas vão e como vai ser o lugar.', 'Pede detalhes', [['dani', 'Umas dez pessoas, num canto mais calmo do parque.']], 'Pedir informações antes de decidir ajuda a antecipar o ambiente. Muita gente organiza melhor um programa quando sabe o que esperar.', ['Perguntar também o horário de ir embora.', 'Pedir uma foto do lugar.'], 'b1'),
        ] },
      b1: { step: 2, scene: [['igor', 'Então fechou! Quem pode levar lanche?'], ['dani', 'Eu levo suco. E você?']], prompt: 'A Dani perguntou direto para você. Como responde?',
        options: [
          _o('Eu levo bolacha. Posso?', 'Oferece algo', [['dani', 'Perfeito, combinado!']], 'Escolher algo simples e conhecido dá uma tarefa concreta dentro do grupo, o que muitas pessoas acham mais fácil do que "só aparecer".', ['Dizer que leva água, algo bem simples.', 'Perguntar o que ainda falta.'], 'c'),
          _o('Prefiro não levar nada, mas posso ajudar a organizar a lista.', 'Outra forma de ajudar', [['igor', 'Ótimo, você monta a lista então!']], 'Propor outra forma de contribuir é uma negociação válida. O grupo só precisa saber o que você consegue fazer.', ['Oferecer-se para pagar a parte em dinheiro.', 'Propor levar algo de que gosta.'], 'c'),
          _o('Vou ver em casa e aviso mais tarde.', 'Pede tempo', [['dani', 'Tranquilo! Só avisa até sexta, tá?']], 'Pedir tempo é razoável quando existe um prazo claro. A Dani deixou o limite combinado, o que também ajuda a planejar.', ['Dizer um horário em que vai responder.', 'Pedir ao Igor que escolha por você uma opção simples.'], 'c'),
        ] },
      b2: { step: 2, scene: [['dani', 'Ei, você sumiu do grupo! Está tudo bem?']], prompt: 'Alguém notou seu silêncio. Como responde?',
        options: [
          _o('Estou bem, só demoro mais para responder mensagem em grupo.', 'Explica seu ritmo', [['dani', 'Ah, entendi! Pode responder quando der, a gente espera.']], 'Contar como você funciona evita mal-entendidos. Muitas pessoas respeitam quando sabem o motivo.', ['Pedir para marcarem seu nome quando a pergunta for para você.', 'Dizer só "Estou bem, obrigado por perguntar".'], 'c'),
          _o('Desculpa! Eu vou, sim. Pode me colocar na lista.', 'Resolve rápido', [['igor', 'Show, te coloco aqui.']], 'Responder o que falta resolve a dúvida do grupo. Não precisa se desculpar demais: ler no seu tempo não é erro.', ['Responder sem pedir desculpa.', 'Escrever uma frase só e deixar o resto para depois.'], 'c'),
          _o('Prefiro conversar por mensagem direta, o grupo é muito rápido.', 'Muda o canal', [['dani', 'Claro, a gente combina por aqui então.']], 'Mudar para uma conversa individual é uma escolha válida e pode ser mais confortável. Vale avisar o grupo se isso afetar combinações.', ['Silenciar o grupo e olhar só os avisos importantes.', 'Pedir um resumo no fim do dia.'], 'c'),
        ] },
      c: { step: 3, scene: [['dani', 'No sábado a gente se encontra na entrada, ok? Você prefere que eu espere você lá?']], prompt: 'Ela se oferece para ir ao seu encontro. O que responde?',
        options: [
          _o('Sim, obrigado. Chego um pouco mais cedo para me acostumar.', 'Aceita e se prepara', [['dani', 'Combinado, te espero às 9h50.']], 'Chegar antes costuma deixar o ambiente menos cheio e mais previsível. Aceitar ajuda de alguém de confiança também é uma boa estratégia.', ['Combinar de se encontrarem na porta do parque.', 'Mandar uma foto do lugar em que vai estar.'], 'fim'),
          _o('Pode ser, mas se eu estiver cansado talvez eu vá embora cedo.', 'Antecipa o limite', [['dani', 'Sem problema! Quando quiser ir, é só falar.']], 'Dizer antes que pode sair cedo evita surpresa e deixa a saída natural. O grupo tende a aceitar bem.', ['Combinar um horário aproximado de saída.', 'Escolher uma pessoa de confiança para avisar.'], 'fim'),
          _o('Prefiro ir sozinho e encontrar vocês lá.', 'Faz do seu jeito', [['igor', 'Beleza! A gente te espera perto do lago.']], 'Ir por conta própria dá autonomia sobre o trajeto e o horário. Avisar o ponto de encontro evita que alguém fique preocupado.', ['Mandar uma mensagem quando chegar.', 'Combinar o ponto exato antes.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Conversas por mensagem têm seu próprio ritmo. Você viu que dá para responder curto, pedir detalhes, explicar seu tempo ou escolher outro canal.', takeaways: ['Responder curto já é participar.', 'Contar como você funciona (ritmo, canal) ajuda os outros a ajustar.', 'Combinar horário e ponto de encontro antes reduz a surpresa.'] },
  },

  // ------------------------------------------------------------------ 8
  {
    id: 'mal-entendido', ctx: 'amizade', title: 'Resolver um mal-entendido com um amigo', color: '#EE6F5A', icon: 'heart', minutes: 6, place: 'Intervalo, depois de uma brincadeira',
    intro: 'O Lucas fez uma piada sobre o seu caderno e a turma riu. Você não entendeu se era brincadeira ou crítica, e ficou incomodado.',
    cast: [{ id: 'lucas', name: 'Lucas', role: 'Amigo', color: '#F2B84B' }],
    nodes: {
      a: { step: 1, scene: [['lucas', '(rindo) Esse seu caderno parece um mapa do tesouro, de tão cheio de setas!']], prompt: 'Você ficou na dúvida se foi brincadeira. O que faz?',
        options: [
          _o('Perguntar: "Isso foi uma brincadeira ou uma crítica?"', 'Pergunta direta', [['lucas', 'Brincadeira! Eu gosto do jeito que você organiza, só achei engraçado.']], 'Perguntar quando a intenção não está clara é válido e costuma evitar semanas de dúvida. Nem todo mundo percebe tom de voz e humor do mesmo jeito, e isso vale para todos.', ['Perguntar em particular, sem a turma por perto.', 'Pedir exemplos: "Pode me dizer o que achou engraçado?"'], 'b1'),
          _o('Ficar quieto e anotar que me incomodou.', 'Guarda', [['lucas', 'Ei, ficou chateado? Você ficou calado de repente.']], 'Guardar para decidir depois pode ser uma forma de se proteger no momento. O Lucas percebeu e abriu espaço para conversar.', ['Dizer "Depois conversamos" e escolher uma hora.', 'Escrever o que sentiu para organizar as ideias.'], 'b2'),
          _o('Rir junto, mesmo sem ter achado graça.', 'Acompanha', [['lucas', 'Ha, boa! Você também achou?']], 'Rir junto pode evitar um clima ruim, mas às vezes deixa o incômodo sem resposta. Dá para voltar ao assunto depois.', ['Rir e depois dizer "Na verdade me incomodou um pouco".', 'Mudar de assunto com leveza.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['lucas', 'Mas por que você ficou na dúvida? Eu falei de um jeito estranho?']], prompt: 'Ele quer entender. O que você explica?',
        options: [
          _o('Às vezes eu não percebo se é brincadeira. Se você disser, ajuda.', 'Explica o que ajuda', [['lucas', 'Pode deixar, vou avisar quando for brincadeira.']], 'Explicar o que ajuda você a entender dá ao amigo uma instrução concreta, em vez de uma queixa vaga.', ['Combinar um sinal para as brincadeiras.', 'Perguntar "É brincadeira?" sempre que ficar na dúvida.'], 'c'),
          _o('Na frente da turma eu me senti exposto.', 'Fala do sentimento', [['lucas', 'Entendi. Não queria te expor. Da próxima vez falo a sós.']], 'Dizer como se sentiu, sem acusar, costuma abrir diálogo. A mensagem é sobre o contexto, não sobre o amigo.', ['Dizer "Prefiro brincadeiras só entre nós dois".', 'Pedir que ele não comente sobre seus materiais.'], 'c'),
          _o('Não foi nada, pode deixar.', 'Deixa passar', [['lucas', 'Tem certeza? Se mudar de ideia, me fala.']], 'Deixar passar é uma escolha legítima quando o assunto não pesa. O Lucas deixou a porta aberta para você voltar.', ['Anotar para voltar ao assunto se acontecer de novo.', 'Mandar uma mensagem mais tarde, se pensar melhor.'], 'c'),
        ] },
      b2: { step: 2, scene: [['lucas', 'Fala sério, eu falei algo que te chateou?']], prompt: 'Ele insiste em saber. Como responde?',
        options: [
          _o('Sim. Fiquei sem saber se era brincadeira.', 'Sincero', [['lucas', 'Poxa, não era para chatear. Era brincadeira mesmo.']], 'Responder com honestidade, em poucas palavras, dá ao Lucas a chance de esclarecer. Muita gente aprecia isso.', ['Dizer só "Fiquei na dúvida".', 'Explicar o motivo depois, quando estiver mais calmo.'], 'c'),
          _o('Preciso de um tempo para pensar e te falo depois.', 'Pede tempo', [['lucas', 'Beleza, sem pressa.']], 'Pedir tempo é cuidar de si. Marcar quando vai responder (hoje à tarde, amanhã) tranquiliza o amigo.', ['Combinar de conversar por mensagem.', 'Escrever o que quer dizer antes.'], 'c'),
          _o('(Mostro o caderno e digo que ele é organizado do meu jeito.)', 'Explica a escolha', [['lucas', 'Verdade, faz sentido. Posso ver como você organiza?']], 'Explicar por que algo funciona para você pode transformar uma piada em curiosidade. Depende da pessoa, mas aqui deu certo.', ['Convidar o Lucas para ver outro material.', 'Dizer "Eu gosto assim" e seguir.'], 'c'),
        ] },
      c: { step: 3, scene: [['lucas', 'Que bom que a gente conversou. Se eu fizer outra piada que não tenha graça, como você prefere que eu note?']], prompt: 'Ele pergunta como se ajustar. O que responde?',
        options: [
          _o('Pode me perguntar "tudo bem?" na hora.', 'Combina uma pergunta', [['lucas', 'Fechado, faço isso.']], 'Um combinado simples e fácil de lembrar funciona melhor do que pedir "seja mais atento".', ['Combinar um gesto discreto.', 'Pedir que ele diga "é brincadeira" ao falar.'], 'fim'),
          _o('Prefiro que não brinque com meus materiais.', 'Define um limite', [['lucas', 'Entendido, vou respeitar.']], 'Dizer um limite concreto ajuda mais do que um limite amplo. O Lucas sabe exatamente o que evitar.', ['Escolher assuntos de que gosta de brincar.', 'Dizer que brincadeiras sobre outros temas tudo bem.'], 'fim'),
          _o('Eu aviso quando acontecer. Valeu por perguntar.', 'Deixa aberto', [['lucas', 'Beleza, pode falar quando quiser.']], 'Nem tudo precisa ser combinado agora. Agradecer a pergunta mantém a amizade e deixa a conversa aberta.', ['Marcar de conversar de novo daqui a uma semana.', 'Mandar uma mensagem quando acontecer.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Mal-entendidos acontecem entre todos os amigos. Você viu que perguntar, pedir tempo ou explicar o que ajuda são formas de resolver sem brigar.', takeaways: ['Perguntar "isso foi brincadeira?" é uma pergunta válida.', 'Falar do contexto, e não só do que o outro fez, abre conversa.', 'Combinados simples funcionam melhor do que pedidos genéricos.'] },
  },

  // ------------------------------------------------------------------ 9
  {
    id: 'dizer-nao', ctx: 'limites', title: 'Dizer "não" a um convite ou pedido', color: '#8B6FD6', icon: 'shield', minutes: 5, place: 'Corredor da escola, fim do dia',
    intro: 'A Carol convida você para uma festa no fim de semana. Você já tem um dia cheio e sabe que festas grandes cansam muito.',
    cast: [{ id: 'carol', name: 'Carol', role: 'Colega', color: '#EE6F5A' }],
    nodes: {
      a: { step: 1, scene: [['carol', 'Vai ter uma festa na minha casa sábado à noite! Você vem, né?']], prompt: 'Você prefere não ir. Como responde?',
        options: [
          _o('Obrigado pelo convite, mas não vou conseguir ir.', 'Recusa simples', [['carol', 'Ah, que pena! Mas tudo bem.']], 'Recusar com agradecimento e sem justificativa longa é uma resposta completa. Você não precisa dar uma explicação detalhada.', ['Acrescentar "Fico feliz que tenha me chamado".', 'Sugerir um programa menor em outro dia.'], 'b1'),
          _o('Festa grande me cansa muito. Prefiro algo mais calmo.', 'Explica o motivo', [['carol', 'Entendi! Vai ter bastante gente, mesmo.']], 'Dizer o motivo real ajuda a Carol a entender. Nem toda pessoa vai reagir do mesmo jeito, mas é uma forma de ser sincero.', ['Perguntar se haverá um lugar mais calmo.', 'Dizer "Talvez eu apareça um pouquinho".'], 'b2'),
          _o('Vou ver e te falo.', 'Adia a resposta', [['carol', 'Beleza, mas me avisa até quinta, pra eu contar as pessoas.']], 'Pedir um tempo para decidir é válido, desde que haja um prazo. A Carol deixou claro até quando ela precisa da resposta.', ['Combinar de responder por mensagem.', 'Decidir já, para não ficar pensando nisso.'], 'b1'),
        ] },
      b1: { step: 2, scene: [['carol', 'Poxa, queria muito você lá. Tem certeza?']], prompt: 'Ela insistiu. O que faz?',
        options: [
          _o('Tenho certeza, mas quero te ver em outra ocasião.', 'Mantém e propõe', [['carol', 'Fechado! Que tal um cinema semana que vem?']], 'Manter a decisão e propor uma alternativa mostra que você valoriza a amizade, só escolhe outro formato.', ['Sugerir um lanche só vocês duas.', 'Perguntar quando ela está livre.'], 'c'),
          _o('Posso ir só por uma hora?', 'Negocia', [['carol', 'Claro! Qualquer tempo já ajuda.']], 'Negociar um tempo menor pode ser uma boa saída. Combinar a hora de ir embora de antemão ajuda a não ficar sem saída.', ['Combinar o horário de chegada e de saída.', 'Pedir um lugar mais quieto na casa.'], 'c'),
          _o('Prefiro não explicar agora, tá? Obrigado.', 'Limite sem explicação', [['carol', 'Ok, respeito! A porta fica aberta.']], 'Você pode manter a decisão sem dar o motivo. Isso é um direito, e muita gente entende.', ['Dizer "É difícil de explicar agora".', 'Mudar de assunto com educação.'], 'c'),
        ] },
      b2: { step: 2, scene: [['carol', 'A gente pode ficar na varanda, é mais tranquilo lá. Você vem?']], prompt: 'Ela ofereceu uma adaptação. E agora?',
        options: [
          _o('Posso aceitar se tiver a varanda e eu puder sair quando quiser.', 'Aceita com condições', [['carol', 'Pode sair a hora que quiser. Eu guardo o lugar!']], 'Aceitar com condições claras é uma forma de ir cuidando de si. A Carol mostrou flexibilidade.', ['Levar fones de ouvido.', 'Combinar um sinal para ir embora.'], 'c'),
          _o('Obrigado por pensar nisso, mas hoje não.', 'Agradece e recusa', [['carol', 'Entendo. Fico feliz de ter tentado.']], 'Recusar mesmo com a adaptação é legítimo. Agradecer pela atenção mantém a relação boa.', ['Dizer que talvez vá em outra festa menor.', 'Propor um programa só vocês.'], 'c'),
          _o('Deixa eu ver como estou no sábado.', 'Decide na hora', [['carol', 'Beleza, a gente se fala no dia.']], 'Decidir na hora pode ser mais justo com você quando sua energia muda. Avisar cedo ajuda a anfitriã.', ['Combinar de mandar uma mensagem até as 18h.', 'Preparar uma resposta pronta para os dois casos.'], 'c'),
        ] },
      c: { step: 3, scene: [['carol', 'Se um dia eu te convidar e você não quiser ir, tá tudo bem. Só me fala, tá?']], prompt: 'Ela fez um combinado. Como responde?',
        options: [
          _o('Combinado! Obrigado por entender.', 'Aceita', [['carol', 'De nada! Eu gosto de ter você por perto, do seu jeito.']], 'Um combinado simples reduz a pressão de dizer "não" nas próximas vezes.', ['Agradecer de forma curta.', 'Dizer que também vai avisar quando quiser ir.'], 'fim'),
          _o('Às vezes eu quero ir, mas não sei se aguento. Posso avisar na hora?', 'Pede flexibilidade', [['carol', 'Pode sim! Sem problema nenhum.']], 'Contar que sua disposição varia ajuda a amiga a não levar para o lado pessoal.', ['Combinar de confirmar no dia.', 'Mandar uma mensagem simples: "Hoje não, mas vamos marcar".'], 'fim'),
          _o('Eu aviso quando for difícil. Valeu.', 'Fecha curto', [['carol', 'Fechado!']], 'Fechar de forma curta também é válido. Você pode voltar a falar sobre isso quando quiser.', ['Mandar uma mensagem depois.', 'Combinar de conversar com calma outro dia.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Dizer "não" é parte de cuidar de si e de manter amizades honestas. Você viu recusas curtas, explicadas, negociadas e combinadas para o futuro.', takeaways: ['Recusar com um agradecimento é suficiente.', 'Você escolhe se quer explicar o motivo.', 'Propor outro formato mantém a amizade.'] },
  },

  // ------------------------------------------------------------------ 10
  {
    id: 'necessidade-sensorial', ctx: 'publico', title: 'Explicar uma necessidade sensorial', color: '#F2B84B', icon: 'volume', minutes: 5, place: 'Lanchonete movimentada',
    intro: 'Você foi lanchar com dois amigos. A música está alta, o cheiro de fritura é forte, e a luz incomoda. Você precisa dizer o que está pesando.',
    cast: [{ id: 'bruno', name: 'Bruno', role: 'Amigo', color: '#4D8DFF' }, { id: 'sara', name: 'Sara', role: 'Amiga', color: '#54B27A' }],
    nodes: {
      a: { step: 1, scene: [['bruno', 'Esse lugar é ótimo, né? Vamos sentar perto do balcão!'], ['sara', 'Bora! Adoro o som daqui.']], prompt: 'O lugar está pesado para você. O que diz?',
        options: [
          _o('Este lugar está muito barulhento para mim. Podemos sentar numa mesa mais ao fundo?', 'Pede uma adaptação', [['sara', 'Claro! Perto da janela é mais calmo.']], 'Dizer o que incomoda e propor uma solução concreta ajuda os amigos a ajustar. Aqui a mudança era simples.', ['Pedir para sentar de costas para a caixa de som.', 'Sugerir trocar de lugar.'], 'b1'),
          _o('Preciso tomar um ar. Já volto.', 'Sai um momento', [['bruno', 'Quer que eu vá junto?']], 'Sair por um instante é uma forma de se regular. Contar que volta evita que os amigos se preocupem.', ['Mandar uma mensagem do lado de fora.', 'Pedir para os amigos pedirem o lanche enquanto isso.'], 'b2'),
          _o('(Fico, mas coloco os fones de ouvido.)', 'Usa recurso próprio', [['sara', 'Opa, está tudo bem? Estamos chamando você!']], 'Usar fones é um recurso válido. Os amigos podem estranhar se não souberem o motivo; uma frase explica.', ['Dizer "Estou com os fones porque o barulho está alto".', 'Pedir um sinal para chamar sua atenção.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['bruno', 'Posso perguntar uma coisa? Por que o barulho te incomoda tanto? Eu não percebo.']], prompt: 'O Bruno está curioso. Como você responde?',
        options: [
          _o('Meu cérebro percebe sons de um jeito mais forte. Para mim, tudo parece alto ao mesmo tempo.', 'Explica', [['bruno', 'Nossa, entendi! Vou prestar mais atenção nisso.']], 'Explicar com suas palavras ajuda a pessoa a imaginar. Cada pessoa autista sente de um jeito, e você escolhe o quanto contar.', ['Usar uma comparação: "É como ter vários rádios ligados".', 'Dizer só "O barulho me cansa".'], 'c'),
          _o('Prefiro não explicar agora. Só preciso de um lugar calmo.', 'Pede só a adaptação', [['bruno', 'Sem problema! Aqui está bom?']], 'Você não precisa explicar para ter sua necessidade respeitada. Pedir o ajuste já resolve o momento.', ['Dizer "Depois te conto, se você quiser".', 'Mudar de assunto.'], 'c'),
          _o('Cada pessoa sente diferente. Para mim, é assim.', 'Generaliza pouco', [['sara', 'Faz sentido! Cada um tem seu jeito.']], 'Lembrar que cada pessoa é diferente evita que os outros pensem que todo mundo é igual. Responde sem expor demais.', ['Convidar os amigos a perguntar o que ajuda.', 'Dar um exemplo bem pequeno.'], 'c'),
        ] },
      b2: { step: 2, scene: [['sara', 'Se o lugar não está bom, a gente muda, tá? Não precisa se forçar.']], prompt: 'Ela quer ajudar. O que você diz?',
        options: [
          _o('Podemos ir a um lugar mais quieto? Posso escolher.', 'Propõe outro lugar', [['bruno', 'Pode ser! Tem uma padaria aqui perto.']], 'Escolher o lugar devolve controle sobre o ambiente. Os amigos aceitaram bem, e isso mostra que a amizade comporta ajustes.', ['Sugerir um lugar que você já conhece.', 'Perguntar o que os amigos preferem.'], 'c'),
          _o('Fico aqui só uns 15 minutos. Depois vamos embora?', 'Combina um limite de tempo', [['sara', 'Combinado! Eu aviso quando passar.']], 'Combinar um tempo ajuda a suportar situações difíceis. Pedir que alguém lembre tira esse peso de você.', ['Usar um alarme no celular.', 'Escolher um item do cardápio e já ir.'], 'c'),
          _o('Prefiro pedir para viagem e comer na calçada.', 'Muda o formato', [['bruno', 'Boa ideia, a gente come no banco da praça.']], 'Mudar o formato (levar para viagem) mantém o programa em grupo e respeita o ambiente.', ['Pedir algo rápido.', 'Marcar para outro dia, em lugar mais calmo.'], 'c'),
        ] },
      c: { step: 3, scene: [['sara', 'Da próxima vez, como a gente pode escolher o lugar para ficar bom para todo mundo?']], prompt: 'Eles querem planejar juntos. O que responde?',
        options: [
          _o('Podemos ver fotos e avaliações antes e escolher um lugar mais calmo.', 'Planeja junto', [['bruno', 'Boa! Eu mando as opções no grupo.']], 'Escolher o lugar com antecedência dá previsibilidade para você e é útil para todos.', ['Combinar um horário menos movimentado.', 'Escolher um lugar fixo.'], 'fim'),
          _o('Prefiro que a gente varie, mas eu aviso se não aguentar.', 'Combina um aviso', [['sara', 'Ok! Você diz e a gente ajusta.']], 'Combinar um aviso dá liberdade para tentar lugares novos sem ficar preso a eles.', ['Combinar uma palavra de aviso.', 'Combinar de sair por um tempo e voltar.'], 'fim'),
          _o('Hoje foi legal. Obrigado por entenderem.', 'Agradece', [['bruno', 'A gente que agradece! Sempre bom ter você.']], 'Agradecer fecha bem a conversa. O assunto pode voltar quando você quiser planejar.', ['Dizer que quer repetir o programa.', 'Mandar uma mensagem depois.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Falar de necessidades sensoriais pode ser curto e prático. Você viu como pedir um lugar diferente, usar um recurso seu e combinar como planejar os próximos encontros.', takeaways: ['Propor uma solução concreta costuma funcionar melhor do que só dizer "está ruim".', 'Você escolhe quanto quer explicar.', 'Planejar o lugar antes devolve previsibilidade.'] },
  },

  // ------------------------------------------------------------------ 11
  {
    id: 'nova-escola', ctx: 'escola', title: 'Primeiro dia numa turma nova', color: '#4D8DFF', icon: 'bookOpen', minutes: 6, place: 'Sala de aula nova',
    intro: 'Você mudou de escola. A professora apresenta você à turma, e uma colega chamada Helena senta ao seu lado no primeiro intervalo.',
    cast: [{ id: 'helena', name: 'Helena', role: 'Colega', color: '#EE6F5A' }, { id: 'prof', name: 'Prof. Ricardo', role: 'Professor', color: '#4D8DFF' }],
    nodes: {
      a: { step: 1, scene: [['prof', 'Pessoal, esta é a nova pessoa da turma. Quer falar algo sobre você?']], prompt: 'Todos olham para você. O que faz?',
        options: [
          _o('Oi, eu sou… e gosto de desenhar e de jogos.', 'Se apresenta', [['prof', 'Que legal! Quem mais gosta de desenhar?']], 'Uma apresentação curta, com um ou dois interesses, ajuda os colegas a encontrarem assuntos em comum.', ['Dizer só o nome e sentar.', 'Mostrar um desenho depois.'], 'b1'),
          _o('Prefiro me apresentar depois, em particular.', 'Pede outro momento', [['prof', 'Claro! A gente combina um momento depois.']], 'Pedir outra forma de se apresentar é um direito. O professor aceitou e protegeu você da exposição.', ['Escrever um cartão de apresentação.', 'Pedir que a Helena apresente você.'], 'b2'),
          _o('(Fico em silêncio e olho para a mesa.)', 'Silêncio', [['prof', 'Tudo bem, sem pressa. Pode sentar ali, perto da Helena.']], 'Silêncio acontece quando a pressão é alta. O professor foi gentil e indicou um lugar ao lado de alguém acolhedor.', ['Dizer "Depois eu me apresento".', 'Levantar a mão para falar só o nome.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['helena', 'Eu desenho também! Quer ver meu caderno no intervalo?']], prompt: 'A Helena convidou você. O que responde?',
        options: [
          _o('Quero! Eu também trouxe o meu.', 'Aceita animado', [['helena', 'Perfeito! Vamos sentar no pátio?']], 'Aceitar um convite ligado a um interesse seu costuma ser uma porta de entrada confortável.', ['Perguntar onde vão ficar.', 'Mostrar um desenho só.'], 'c'),
          _o('Pode ser, mas o pátio é barulhento. Podemos ficar na sala?', 'Aceita com ajuste', [['helena', 'Podemos! A professora deixa a gente ficar.']], 'Aceitar e ajustar o lugar permite aproveitar o convite sem se sobrecarregar.', ['Sugerir a biblioteca.', 'Escolher um canto calmo do pátio.'], 'c'),
          _o('Hoje eu prefiro ficar sozinho, mas amanhã, quem sabe.', 'Adia', [['helena', 'Tudo bem! Amanhã eu pergunto de novo.']], 'No primeiro dia, tudo é novo e cansa. Adiar com gentileza mantém o convite aberto.', ['Dizer "Quero sim, só preciso de um dia".', 'Pedir para ela mostrar o caderno de longe.'], 'c'),
        ] },
      b2: { step: 2, scene: [['helena', 'Oi! Eu sou a Helena. Eu também demorei para me acostumar quando cheguei aqui.']], prompt: 'Ela se aproximou sem pressa. Como responde?',
        options: [
          _o('Oi, Helena. Obrigado por vir falar comigo.', 'Agradece', [['helena', 'De nada! Se quiser, eu mostro a escola.']], 'Agradecer a iniciativa dela é um jeito simples de responder. Ela ofereceu ajuda concreta.', ['Perguntar onde fica o banheiro e a cantina.', 'Dizer só "Oi" e sorrir.'], 'c'),
          _o('(Aceno com a cabeça.)', 'Gesto', [['helena', 'Ótimo! Eu falo devagar, tudo bem?']], 'Um gesto também comunica. A Helena adaptou o ritmo sem você precisar pedir.', ['Acrescentar uma palavra depois.', 'Mostrar o horário e perguntar a sala.'], 'c'),
          _o('Eu preciso saber o horário e onde ficam as salas.', 'Vai ao ponto', [['helena', 'Claro, olha: eu te passo o mapa e o horário.']], 'Pedir exatamente o que precisa é eficiente e muita gente acolhe esse jeito.', ['Perguntar quem pode ajudar se ela não estiver.', 'Pedir o horário por escrito.'], 'c'),
        ] },
      c: { step: 3, scene: [['prof', 'Se algo ficar confuso nos próximos dias, como prefere me avisar?'], ['helena', 'E se quiser, a gente senta junto de novo amanhã.']], prompt: 'Os dois ofereceram apoio. O que responde?',
        options: [
          _o('Prefiro escrever num papel, e quero sentar com a Helena.', 'Escolhe seus apoios', [['prof', 'Combinado. Deixe o papel na minha mesa.'], ['helena', 'Ótimo!']], 'Escolher o formato e o lugar mostra o que funciona para você. Eles estão dispostos a ajustar.', ['Pedir uma agenda com os horários.', 'Combinar um sinal com o professor.'], 'fim'),
          _o('Obrigado. Eu aviso quando precisar.', 'Agradece', [['prof', 'Perfeito. Qualquer coisa, estou aqui.']], 'Agradecer e deixar aberto é válido. Eles sabem que podem ajudar.', ['Anotar dúvidas para perguntar depois.', 'Pedir o contato da escola.'], 'fim'),
          _o('Preciso de alguns dias para me acostumar antes de decidir.', 'Pede tempo', [['prof', 'Claro. Sem pressa.']], 'Adaptar-se a um lugar novo leva tempo. Dizer isso dá a eles uma noção do ritmo.', ['Combinar de conversar em uma semana.', 'Pedir o mapa da escola para estudar em casa.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Começar numa escola nova envolve muitas decisões. Você viu formas de se apresentar, receber convites e pedir os apoios que funcionam para você.', takeaways: ['Dá para se apresentar de vários jeitos, inclusive por escrito.', 'Aceitar um convite com ajuste de lugar costuma funcionar bem.', 'Escolher quais apoios usar é parte da adaptação.'] },
  },

  // ------------------------------------------------------------------ 12
  {
    id: 'prova-e-prazo', ctx: 'escola', title: 'Conversar com o professor sobre prova e prazos', color: '#3BB3C4', icon: 'calendar', minutes: 6, place: 'Sala dos professores',
    intro: 'A prova de Ciências é na próxima semana e você está com dificuldade para se organizar. Quer pedir um ajuste, mas não sabe como começar.',
    cast: [{ id: 'paulo', name: 'Prof. Paulo', role: 'Professor', color: '#3BB3C4' }],
    nodes: {
      a: { step: 1, scene: [['paulo', 'Oi! Você queria falar comigo?']], prompt: 'Como você começa a conversa?',
        options: [
          _o('Queria conversar sobre a prova. Tenho dificuldade de me organizar.', 'Diz o tema', [['paulo', 'Claro. Quer me contar o que está difícil?']], 'Começar pelo assunto evita rodeios. O professor entendeu que era algo sobre a prova e abriu espaço.', ['Mostrar o caderno e apontar a parte confusa.', 'Entregar um bilhete com o que quer dizer.'], 'b1'),
          _o('(Entrego um bilhete que escrevi antes.)', 'Usa o bilhete', [['paulo', 'Obrigado por escrever! Deixe-me ler com calma.']], 'Levar a conversa escrita ajuda a não esquecer pontos e diminui a pressão da fala.', ['Ler o bilhete em voz alta, se preferir.', 'Pedir para ele ler e responder depois.'], 'b1'),
          _o('Preciso de mais tempo para a prova.', 'Vai direto ao pedido', [['paulo', 'Entendo. Pode me explicar por que precisa?']], 'Ir direto ao pedido é eficiente. Normalmente o professor perguntará o motivo, então vale preparar uma frase.', ['Dizer "Leio devagar e me perco nas questões".', 'Pedir uma conversa marcada.'], 'b2'),
        ] },
      b1: { step: 2, scene: [['paulo', 'O que ajudaria você a estudar melhor?']], prompt: 'Ele perguntou o que ajuda. O que responde?',
        options: [
          _o('Um roteiro com o que vai cair na prova, dia a dia.', 'Pede um roteiro', [['paulo', 'Posso montar. Quer em tabela ou em tópicos?']], 'Pedir um formato concreto dá ao professor algo possível de fazer. Roteiros ajudam muitos alunos.', ['Pedir exemplos de questões.', 'Pedir o resumo dos tópicos principais.'], 'c'),
          _o('Fazer a prova em sala separada, mais silenciosa.', 'Pede um ambiente', [['paulo', 'Vou ver com a coordenação se há uma sala livre.']], 'Pedir um ambiente com menos estímulos é um ajuste comum. O professor pode precisar consultar a escola.', ['Pedir para sentar na primeira fileira.', 'Pedir o uso de fones sem música.'], 'c'),
          _o('Não sei o que ajudaria. Posso pensar e voltar?', 'Pede tempo', [['paulo', 'Claro, me procure até quarta.']], 'Dizer que não sabe ainda é honesto. O professor deu um prazo, o que ajuda a organizar a decisão.', ['Anotar ideias em casa.', 'Perguntar quais ajustes outros alunos costumam usar.'], 'c'),
        ] },
      b2: { step: 2, scene: [['paulo', 'Você tem algum laudo ou combinado com a coordenação sobre isso?']], prompt: 'Ele perguntou sobre apoios formais. Como responde?',
        options: [
          _o('Sim, tenho um laudo. Posso trazer uma cópia.', 'Fala do laudo', [['paulo', 'Ótimo, assim consigo formalizar o ajuste.']], 'Ter o documento facilita a escola a oficializar os apoios. Mas o pedido continua válido sem ele em muitos contextos.', ['Pedir para falar também com a coordenação.', 'Pedir que o professor guarde o laudo em sigilo.'], 'c'),
          _o('Ainda não, mas gostaria de combinar um ajuste.', 'Sem laudo', [['paulo', 'Vamos conversar com a coordenação para ver como ajudar.']], 'Você pode pedir ajustes sem um documento em mãos. A escola pode orientar os próximos passos.', ['Pedir que a coordenação marque uma reunião.', 'Pedir ajuda para a família entender o processo.'], 'c'),
          _o('Prefiro conversar sobre isso com minha família presente.', 'Pede apoio', [['paulo', 'Combinado, marcamos uma reunião com seus responsáveis.']], 'Pedir que alguém de confiança participe é válido. Reuniões com a família costumam ser comuns em escolas.', ['Pedir que a família escreva um e-mail.', 'Pedir uma reunião curta e objetiva.'], 'c'),
        ] },
      c: { step: 3, scene: [['paulo', 'Combinamos assim, então. Como prefere que eu confirme com você?']], prompt: 'Ele quer registrar o combinado. Como responde?',
        options: [
          _o('Por escrito, no caderno ou por e-mail.', 'Escolhe o canal', [['paulo', 'Perfeito, mando por escrito hoje.']], 'Pedir a confirmação por escrito ajuda a lembrar e evita dúvidas. Costuma funcionar para todos.', ['Pedir uma cópia para a família.', 'Anotar no próprio celular.'], 'fim'),
          _o('Pode me falar pessoalmente, mas devagar.', 'Pede ritmo', [['paulo', 'Certo, vou com calma.']], 'Dizer o ritmo que facilita a compreensão é uma boa maneira de colaborar.', ['Pedir que repita os pontos principais.', 'Anotar enquanto ele fala.'], 'fim'),
          _o('Obrigado. Eu volto a falar com você se precisar.', 'Agradece', [['paulo', 'Qualquer coisa, estou aqui.']], 'Agradecer e deixar aberto fecha com cordialidade. Você pode voltar quando quiser.', ['Marcar uma segunda conversa.', 'Pedir um prazo de revisão.'], 'fim'),
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Pedir ajustes é um direito e pode ser feito de várias formas: falando, escrevendo, pedindo reunião. Você viu como escolher o canal e dizer o que ajuda.', takeaways: ['Ajustes concretos (roteiro, sala silenciosa) são mais fáceis de combinar.', 'Você pode usar bilhete ou escrita para dizer o que quer.', 'Pedir o combinado por escrito ajuda a lembrar.'] },
  }
);
