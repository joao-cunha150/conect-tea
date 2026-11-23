// ============================================================
// Simulador de situações sociais — conteúdo dos cenários.
// Cada cenário tem 3 momentos de decisão com ramificações reais:
//   início (a) → desenvolvimento (b1 ou b2, conforme a escolha) → desfecho (c) → fechamento.
// Não há resposta "certa" ou "errada": cada opção traz um tom, uma leitura acolhedora e outras possibilidades.
// Campos da opção: t = o que você diz/faz · tone = tom (rótulo neutro) · say = reação dos personagens [quem, fala]
//                  why = como pode ser interpretado · alt = outras possibilidades · next = próximo momento
// ============================================================
const SIM_SCENARIOS = [
  // ------------------------------------------------------------------ 1
  {
    id: 'conhecer-pessoa', title: 'Conhecer uma pessoa nova', color: '#4D8DFF', icon: 'users', minutes: 5, place: 'Aniversário de uma colega',
    intro: 'Você foi ao aniversário da Bia. Quase ninguém ali é do seu grupo, e uma pessoa que você não conhece se aproxima da mesa dos salgadinhos.',
    cast: [{ id: 'bia', name: 'Bia', role: 'Aniversariante', color: '#F2B84B' }, { id: 'leo', name: 'Léo', role: 'Primo da Bia', color: '#3DD6F5' }],
    nodes: {
      a: { step: 1, scene: [['leo', 'Oi! Eu sou o Léo, primo da Bia. Acho que a gente ainda não se conheceu.']], prompt: 'Como você responde?',
        options: [
          { t: 'Oi, eu sou… e sou da turma da Bia.', tone: 'Direta', say: [['leo', 'Prazer! Então você conhece a Bia da escola?']], why: 'Apresentar-se de forma simples e objetiva dá ao Léo informação clara e uma porta aberta para continuar. Muita gente aprecia essa clareza.', alt: ['Dizer o nome e perguntar "E você, de onde conhece a Bia?"', 'Sorrir, acenar e dizer só o nome, se falar mais cansar agora.'], next: 'b1' },
          { t: 'Oi. (Aceno com a cabeça e sorrio.)', tone: 'Discreta', say: [['leo', 'Ah, tudo bem, sem pressa! Se quiser, a gente fica aqui perto da comida.']], why: 'Um gesto também é comunicação. O Léo pode ler isso como timidez ou como "quero ir devagar", e muitas pessoas respeitam o ritmo do outro.', alt: ['Acrescentar uma palavra depois, quando se sentir mais à vontade.', 'Mostrar a comida e dizer "Esse aqui está bom", como um primeiro assunto fácil.'], next: 'b1' },
          { t: 'Você gosta dos salgadinhos? Esse de queijo está ótimo.', tone: 'Pelo assunto', say: [['leo', 'Ha, gosto sim! Já provou o de frango?']], why: 'Começar por algo que está bem à frente de vocês tira a pressão de "falar de si". O assunto concreto costuma facilitar a conversa.', alt: ['Dizer primeiro o nome e só depois comentar sobre a comida.', 'Perguntar "Você conhece alguém aqui além da Bia?".'], next: 'b2' },
        ] },
      b1: { step: 2, scene: [['leo', 'Eu estou meio perdido aqui, não conheço quase ninguém. E você, costuma ir a festas assim?']], prompt: 'O que você responde?',
        options: [
          { t: 'Na verdade festa me cansa um pouco. Mas vim por causa da Bia.', tone: 'Sincera', say: [['leo', 'Entendo! Eu também fico meio esgotado com barulho. Quer ir lá fora um pouco?']], why: 'Falar honestamente como se sente pode criar proximidade: o Léo se identificou e ofereceu uma saída. Nem sempre a outra pessoa reage assim, mas aqui ela acolheu.', alt: ['Dizer só "Depende do dia" e voltar para o assunto da festa.', 'Perguntar de volta, "E você, gosta?", para dividir a atenção da conversa.'], next: 'c' },
          { t: 'Costumo ir pouco. Prefiro grupos pequenos.', tone: 'Neutra', say: [['leo', 'Faz sentido. Aqui até que está tranquilo, são poucos na nossa mesa.']], why: 'Uma resposta curta e verdadeira mantém a conversa leve, sem expor mais do que você quer. Dá espaço para o Léo continuar, se desejar.', alt: ['Contar de um lugar onde você se sente mais à vontade.', 'Perguntar o que ele costuma fazer nos fins de semana.'], next: 'c' },
          { t: 'Eu vou, sim. Você gosta de jogos?', tone: 'Muda de assunto', say: [['leo', 'Hmm, jogos? Gosto! Mas por que a pergunta de repente?']], why: 'Mudar para um assunto que você domina pode ser um jeito de se sentir seguro. Às vezes a outra pessoa estranha a troca, e uma frase de ligação ajuda.', alt: ['Ligar os temas: "Festas me lembram de jogos em grupo, você joga?".', 'Responder à pergunta primeiro e depois sugerir o novo assunto.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['leo', 'Ha, ainda não! Mas e você, é amigo da Bia há muito tempo?']], prompt: 'O que você responde?',
        options: [
          { t: 'Desde o ano passado. Eu sou o…', tone: 'Retoma o nome', say: [['leo', 'Prazer, eu sou o Léo! Que bom que você falou, eu ia perguntar.']], why: 'Voltar à apresentação depois, com calma, funciona bem. Ninguém precisa seguir a ordem "perfeita" para se conhecerem.', alt: ['Perguntar o nome dele: "E o seu nome?".', 'Não se apresentar agora e esperar a Bia fazer isso, se preferir.'], next: 'c' },
          { t: 'Faz um tempo. Ela é bem atenciosa.', tone: 'Objetiva', say: [['leo', 'Ela é mesmo. A gente mora perto, então eu conheço a Bia desde pequeno.']], why: 'Respostas objetivas costumam bastar. O Léo ganhou um detalhe sobre a Bia e pode contar algo dele também.', alt: ['Perguntar há quanto tempo ele a conhece.', 'Contar uma coisa específica que você gosta nela.'], next: 'c' },
          { t: '(Fico em silêncio e olho para os salgadinhos.)', tone: 'Pausa', say: [['leo', 'Sem problema, às vezes eu também fico sem saber o que dizer.']], why: 'Silêncios são normais. Aqui, o Léo normalizou a pausa em vez de forçar. Se quiser, é possível retomar quando estiver pronto.', alt: ['Dizer "Só um minuto, estou pensando", para o silêncio ter explicação.', 'Pegar um copo de água e voltar à conversa em seguida.'], next: 'c' },
        ] },
      c: { step: 3, scene: [['bia', 'Pessoal! Vamos cantar parabéns daqui a pouco, venham para perto da mesa!']], prompt: 'E agora, como você quer seguir?',
        options: [
          { t: 'Ir com o Léo e ficar no cantinho, mais afastado.', tone: 'Com companhia', say: [['leo', 'Boa, aqui dá para ver tudo sem aperto.']], why: 'Escolher um lugar que respeita seus limites e ter alguém por perto faz o momento barulhento ficar mais confortável.', alt: ['Ficar perto da porta para poder sair se precisar.', 'Avisar a Bia que prefere ficar um pouco atrás.'], next: 'fim' },
          { t: 'Ir para perto da mesa e participar do parabéns.', tone: 'Participa', say: [['bia', 'Que bom que você veio para perto!']], why: 'Participar de perto mostra carinho pela Bia. Vale lembrar que dá para sair um instante depois, se o volume pesar.', alt: ['Participar e combinar um sinal com o Léo para pausar.', 'Cantar baixinho ou só bater palmas.'], next: 'fim' },
          { t: 'Dizer "Vou ficar aqui, mas parabéns para a Bia".', tone: 'Dá seu recado', say: [['bia', 'Tudo bem! Depois eu guardo um pedaço de bolo para você.']], why: 'Avisar o que vai fazer evita mal-entendidos e mostra cuidado. A Bia entendeu e sugeriu um jeito de incluir você depois.', alt: ['Mandar um recado com o Léo.', 'Aparecer só para o abraço no final.'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Você viu três maneiras de começar uma conversa com alguém novo: pelo nome, pelo gesto ou por um assunto no ambiente. Nenhuma é a única válida.', takeaways: ['Começar por algo concreto (comida, lugar) tira a pressão da conversa.', 'Dizer como você se sente, se quiser, pode aproximar as pessoas.', 'Silêncios e pausas são normais, e dá para avisar que precisa de um tempo.'] },
  },

  // ------------------------------------------------------------------ 2
  {
    id: 'conversa-em-grupo', title: 'Participar de uma conversa em grupo', color: '#3BB3C4', icon: 'messageCircle', minutes: 6, place: 'Mesa do almoço',
    intro: 'No intervalo, você senta com a Lia, o Théo e o Caio. Eles conversam rápido sobre uma série, e você ainda não sabe como entrar na conversa.',
    cast: [{ id: 'lia', name: 'Lia', role: 'Colega', color: '#EE6F5A' }, { id: 'theo', name: 'Théo', role: 'Colega', color: '#54B27A' }, { id: 'caio', name: 'Caio', role: 'Colega', color: '#8B6FD6' }],
    nodes: {
      a: { step: 1, scene: [['lia', 'Aquele final do episódio foi inacreditável!'], ['theo', 'Total! Eu não esperava aquele vilão.']], prompt: 'Você quer participar. O que faz?',
        options: [
          { t: 'Eu ainda não vi o episódio. Do que vocês estão falando?', tone: 'Pergunta', say: [['lia', 'Ah, tem spoiler, então vamos devagar! É a série da escola de magia.']], why: 'Dizer que não viu e perguntar é uma entrada honesta. Mostra interesse sem fingir. Os colegas ajustaram a conversa para incluir você.', alt: ['Esperar uma pausa e perguntar qual é o nome da série.', 'Ouvir mais um pouco antes de decidir se quer falar.'], next: 'b1' },
          { t: 'Eu também achei. (Mesmo sem ter visto.)', tone: 'Concorda', say: [['theo', 'Sério? Qual cena você mais gostou?']], why: 'Concordar pode ser um jeito rápido de entrar, mas a pergunta seguinte pode deixar você numa situação desconfortável. Existem caminhos mais leves para isso.', alt: ['Dizer "Estou tentando acompanhar" e perguntar mais.', 'Mudar para algo que você sabe da série, como um personagem.'], next: 'b2' },
          { t: '(Fico ouvindo e sorrindo, sem falar.)', tone: 'Escuta', say: [['caio', 'E você, tem visto alguma coisa legal?']], why: 'Escutar também é participar. Aqui o Caio percebeu e abriu espaço para você. Nem sempre isso acontece, e você pode abrir o espaço quando quiser.', alt: ['Fazer um comentário curto, como "Interessante!".', 'Pedir para eles explicarem a série em uma frase.'], next: 'b1' },
        ] },
      b1: { step: 2, scene: [['lia', 'Você precisa ver! A gente pode contar do começo, se quiser.'], ['theo', 'Mas sem spoiler, prometo.']], prompt: 'Eles convidam você. Como responde?',
        options: [
          { t: 'Quero sim, mas conta só os personagens principais.', tone: 'Define o limite', say: [['lia', 'Fechado! São três: a Nina, o Tomás e o professor Garcia.']], why: 'Dizer o que você quer ouvir é um jeito de cuidar de si e manter a conversa fluindo. Pedidos claros costumam ser bem recebidos.', alt: ['Pedir para mandarem o nome da série e ver depois.', 'Dizer "Hoje estou só ouvindo", se preferir.'], next: 'c' },
          { t: 'Hoje não estou com energia para muita informação. Pode ser outro dia?', tone: 'Sincera', say: [['theo', 'Sem problema! Eu te mando o nome da série depois.']], why: 'Falar de energia é honesto e respeita seu limite. Convidar para "outro dia" mantém a porta aberta.', alt: ['Trocar contatos para conversar com calma por mensagem.', 'Ficar só ouvindo mais um pouco.'], next: 'c' },
          { t: 'Eu gosto de outra série. Posso contar um pouco?', tone: 'Traz o seu assunto', say: [['caio', 'Claro, conta! Qual é?']], why: 'Trazer seu interesse pode enriquecer a conversa e mostra que você também tem algo para dividir. Vale observar se o grupo quer ouvir agora.', alt: ['Falar em duas ou três frases e perguntar se eles conhecem.', 'Combinar de contar no próximo intervalo.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['theo', 'Qual foi a cena que você mais gostou? A da ponte ou a do laboratório?']], prompt: 'Você não viu o episódio. E agora?',
        options: [
          { t: 'Na verdade eu não vi ainda. Desculpa, fiquei sem saber como entrar.', tone: 'Esclarece', say: [['lia', 'Tranquilo! Acontece com todo mundo.'], ['theo', 'Ainda bem que falou, senão a gente ia dar spoiler!']], why: 'Esclarecer costuma aliviar a tensão. Mostra vontade de participar, e os colegas costumam acolher quando percebem que a pessoa se esforçou.', alt: ['Dizer isso de forma mais curta: "Ainda não vi".', 'Fazer uma pergunta sobre a série.'], next: 'c' },
          { t: 'A da ponte. (Acertando às cegas.)', tone: 'Arrisca', say: [['theo', 'Ah, a da ponte foi boa! Por que você gostou dela?']], why: 'Uma resposta de adivinhação pode funcionar, mas as perguntas seguintes podem ficar difíceis. Aqui há várias saídas, como esclarecer no meio da conversa.', alt: ['Dizer "Gostei de tudo, mas quero ouvir vocês".', 'Esclarecer a qualquer momento: "Para ser sincero, ainda não vi".'], next: 'c' },
          { t: 'Prefiro não falar sobre isso agora.', tone: 'Recusa', say: [['lia', 'Tudo bem! A gente muda de assunto, então.']], why: 'Recusar educadamente é um direito. Pode ser útil indicar o que você prefere, para o grupo saber como incluir você.', alt: ['Propor outro assunto: "Alguém viu o jogo de ontem?".', 'Dizer só "Estou cansado agora" e ficar ouvindo.'], next: 'c' },
        ] },
      c: { step: 3, scene: [['caio', 'O intervalo já está acabando. A gente pode combinar de sentar juntos amanhã de novo?']], prompt: 'Como você responde ao convite?',
        options: [
          { t: 'Pode ser! Eu levo uma ideia de assunto.', tone: 'Aceita', say: [['lia', 'Ótimo! Amanhã então.']], why: 'Aceitar e já pensar num tema mostra compromisso com o grupo. Combinar antes também ajuda a se sentir preparado.', alt: ['Aceitar sem prometer nada e ver como está o dia.', 'Dizer "Pode ser, depende de como eu estiver".'], next: 'fim' },
          { t: 'Eu gostei, mas prefiro grupos menores. Talvez às vezes?', tone: 'Define o jeito', say: [['theo', 'Entendido! A gente pode ser menos barulhento.']], why: 'Dizer seu jeito de conviver ajuda o grupo a ajustar. Pessoas diferentes ficam bem em formatos diferentes.', alt: ['Escolher uma pessoa do grupo para conversar mais perto.', 'Combinar um dia fixo na semana.'], next: 'fim' },
          { t: 'Obrigado pelo convite. Preciso pensar.', tone: 'Pede tempo', say: [['caio', 'Claro, sem pressão. A gente fala amanhã.']], why: 'Pedir tempo é uma resposta válida. Evita um "sim" que você não consiga manter e mostra respeito pelos seus limites.', alt: ['Mandar uma mensagem à noite com a resposta.', 'Dizer "Estou pensando em ir, avisar de manhã".'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Em grupos a conversa corre rápido. Você viu que dá para entrar perguntando, escutando, contando seu assunto ou dizendo que precisa de um ritmo diferente.', takeaways: ['Escutar já é participar, e você escolhe quando falar.', 'Esclarecer "ainda não vi" pode aliviar a tensão para todos.', 'Dizer o formato que funciona para você (grupo menor, mensagens) ajuda os outros a incluir você.'] },
  },

  // ------------------------------------------------------------------ 3
  {
    id: 'pedir-ajuda-professor', title: 'Pedir ajuda a um professor', color: '#F2B84B', icon: 'bookOpen', minutes: 5, place: 'Sala de aula, fim da aula',
    intro: 'A professora Marta passou um exercício e você não entendeu o enunciado. A turma está fazendo a atividade, e você precisa pedir ajuda.',
    cast: [{ id: 'marta', name: 'Profª Marta', role: 'Professora', color: '#4D8DFF' }],
    nodes: {
      a: { step: 1, scene: [['marta', 'Pessoal, quem tiver dúvida pode me chamar. Vou passar pelas carteiras.']], prompt: 'Você tem uma dúvida. Como pede ajuda?',
        options: [
          { t: 'Levantar a mão e esperar a professora chegar.', tone: 'Sinal combinado', say: [['marta', 'Oi, pode falar. Qual é a dúvida?']], why: 'Levantar a mão é um jeito claro e silencioso de chamar. A professora vem até você, e isso evita se expor diante da turma.', alt: ['Escrever a dúvida num papel e entregar.', 'Dizer baixinho "Professora, posso fazer uma pergunta?" quando ela passar.'], next: 'b1' },
          { t: 'Ir até a mesa dela e perguntar.', tone: 'Vai até ela', say: [['marta', 'Vem cá. Me mostra o exercício.']], why: 'Ir até a mesa permite conversar com mais calma e, às vezes, sem ruído. Funciona melhor quando a professora está disponível.', alt: ['Esperar ela terminar de falar com outro aluno.', 'Combinar com ela um momento no fim da aula.'], next: 'b1' },
          { t: 'Esperar um pouco mais para ver se consigo descobrir sozinho.', tone: 'Tenta primeiro', say: [['marta', '(Passa pela sua carteira e vê que você está parado.) Está tudo bem aqui?']], why: 'Tentar sozinho pode ser útil, mas se o tempo passa e a dúvida continua, pedir ajuda é uma boa decisão. A professora notou e abriu a conversa.', alt: ['Marcar um tempo: "Se eu não entender em 5 minutos, chamo".', 'Perguntar a um colega de confiança primeiro.'], next: 'b2' },
        ] },
      b1: { step: 2, scene: [['marta', 'Então, o que você não entendeu?']], prompt: 'Como você explica a dúvida?',
        options: [
          { t: 'Não entendi a palavra "estimar" no enunciado.', tone: 'Aponta o ponto exato', say: [['marta', 'Boa! "Estimar" é calcular um valor aproximado. Quer um exemplo?']], why: 'Apontar o que exatamente não ficou claro ajuda a professora a explicar do jeito certo e economiza tempo.', alt: ['Mostrar o trecho no caderno com o dedo.', 'Pedir um exemplo parecido já resolvido.'], next: 'c' },
          { t: 'Não entendi o exercício todo.', tone: 'Geral', say: [['marta', 'Vamos por partes, então. Leia o primeiro pedaço comigo.']], why: 'Quando a dúvida parece grande demais, dizer isso também funciona. A professora pode dividir em partes e conduzir.', alt: ['Pedir para ela ler o enunciado em voz alta.', 'Dizer qual parte você acha mais confusa.'], next: 'c' },
          { t: 'Posso escrever minha dúvida? Fica mais fácil para mim.', tone: 'Prefere escrever', say: [['marta', 'Claro! Escreva aqui no papel que eu leio.']], why: 'Pedir um formato que funciona para você é válido. Escrever pode reduzir pressão e organizar o pensamento.', alt: ['Mandar a dúvida por mensagem ou na agenda.', 'Mostrar com desenho ou esquema.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['marta', 'Eu vi que você está parado há um tempo. Quer ajuda com o exercício?']], prompt: 'Ela veio até você. O que responde?',
        options: [
          { t: 'Quero. Não entendi o enunciado.', tone: 'Aceita', say: [['marta', 'Ok! Me mostra qual parte.']], why: 'Aceitar a ajuda oferecida pode ser mais simples do que iniciar o pedido. Aqui você só precisou dizer sim e apontar a dificuldade.', alt: ['Dizer "Estou travado na primeira linha".', 'Pedir um exemplo antes de explicar.'], next: 'c' },
          { t: 'Estou bem. Só preciso de mais um tempo.', tone: 'Pede tempo', say: [['marta', 'Tudo bem. Se mudar de ideia, é só me chamar.']], why: 'Pedir tempo é legítimo. Ela deixou a porta aberta, e você pode chamar quando estiver pronto.', alt: ['Combinar um sinal, como levantar a mão.', 'Pedir ajuda no fim da aula.'], next: 'c' },
          { t: '(Fico sem saber o que dizer.)', tone: 'Pausa', say: [['marta', 'Sem pressa. Posso explicar o exercício primeiro e você me diz o que ficou confuso.']], why: 'Ficar sem palavras acontece, principalmente sob pressão. Ela ofereceu um caminho sem exigir uma resposta imediata.', alt: ['Apontar com o dedo o trecho difícil.', 'Dizer "Preciso de um minuto".'], next: 'c' },
        ] },
      c: { step: 3, scene: [['marta', 'Consegue seguir agora? Se aparecer outra dúvida, como prefere me avisar?']], prompt: 'Como você responde?',
        options: [
          { t: 'Prefiro levantar a mão. Pode ser?', tone: 'Combina um sinal', say: [['marta', 'Combinado. Eu passo olhando a sala e vou até você.']], why: 'Combinar um jeito de pedir ajuda tira o peso de decidir toda vez. Vale também para outras aulas.', alt: ['Combinar um cartão colorido na mesa.', 'Combinar uma conversa curta no fim de cada aula.'], next: 'fim' },
          { t: 'Prefiro escrever e entregar a você.', tone: 'Combina um formato', say: [['marta', 'Perfeito. Pode deixar um papelzinho na minha mesa.']], why: 'Ter um canal escrito dá controle sobre o que dizer. Muitas pessoas, com ou sem autismo, preferem assim.', alt: ['Usar a agenda ou o e-mail da escola.', 'Escrever e mostrar só quando estiver pronto.'], next: 'fim' },
          { t: 'Eu aviso quando precisar. Obrigado!', tone: 'Agradece', say: [['marta', 'De nada! Pode contar comigo.']], why: 'Agradecer e seguir é uma forma simples de fechar. Se a dúvida voltar, você pode retomar o assunto, e vale lembrar que ela se mostrou disponível.', alt: ['Dizer "Se eu precisar, levanto a mão".', 'Guardar o contato para depois.'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Pedir ajuda tem várias formas: levantar a mão, ir à mesa, escrever, esperar a professora vir. Pode combinar com ela o que funciona melhor para você.', takeaways: ['Apontar o ponto exato da dúvida ajuda a explicação a ser útil.', 'Você pode pedir o formato que prefere (escrever, mostrar, explicar por partes).', 'Combinar um sinal com antecedência reduz o peso de pedir ajuda toda vez.'] },
  },

  // ------------------------------------------------------------------ 4
  {
    id: 'pedir-pausa', title: 'Expressar que precisa de uma pausa', color: '#8B6FD6', icon: 'volume', minutes: 5, place: 'Almoço de família',
    intro: 'A casa da tia Rô está cheia. A música está alta, muita gente fala ao mesmo tempo, e você sente que o barulho está pesando mais do que consegue suportar.',
    cast: [{ id: 'ro', name: 'Tia Rô', role: 'Anfitriã', color: '#EE6F5A' }, { id: 'davi', name: 'Davi', role: 'Primo', color: '#3DD6F5' }],
    nodes: {
      a: { step: 1, scene: [['ro', 'Vem, senta aqui na mesa grande que vai ter bolo e parabéns!'], ['davi', 'Você está com uma cara cansada. Tudo bem?']], prompt: 'Você precisa de uma pausa. O que faz?',
        options: [
          { t: 'Preciso de um tempo de silêncio. Posso ir ao quarto por 15 minutos?', tone: 'Pede com clareza', say: [['ro', 'Claro, filho. Vai lá, o quarto de hóspedes está livre.']], why: 'Dizer o que precisa e por quanto tempo ajuda os outros a entender sem se preocupar. Muitas pessoas respeitam quando o pedido é claro.', alt: ['Pedir um lugar mais calmo, como o quintal.', 'Combinar um horário de volta para tranquilizar a família.'], next: 'b1' },
          { t: 'Estou com dor de cabeça, vou sair um pouco.', tone: 'Dá uma desculpa', say: [['davi', 'Quer que eu pegue um remédio ou água?']], why: 'Às vezes é mais fácil dar uma explicação conhecida. Pode gerar cuidados que você não precisa, e dá para ajustar depois.', alt: ['Dizer "Estou com o barulho pesado", se for confortável.', 'Escolher uma frase curta e combinar com um familiar de confiança.'], next: 'b2' },
          { t: '(Saio sem avisar para o quintal.)', tone: 'Sai sem dizer', say: [['ro', '(A tia percebe e vai atrás.) Ei, tudo bem? Você sumiu!']], why: 'Sair rápido costuma ser sinal de que o limite chegou. Avisar depois, ainda que com uma frase, ajuda os outros a não se preocuparem.', alt: ['Mandar mensagem para alguém: "Estou lá fora, só preciso respirar".', 'Combinar de antemão um gesto de "preciso de pausa".'], next: 'b2' },
        ] },
      b1: { step: 2, scene: [['davi', '(Bate na porta devagar.) Posso entrar? Só queria saber se está tudo bem.']], prompt: 'Você está no quarto, e o Davi chegou. O que responde?',
        options: [
          { t: 'Obrigado, mas estou bem. Preciso só de mais um pouco sozinho.', tone: 'Mantém a pausa', say: [['davi', 'Beleza! Eu aviso a tia que você volta já já.']], why: 'Você manteve sua pausa e o Davi respeitou. Dizer "mais um pouco" dá a ele uma ideia do tempo.', alt: ['Dizer quanto tempo falta.', 'Pedir para ele avisar quando for hora do bolo.'], next: 'c' },
          { t: 'Pode entrar, mas sem falar muito, por favor.', tone: 'Aceita companhia', say: [['davi', 'Fechado. Eu fico aqui quietinho.']], why: 'Pedir companhia com regras claras funciona para muita gente: você não fica sozinho e o ambiente continua calmo.', alt: ['Pedir para ele ficar do lado de fora, mas por perto.', 'Combinar uma atividade silenciosa, como ver algo no celular.'], next: 'c' },
          { t: 'Preciso ir embora. Pode avisar a tia?', tone: 'Quer sair', say: [['davi', 'Claro. Quer que eu ligue para seus pais?']], why: 'Às vezes a pausa não resolve e sair é a melhor escolha. Pedir apoio para avisar já é uma decisão cuidadosa.', alt: ['Tentar mais 10 minutos e reavaliar.', 'Pedir que um adulto de confiança leve você embora.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['ro', 'Filho, o que aconteceu? Eu não queria te deixar desconfortável.']], prompt: 'Ela quer entender. Como você explica?',
        options: [
          { t: 'O barulho estava alto demais. Preciso de um lugar mais quieto.', tone: 'Explica o motivo', say: [['ro', 'Ah, entendi. Vou baixar a música e você fica no quarto o tempo que quiser.']], why: 'Explicar o motivo real costuma levar a soluções (abaixar o som, mudar de lugar). Nem sempre isso é possível, mas vale tentar.', alt: ['Explicar só "Está barulhento para mim".', 'Pedir para a tia avisar os outros para falarem mais baixo.'], next: 'c' },
          { t: 'Não é nada. Só estou cansado.', tone: 'Resume', say: [['ro', 'Então descansa um pouco, tá? Depois eu te chamo para o bolo.']], why: 'Uma resposta curta preserva sua energia. A tia não sabe o motivo, mas deu espaço. Se quiser, mais tarde dá para explicar.', alt: ['Explicar depois, com mais calma ou por mensagem.', 'Dizer "Depois te conto", para ela não ficar preocupada.'], next: 'c' },
          { t: '(Não consigo explicar agora.)', tone: 'Sem palavras', say: [['ro', 'Tudo bem, não precisa falar agora. Fica o tempo que precisar.']], why: 'Quando faltam palavras, estar em silêncio é válido. A tia respeitou, e você pode explicar depois.', alt: ['Mostrar com um gesto que quer ficar sozinho.', 'Escrever uma mensagem curta no celular.'], next: 'c' },
        ] },
      c: { step: 3, scene: [['ro', '(Mais tarde.) Já cantamos o parabéns, mas guardei seu pedaço de bolo. Quer que a gente combine algo para a próxima vez?']], prompt: 'Como você responde?',
        options: [
          { t: 'Quero. Se eu fizer este gesto, é porque preciso de uma pausa.', tone: 'Combina um sinal', say: [['ro', 'Combinado! E aviso o pessoal para dar espaço quando você fizer isso.']], why: 'Um sinal combinado evita ter que explicar toda vez. Facilita muito em ambientes cheios.', alt: ['Combinar uma palavra-código.', 'Escolher um cantinho fixo da casa para pausas.'], next: 'fim' },
          { t: 'Quero um lugar calmo reservado quando houver festa.', tone: 'Pede um espaço', say: [['ro', 'Ótima ideia! Deixo o quarto de hóspedes arrumado.']], why: 'Ter um lugar reservado dá segurança antes mesmo de precisar. Muitas pessoas ficam mais tranquilas só por saber que ele existe.', alt: ['Levar fones de ouvido para ajudar.', 'Combinar um horário de chegada e de saída.'], next: 'fim' },
          { t: 'Obrigado pelo bolo. Hoje não quero falar sobre isso.', tone: 'Deixa para depois', say: [['ro', 'Sem problema. A gente conversa outro dia.']], why: 'Deixar a conversa para outro dia é válido. A porta ficou aberta, e a tia mostrou que quer ajudar.', alt: ['Mandar uma mensagem no dia seguinte.', 'Pedir ao Davi para ajudar a combinar.'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Pedir uma pausa é um cuidado, não um incômodo. Você viu formas de avisar, explicar ou apenas se afastar, e jeitos de combinar o que fazer da próxima vez.', takeaways: ['Dizer o que precisa e por quanto tempo ajuda os outros a respeitar.', 'Sinais e espaços combinados antes poupam explicações no meio da sobrecarga.', 'Sem palavras no momento? Dá para explicar depois, por mensagem ou outro dia.'] },
  },

  // ------------------------------------------------------------------ 5
  {
    id: 'mudanca-de-planos', title: 'Lidar com uma mudança inesperada de planos', color: '#54B27A', icon: 'calendar', minutes: 5, place: 'Mensagem de última hora',
    intro: 'Você combinou com o Nico de ir ao cinema às 16h. Faltando meia hora, chega uma mensagem: o filme está lotado, e ele propõe ir a uma pizzaria.',
    cast: [{ id: 'nico', name: 'Nico', role: 'Amigo', color: '#F2B84B' }],
    nodes: {
      a: { step: 1, scene: [['nico', 'Mudou o plano! O cinema está lotado, e a sessão foi cancelada. Vamos na pizzaria da esquina? Chego em 15 min!']], prompt: 'Como você responde à mensagem?',
        options: [
          { t: 'Preciso de um minuto para pensar. Já te respondo.', tone: 'Pede tempo', say: [['nico', 'Claro, sem pressa! Eu espero aqui na calçada.']], why: 'Mudanças de última hora podem pesar. Pedir um minuto mostra que você leva o plano a sério. O Nico entendeu e deu espaço.', alt: ['Pedir mais detalhes, como o horário e o lugar.', 'Respirar fundo antes de decidir.'], next: 'b1' },
          { t: 'Prefiro manter o cinema. Tem outra sessão?', tone: 'Mantém', say: [['nico', 'Tem uma às 18h. Mas aí a gente ia ficar sem lanche antes. Dá para você esperar?']], why: 'Dizer o que prefere é válido, e vale ver as alternativas. Aqui a combinação está aberta a negociar.', alt: ['Propor um horário diferente para outro dia.', 'Perguntar por que o plano mudou.'], next: 'b2' },
          { t: 'Tá, pode ser. (Mas fico tenso por dentro.)', tone: 'Aceita', say: [['nico', 'Beleza! Valeu por topar. Já pedi uma mesa quietinha, pelo menos.']], why: 'Aceitar rápido pode ser uma forma de manter a amizade, mas depois você pode se sentir esgotado. É possível aceitar e, ainda assim, falar o que precisa.', alt: ['Aceitar e perguntar sobre o lugar (barulho, cardápio).', 'Dizer "Topo, mas preciso ver como é o lugar".'], next: 'b1' },
        ] },
      b1: { step: 2, scene: [['nico', 'Chegando! A pizzaria é pequena, mas bem calma a essa hora. Tem um cardápio no site, quer ver antes?']], prompt: 'Como você se prepara?',
        options: [
          { t: 'Quero sim. Vou olhar o cardápio e escolher antes de chegar.', tone: 'Se prepara', say: [['nico', 'Boa ideia! Eu também vou ver aqui.']], why: 'Antecipar detalhes (cardápio, lugar) reduz imprevistos e dá mais controle. É uma boa estratégia para mudanças.', alt: ['Ver fotos do lugar.', 'Pedir ao Nico para descrever o ambiente.'], next: 'c' },
          { t: 'Prefiro chegar e ver na hora.', tone: 'Vai ver', say: [['nico', 'Beleza, a gente decide lá.']], why: 'Nem toda pessoa precisa antecipar tudo. Se você se sente confortável assim, é válido.', alt: ['Combinar de olhar o cardápio na mesa com calma.', 'Ter um plano B, como pedir só uma bebida.'], next: 'c' },
          { t: 'Podemos escolher um lugar mais conhecido para mim?', tone: 'Propõe outro lugar', say: [['nico', 'Posso sim! Qual lugar você prefere?']], why: 'Fazer uma contraproposta é uma forma de participar da decisão. O Nico mostrou flexibilidade.', alt: ['Sugerir um lugar que vocês já foram.', 'Pedir para ele escolher entre duas opções.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['nico', 'Hmm, 18h fica tarde para mim. Mas eu topo ir à pizzaria só se for bom para você também.']], prompt: 'Vocês estão negociando. O que você diz?',
        options: [
          { t: 'Vamos à pizzaria, mas a gente marca o cinema outro dia.', tone: 'Negocia', say: [['nico', 'Combinado! Marco o cinema para sábado, ok?']], why: 'Aceitar a mudança e já combinar uma nova data devolve previsibilidade. O Nico gostou de ter algo concreto.', alt: ['Pedir para confirmar a nova data por mensagem.', 'Escolher já o filme do sábado.'], next: 'c' },
          { t: 'Prefiro cancelar por hoje e remarcar.', tone: 'Adia', say: [['nico', 'Tudo bem! Fico chateado, mas entendo. Qual dia fica bom?']], why: 'Cancelar é válido quando o plano mudou demais. Dizer isso com clareza e propor nova data cuida da amizade.', alt: ['Explicar o motivo em uma frase.', 'Sugerir uma versão menor do plano.'], next: 'c' },
          { t: 'Eu espero até 18h, não me incomodo.', tone: 'Aceita esperar', say: [['nico', 'Sério? Então eu passo no mercado e chego às 17h30.']], why: 'Esperar pode manter seu plano original. Vale pensar em como ocupar o tempo, para a espera não pesar.', alt: ['Ficar com uma atividade de que gosta enquanto espera.', 'Pedir o horário exato de novo.'], next: 'c' },
        ] },
      c: { step: 3, scene: [['nico', 'Foi tranquilo, no fim das contas! Mas da próxima vez, se algo mudar, como prefere que eu avise?']], prompt: 'O que você responde?',
        options: [
          { t: 'Prefiro saber o quanto antes, mesmo que não tenha certeza.', tone: 'Pede antecedência', say: [['nico', 'Anotado! Aviso assim que souber.']], why: 'Pedir antecedência ajuda a processar mudanças. Muitas pessoas preferem receber o aviso cedo, mesmo incompleto.', alt: ['Pedir mensagem escrita em vez de ligação.', 'Pedir que ele diga a nova ideia junto com a mudança.'], next: 'fim' },
          { t: 'Pode avisar por mensagem, com um plano B já escolhido.', tone: 'Pede plano B', say: [['nico', 'Boa! Sempre mando duas opções.']], why: 'Ter um plano B pronto diminui a sensação de queda de planos. Mostra uma forma de colaborar com o amigo.', alt: ['Escolher juntos três planos reservas.', 'Combinar um lugar fixo de reserva.'], next: 'fim' },
          { t: 'Quando acontecer, eu vejo. Obrigado por perguntar.', tone: 'Deixa aberto', say: [['nico', 'Beleza! Qualquer coisa, a gente se fala.']], why: 'Nem sempre é preciso definir tudo. Agradecer e deixar aberto é válido, e você pode voltar ao assunto quando quiser.', alt: ['Falar sobre isso depois, por mensagem.', 'Pensar em como se sentiu e contar ao Nico.'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Mudar de plano em cima da hora pode ser difícil. Você viu jeitos de pedir tempo, negociar, se preparar e combinar como ser avisado nas próximas vezes.', takeaways: ['Pedir um minuto para pensar é uma resposta válida.', 'Antecipar detalhes (lugar, cardápio) devolve parte da previsibilidade.', 'Combinar como prefere ser avisado ajuda os amigos a cuidar da combinação.'] },
  },

  // ------------------------------------------------------------------ 6
  {
    id: 'atividade-em-grupo', title: 'Participar de uma atividade em grupo', color: '#EE6F5A', icon: 'target', minutes: 6, place: 'Trabalho em grupo na escola',
    intro: 'A professora formou grupos para um cartaz sobre o meio ambiente. Você ficou com a Ana, o Rafa e a Júlia, e eles já começaram a dividir as tarefas.',
    cast: [{ id: 'ana', name: 'Ana', role: 'Colega', color: '#4D8DFF' }, { id: 'rafa', name: 'Rafa', role: 'Colega', color: '#54B27A' }, { id: 'julia', name: 'Júlia', role: 'Colega', color: '#F2B84B' }],
    nodes: {
      a: { step: 1, scene: [['ana', 'Eu faço o título e a pesquisa. Rafa, você desenha?'], ['rafa', 'Desenho, claro! E a Júlia fica com os textos?']], prompt: 'Sobrou espaço para você. O que diz?',
        options: [
          { t: 'Posso ficar com as imagens e a organização do cartaz?', tone: 'Propõe uma tarefa', say: [['ana', 'Ótimo! Ajuda muito alguém cuidar do conjunto.']], why: 'Escolher uma tarefa que combina com você é uma boa maneira de entrar no grupo. Você mostrou iniciativa e clareza.', alt: ['Perguntar o que ainda falta fazer.', 'Pedir para pensar com calma e responder em uns minutos.'], next: 'b1' },
          { t: 'Pode ser o que sobrar. Me avisem o que for.', tone: 'Aceita o que sobrar', say: [['julia', 'Então fica com a pesquisa de imagens, pode ser?']], why: 'Deixar o grupo decidir é simples e evita conflito. O risco é ficar com algo de que você não gosta. Vale dizer se isso acontecer.', alt: ['Perguntar quais tarefas existem antes de aceitar.', 'Dizer uma preferência, mesmo que pequena.'], next: 'b2' },
          { t: 'Eu prefiro trabalhar sozinho nessa parte.', tone: 'Prefere sozinho', say: [['ana', 'Ah, tá… mas é trabalho de grupo, precisamos combinar certinho.']], why: 'Querer trabalhar sozinho é um jeito de se proteger do barulho. O grupo precisa saber como ficar integrado, e dá para combinar um meio-termo.', alt: ['Trabalhar sozinho em uma parte e mostrar ao grupo depois.', 'Sugerir dividir o grupo em duplas.'], next: 'b2' },
        ] },
      b1: { step: 2, scene: [['rafa', 'Mas eu queria opinar nas imagens também, tá?'], ['julia', 'E eu tenho umas ideias de cores.']], prompt: 'Há mais pessoas querendo opinar. Como lida?',
        options: [
          { t: 'Vamos fazer um rascunho no papel e cada um comenta.', tone: 'Organiza', say: [['ana', 'Boa! Um rascunho ajuda a visualizar.']], why: 'Propor um método concreto transforma várias opiniões em um passo visível. Isso costuma diminuir discussões.', alt: ['Dividir por turnos: cada um escolhe uma parte.', 'Pedir ideias por escrito primeiro.'], next: 'c' },
          { t: 'Podem mandar as ideias por escrito que eu junto.', tone: 'Por escrito', say: [['julia', 'Tá bom! Eu te mando meu rascunho agora.']], why: 'Receber ideias por escrito dá mais controle sobre o que entra no trabalho. O grupo precisa topar esse formato.', alt: ['Criar uma pasta ou um grupo de mensagens.', 'Combinar um prazo para as ideias.'], next: 'c' },
          { t: 'Fico incomodado com muita gente falando junto. Podemos falar um de cada vez?', tone: 'Pede regra', say: [['rafa', 'Foi mal! Vou esperar a minha vez.']], why: 'Pedir uma regra de fala dá previsibilidade e ajuda o grupo todo a conversar melhor.', alt: ['Usar um objeto para quem fala.', 'Pedir para combinarem por mensagem.'], next: 'c' },
        ] },
      b2: { step: 2, scene: [['ana', 'Podemos ajustar. Qual parte você prefere fazer?']], prompt: 'Eles perguntam sua preferência. O que responde?',
        options: [
          { t: 'Prefiro a organização do cartaz, tipo layout e cores.', tone: 'Escolhe', say: [['ana', 'Perfeito, ninguém estava cuidando disso.']], why: 'Dizer o que prefere ajuda o grupo a aproveitar o que cada um faz bem.', alt: ['Dizer duas opções e deixar o grupo escolher.', 'Pedir um exemplo de como a tarefa funciona.'], next: 'c' },
          { t: 'Não sei ainda. Posso ver o material e dizer depois?', tone: 'Pede tempo', say: [['julia', 'Pode! Eu te mostro o que já temos.']], why: 'Pedir tempo para decidir é uma resposta legítima. Ver o material primeiro ajuda a escolher com mais segurança.', alt: ['Dar um prazo: "Respondo até o final da aula".', 'Pedir ajuda a quem entende o material.'], next: 'c' },
          { t: 'Prefiro uma parte sem apresentar para a turma.', tone: 'Define o limite', say: [['rafa', 'Sem problema! Eu apresento, e você cuida da parte escrita.']], why: 'Dizer o limite com clareza permite que o grupo ajuste a divisão. Muita gente prefere trabalhar nos bastidores.', alt: ['Aceitar apresentar uma parte curta.', 'Gravar a parte falada, se a escola permitir.'], next: 'c' },
        ] },
      c: { step: 3, scene: [['ana', 'Faltam 10 minutos para entregar o cartaz. Estamos atrasados em uma parte!']], prompt: 'Está apertado. Como você reage?',
        options: [
          { t: 'Vamos priorizar o que está mais importante e deixar o resto simples.', tone: 'Prioriza', say: [['rafa', 'É verdade, vamos pelo essencial.']], why: 'Reduzir o escopo em cima da hora é uma estratégia madura de trabalho. Mostra que você enxerga o todo.', alt: ['Perguntar quem pode ajudar em cada parte.', 'Pedir mais 5 minutos à professora.'], next: 'fim' },
          { t: 'Preciso de um minuto para respirar. Depois eu volto.', tone: 'Faz uma pausa', say: [['julia', 'Claro, pode ir. A gente segura aqui.']], why: 'Quando a pressão sobe, uma pausa curta ajuda a retomar com mais clareza. Avisar que vai voltar tranquiliza o grupo.', alt: ['Ir beber água e voltar.', 'Pedir ao grupo um minuto de silêncio.'], next: 'fim' },
          { t: 'Eu termino a minha parte rápido e depois ajudo no resto.', tone: 'Foca na própria parte', say: [['ana', 'Perfeito, assim a gente fecha a tempo.']], why: 'Concentrar-se na sua parte e se oferecer depois funciona bem quando o tempo aperta. Vale avisar o que já está pronto.', alt: ['Pedir ajuda se travar.', 'Escolher a parte menor para terminar primeiro.'], next: 'fim' },
        ] },
    },
    ending: { title: 'Fim do cenário', text: 'Em grupo, cada pessoa contribui de um jeito. Você viu como propor tarefas, pedir formato, dizer limites e lidar com a pressão do tempo.', takeaways: ['Propor uma tarefa que combine com você ajuda o grupo a se organizar.', 'Pedir regras de conversa (um de cada vez, por escrito) beneficia todos.', 'Fazer uma pausa curta e avisar que vai voltar é uma forma de cuidar do trabalho e de você.'] },
  },
];
