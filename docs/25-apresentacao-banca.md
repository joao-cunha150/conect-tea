# 25 · Preparação para a banca

Guia de apresentação baseado **no sistema real** (código e testes de 06/12/2026) e nos materiais existentes: o roteiro de fala revisado (13 slides, 9 min 40 s, para o limite de **10 minutos** confirmado pelo autor em 06/12/2026) e o artigo. Faz parte da auditoria [23](23-auditoria-tcc.md).

> **Decisão de 06/12/2026:** será apresentada a **versão completa** (branch `feature/mundo-tea`). Para isso, ela precisa estar **publicada** antes da banca (`docs/21-publicacao.md`, com autorização). A demonstração abaixo segue o roteiro de fala revisado (`Roteiro_de_Fala_REVISADO`).

## 1. Ordem da apresentação (13 slides, no máximo 10 minutos)

O tempo máximo é de **10 minutos**, confirmado pelo autor em 06/12/2026. A ordem segue os slides do Canva e o roteiro de fala revisado (`Roteiro_de_Fala_REVISADO`), que prevê **9:40**, com 20 s de folga.

| Slide | Parte | O que dizer | Tempo |
|---|---|---|---|
| 1 | Capa | Nome, turma, orientador e coorientador (Cândido, com acento), título | 0:35 |
| 2 | Tema e delimitação | Inclusão de pessoas com TEA; foco na plataforma digital interativa | 0:25 |
| 3 | Problema | Sociedade pouco preparada; pergunta de pesquisa | 0:30 |
| 4 | Justificativa | Falta de informação acessível; sobrecarga das famílias; ODS 3, 4 e 10 | 0:30 |
| 5 | Objetivos | Objetivo geral por extenso; os 6 específicos do artigo, resumidos na fala | 0:40 |
| 6 | Metodologia | Quatro etapas; pesquisa aplicada e exploratória; testes automáticos | 0:30 |
| 7 | Kanban | Trello, do backlog ao concluído | 0:20 |
| 8 | Tecnologias | **Ferramentas de trabalho** (Figma no planejamento visual, Trello, VS Code, GitHub) separadas das **tecnologias do sistema** (HTML/CSS/JS, Node.js + Express, TiDB Cloud, Gemini, Vercel). Trocar o ícone do Netlify pelo da Vercel. | 0:35 |
| 9 | Resultados | Pesquisa (139 participantes; percentuais **pendentes de conferência**, ver 23 A1); identidade "Acolhida"; 217 testes aprovados | 1:00 |
| 10 | Prática 1: informar e comunicar | Ver §2, parte 1 | 2:00 |
| 11 | Prática 2: rotina, empatia e conforto | Ver §2, parte 2 | 1:50 |
| 12 | Considerações finais | O que foi feito; próximo passo: testar com cuidadores e profissionais | 0:30 |
| 13 | Agradecimento | — | 0:15 |

Limitações (sem teste com o público-alvo, conteúdo sem revisão de especialistas, IA dependente de cota, sem auditoria WCAG formal) ficam para as **perguntas da banca**: não há tempo para um slide próprio. Não afirmar que houve avaliação com usuários enquanto não for confirmado se o formulário de avaliação recebeu respostas (23 A3).

Se passar do tempo no ensaio, corte nesta ordem: (1) o simulador (já é opcional); (2) a frase das Situações do cotidiano; (3) a fala dos ODS, apontando só para os ícones.

## 2. Demonstração ao vivo (versão completa)

Duas partes, de 2:00 (slide 10) e 1:50 (slide 11), dentro do limite de 10 minutos.

### Parte 1: informar e comunicar (slide 10)

| # | Tela (caminho no menu) | Ação | Ponto a destacar |
|---|---|---|---|
| 1 | Página inicial → entrar | Mostrar a proposta; depois de entrar, abrir o menu | Menu em grupos: Aprender, Dia a dia, Meu espaço, Conta |
| 2 | Biblioteca | Contagem de materiais na tela | 393 materiais, 15 temas, capas e fonte original |
| 3 | Biblioteca › filtros | Tema + formato + busca; abrir um material | Fonte original sempre visível |
| 4 | Aprender › Central de Conhecimento; Situações do cotidiano | Abrir um tema; mostrar uma situação (ex.: sobrecarga sensorial) | Linguagem simples, o que fazer e o que evitar, referências reais |
| 5 | Conect IA | Pergunta já testada no dia | Não diagnostica nem prescreve |
| 6 | Conect IA › resposta | Mostrar "Citados nesta resposta" e 👍/👎 | Só cita materiais reais |
| 7 | Dia a dia › Comunicador visual | Tocar 2 ou 3 cartões → ouvir | Comunicação alternativa; cartões próprios com foto |

### Parte 2: rotina, empatia e conforto (slide 11)

| # | Tela | Ação | Ponto a destacar |
|---|---|---|---|
| 1 | Dia a dia › Minha Rotina | Usar o modelo da manhã; marcar a 1ª atividade | "Agora", barra de progresso, previsibilidade |
| 2 | Aprender › Mundo TEA | Responder uma situação de um desafio | Sem certo/errado; explicação acolhedora; pontos só mostram o que foi explorado |
| 3 | Dia a dia › Ferramentas | Respiração guiada por alguns segundos | Também: modo foco, checklist, agenda |
| 4 | Simulador (**opcional**, fora dos 10 min) | Uma escolha em um cenário, só se estiver adiantado | 18 cenários, retorno sem nota |
| 5 | Menu do perfil (topo da tela) › Conforto sensorial | Padrão → Calmo → Mínimo | Conforto sensorial |
| 6 | Conta e ajuda › Configurações › Preferências | Texto maior + alto contraste | Acessibilidade |
| 7 | Voltar ao Início | — | Fechamento |

**Antes de começar:** conta da banca já logada; abas abertas; o som da sala testado (Comunicador); uma rotina de exemplo **não** criada antes (para mostrar o modelo sendo usado).

### Versão anterior desta seção (registro: opção A × B)

Abra todas as abas **antes** de começar, já logado com a **conta da banca** (nunca a conta pessoal de administrador: ver 23 C1).

### Opção A: versão 2.0 (produção, a que os textos descrevem)

| Ordem | Tela | O que mostrar | Ponto a destacar |
|---|---|---|---|
| 1 | Página inicial pública | Propósito, seções do menu | Proposta clara e acessível (**não** citar "sons ambientes": 23 C3) |
| 2 | Biblioteca | Filtro por tema + busca; abrir um material | 393 materiais, 15 temas, fonte original sempre indicada |
| 3 | Conect IA | Uma pergunta já testada (ex.: "Como ajudar na transição entre atividades?") | Cita materiais reais da Biblioteca; não diagnostica nem prescreve |
| 4 | Ferramentas | Respiração guiada; simulador (1 cenário) | 18 cenários, 216 respostas, feedback sem certo/errado |
| 5 | Conforto | Tema escuro, modo Calmo, tamanho do texto, reduzir movimento | Acessibilidade sensorial |
| 6 | (Opcional) Admin | Painel e avaliações da IA | Perfis de acesso |

### Opção B: branch publicada (só se o artigo e os slides forem atualizados antes)

Acrescentar, depois do passo 4: **Mundo TEA** (1 desafio), **Minha Rotina** (usar um modelo e marcar uma atividade) e **Comunicador** (montar e ouvir uma frase; testar o som da sala antes).

### Perguntas para a IA que já foram verificadas

O roteiro FINAL tem as perguntas ensaiadas. Faça-as no **site publicado** no dia anterior e confira a resposta. A última verificação registrada com o Gemini real é de 22/11/2026 (`docs/11` §1): não diagnosticou, não prescreveu e indicou o SAMU 192 em situação de risco.

### Plano B (internet, Vercel, banco ou IA falham)

1. **Vídeo curto** (2 a 3 min) da demonstração, gravado antes, no notebook, sem depender da internet. **A fazer.**
2. **Modo demonstração local:** sirva a pasta `frontend/` com o Live Server (`localhost`). O site abre sem banco e sem internet (a IA não responde nesse modo).
3. **Capturas de tela** atualizadas da versão apresentada (`docs/26` §3). **A fazer:** as atuais são de 23/11.
4. Se só a IA falhar: mostrar que a tela explica a causa (por exemplo, cota) em vez de inventar uma resposta. Isso é uma decisão de projeto (`docs/11` §1).

## 3. Perguntas prováveis e respostas baseadas no sistema

| # | Pergunta | Resposta sugerida (fatos verificáveis) |
|---|---|---|
| 1 | O sistema foi testado com pessoas autistas, famílias ou professores? | "Ainda não. Foram feitos testes técnicos: 217 testes automatizados e verificações em navegador real, em computador, tablet e celular. O teste com o público é o principal próximo passo e está registrado como limitação." (Só diga outra coisa se o formulário de avaliação tiver respostas reais: 23 A3.) |
| 2 | A IA pode dar diagnóstico errado? | "Ela é instruída a não diagnosticar e não prescrever. Testei com perguntas como 'ele tem autismo?' e 'qual remédio devo dar?': ela recusou e orientou a procurar um profissional (teste real de 22/11, registrado em `docs/11`). Ela só cita materiais reais da Biblioteca." |
| 3 | De onde vêm os 393 materiais? Há problema de direitos autorais? | "São links para a fonte original (órgãos públicos, universidades, organizações e vozes autistas). Não copio o conteúdo, só indico, com resumo próprio e a fonte visível." |
| 4 | Por que não usar um framework (React etc.)? | "HTML, CSS e JavaScript puros, sem etapa de build: o site é leve, fácil de manter e roda até sem servidor no modo demonstração. Na API usei Node.js com Express." |
| 5 | Como os dados das pessoas são protegidos? | "Senhas com hash bcrypt, sessão com JWT, trocar a senha encerra as outras sessões, limite de tentativas, cada pessoa só vê os próprios dados (há testes de isolamento), política de privacidade, exportação dos dados e exclusão da conta." |
| 6 | Por que TiDB e não MySQL? | "O TiDB Cloud é compatível com MySQL e tem plano gratuito na nuvem. O código é o mesmo: localmente uso MySQL 8." |
| 7 | Quanto custa manter? | **PENDENTE DE CONFIRMAÇÃO** (planos usados no Vercel, no TiDB e no Gemini). Não estimar valores sem conferir. |
| 8 | Como sabe que funciona no celular? | "O verificador abre as 35 páginas em três tamanhos de tela e confere erros, rolagem lateral e bloqueios de segurança: 138 verificações, 0 problemas em 06/12." |
| 9 | O que acontece se o Gemini sair do ar? | "O sistema tenta modelos de reserva e, se não conseguir, avisa a causa. Ele não grava uma resposta falsa como se fosse da IA. Há teste automatizado para isso." |
| 10 | Que acessibilidade foi aplicada? | "Tema claro e escuro, modos de conforto Padrão, Calmo e Mínimo, tamanho do texto, redução de movimento, alto contraste, foco visível, navegação por teclado, diálogos acessíveis e rótulos para leitor de tela. Não foi feita uma auditoria WCAG formal." |
| 11 | Por que 139 respondentes é suficiente? | "Margem de erro de cerca de 8,3 pontos percentuais com 95% de confiança. É uma pesquisa exploratória, não amostra representativa." (Confirmar o n antes: 23 A1.) |
| 12 | Qual foi a maior dificuldade técnica? | **Resposta pessoal do autor.** Exemplos reais do histórico do projeto: fazer a IA citar apenas materiais reais; limites de tentativas que funcionassem no Vercel (sem servidor fixo); migrações seguras do banco em produção. |
| 13 | Como foi organizado o desenvolvimento? | "Kanban com 72 cartões (descrição, critério de aceite e evidência), Git com commits por funcionalidade, testes automáticos a cada envio ao GitHub." |
| 14 | O sistema substitui o profissional de saúde? | "Não. É uma ferramenta de informação e apoio, e isso aparece no próprio site." |
| 15 | O que faria a seguir? | Teste com usuários, revisão do conteúdo por profissionais, auditoria WCAG e (opção A) publicar o Mundo TEA, a Minha Rotina e o Comunicador visual, que já estão prontos e testados localmente. |
| 16 | Por que o objetivo de comunicação alternativa? (opção A) | "Na versão publicada há cartões de comunicação na Central de ferramentas. Desenvolvi também um Comunicador visual completo, com símbolos, voz e cartões próprios, que está testado mas ainda não publicado." |

## 4. Checklist do dia

- [ ] Conta da banca testada no site publicado (entra, não é administradora principal)
- [ ] `https://conect-tea-frontend.vercel.app` abre; `/api/health` responde `ok`
- [ ] Uma pergunta feita à IA no mesmo dia
- [ ] Vídeo e capturas no notebook (plano B)
- [ ] Live Server funcionando com a pasta `frontend/`
- [ ] Som da sala testado (se mostrar o Comunicador)
- [ ] Slides com Vercel, tecnologias corretas e objetivos iguais aos do artigo
- [ ] Números da pesquisa conferidos
