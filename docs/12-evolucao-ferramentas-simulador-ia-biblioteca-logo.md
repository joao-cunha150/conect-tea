# 12 — Evolução: ferramentas, simulador, Conect IA, Biblioteca e nova logo

Data: 22/11/2026. Este documento registra o que foi **implementado e testado** nesta etapa e o que **ainda depende de configuração ou de você**. Nada foi enviado para produção (sem commit, push, deploy ou migração no banco real).

## 1. Central de ferramentas (14 ferramentas)

Reorganizada por finalidade, com hierarquia: uma faixa **"Preciso de ajuda agora"** (Modo crise com mais peso, Respiração, Mapa do meu momento), o **Simulador** em destaque e quatro famílias.

| Família | Ferramentas |
|---|---|
| Entender como estou | Como estou, **Meu ambiente ideal**, **Meu kit de apoio** |
| Dizer o que preciso | **O que estou precisando**, Cartões de comunicação |
| Organizar e antecipar | **Preparador de mudanças**, Agora e depois, Checklist |
| Tempo, foco e agenda | Modo foco, Cronômetro, Agenda e lembretes |

Cinco ferramentas novas (em `frontend/js/pages/ferramentas-novas.js` + `css/ferramentas-novas.css`):

- **Mapa do meu momento**: mapa de energia × conforto (toque, arraste, teclas de seta ou controles), ambiente e necessidades; sugere ferramentas reais; salva registros e mostra os últimos no próprio mapa.
- **O que estou precisando**: 11 necessidades × 3 intensidades × 4 interlocutores geram a frase; tela cheia, leitura em voz alta (só ao clicar), copiar e guardar mensagens.
- **Preparador de mudanças**: 7 modelos editáveis; "hoje é assim → vai ficar assim", o que continua igual, etapas marcáveis, contagem de dias, vários planos salvos.
- **Meu ambiente ideal**: muda tema, conforto sensorial, tamanho do texto, movimento e contraste do site na hora e monta um cartão de perfil sensorial (som, luz, gente, toque, cheiros).
- **Meu kit de apoio**: o que acalma, o que sobrecarrega, sinais, estratégias (ferramentas do site e próprias), pessoas de apoio e materiais da Biblioteca (busca de verdade).

Os dados das ferramentas novas ficam só no navegador (`localStorage`, chaves `conectTea:tool:*`). Checklist e Agenda continuam usando a API real.

## 2. Simulador de situações sociais (18 cenários)

12 cenários novos (`js/scenarios-mais.js`, `js/scenarios-mais2.js`) somam-se aos 6 originais: grupo no celular, mal-entendido com amigo, dizer "não", necessidade sensorial, primeiro dia em turma nova, prova e prazos, transporte público, atendimento numa loja, abraço e toque, interesse especial, perguntas insistentes em jantar de família, presente inesperado. Cada um tem 3 momentos com ramificação, 2–3 personagens com nome, reações diferentes por resposta, leitura acolhedora de cada escolha, outras possibilidades, "voltar e testar outra resposta" e fechamento com o caminho feito.

Novidades da interface: filtro por contexto (amizades, escola, família, lugares públicos, limites pessoais, eventos) e indicador de "digitando" antes da resposta do personagem (desligado em Calmo, Mínimo e movimento reduzido). O texto evita certo/errado e não pede que a pessoa imite comportamentos.

## 3. Conect IA

- Fluxo verificado no navegador com a **API real, MySQL de teste e Gemini real**: cadastro pela interface → conversa (Enter envia, Shift+Enter quebra linha, indicador de digitação) → resposta formatada → recarregar a página → conversa e mensagens continuam → nova conversa → novo login mostra as conversas do usuário.
- Falhas da IA aparecem **dentro da conversa**, com a causa em linguagem simples e o botão "Tentar de novo"; o texto digitado volta ao campo.
- O prompt agora descreve as 5 ferramentas novas e os 18 cenários; os nomes de ferramentas citados pela IA viram links; a sugestão de materiais da Biblioteca ficou mais rigorosa (evita coincidências de palavras genéricas).
- **Como testar você mesmo:** `cd backend && node scripts/teste-local.js` e abra `http://localhost:5600/usar-api-real` (detalhes no cabeçalho do script). A chave do Gemini é lida pelo servidor a partir do `backend/.env` e nunca é exibida nem enviada ao navegador.

## 4. Biblioteca (173 materiais)

- 107 originais intactos (`catalog.js`, mesmo hash) + 53 da 1ª ampliação + **13 da 2ª** (`js/catalog-ampliado-2.js`, ids 402–414): normas (Decreto 8.368/2014, Convenção sobre os Direitos das Pessoas com Deficiência), cartilhas (OAB-RJ, MPSC), guias e e-books universitários (UNESP, UEPG, USP), material para adolescentes e adultos (Vanderbilt, em português), revisão científica de acesso aberto (UNESP) e páginas institucionais (Ministério da Saúde, NHS, CDC, Autism Central).
- Verificação: links abertos em 22/11/2026; PDFs conferidos pela capa; normas pelo texto oficial. Itens cujo conteúdo não pôde ser confirmado (dois PDFs que não renderizaram) **não entraram**. Um candidato repetia um link já existente e foi descartado.
- **Filtros novos, calculados dos dados reais:** *Origem* (órgãos públicos e de saúde, universidades e pesquisa, organizações e institutos, vídeos/podcasts/mídia, conteúdo do Conect TEA — pelo domínio do link) e *Idioma* (declarado no material). Entram no endereço (`?origem=…&idioma=…`) e nas pílulas de filtros ativos.
- Banco: `backend/database/migracoes/003-biblioteca-ampliada-2.sql` (+ `-desfazer`). Testado só no banco `conect_tea_e2e`: 160 → 173, idempotente, desfazer volta a 160. **Não executada em produção.** Um teste intermediário mostrou que um link repetido faria o "desfazer" apagar um material original; o item foi removido da lista e o ambiente de teste foi restaurado.

## 5. Nova logo "Encaixe"

Duas peças de quebra-cabeça (azul e ciano) que formam um só quadrado, separadas por uma folga constante (espaço negativo); a peça azul entrega o pino à ciano, com um ponto âmbar (a individualidade), e a peça ciano tem um pino voltado para fora (a conexão continua). Geometria em grade, legível a 16 px. Fonte única: `frontend/js/brand.js`; arquivos gerados por `node scripts/gerar-marca.js` em `frontend/assets/brand/` (símbolo claro/escuro/uma cor, horizontal, empilhada, ícone do app, favicon; PNG 180/192/512). Aplicada no menu, topo, acesso, landing, favicon, manifesto e página `marca.html`. Verificação: nenhuma página usa a marca antiga.

## 6. Testes desta etapa

- E2E de referência (API real + MySQL + Gemini): **54/54** (repetido depois das mudanças).
- Navegador (Chrome headless, API real e modo demonstração): simulador (18 cenários até o fim, voltar, filtro, digitação), 5 ferramentas novas (interações, persistência, celular), Biblioteca (filtros, busca, página do material), chat real.
- Acessibilidade (axe-core 4.9.1): 0 violações nas ferramentas novas; corrigidos um contraste (cartão âmbar do simulador no tema claro) e um papel ARIA nas sugestões do chat.
- Varredura de todas as páginas em 1440×900, 1280×720 e 390×844, claro e escuro, mais Calmo e Mínimo: ver `_ARQUIVOS-DO-PROJETO/previas/PREVIA-EVOLUCAO/` (fora do repositório, na pasta acima).

## 7. O que ainda depende de configuração ou de você

| Item | Situação |
|---|---|
| `GEMINI_API_KEY` no Vercel | necessário para a IA em produção |
| E-mail de recuperação de senha | falta `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` |
| Migrações da Biblioteca 1 e 2 no banco de produção | não executadas; faça backup e rode primeiro em teste |
| Ferramentas novas e simulador | dados só no navegador (não sincronizam entre aparelhos) |
| Voz dos cartões e do "O que estou precisando" | depende do navegador e do aparelho; não testada em dispositivo real |
| Links dos materiais originais que falham a partir deste computador (eduCAPES, Introvertendo, OPAS) | conferir no navegador |
| Revisão por profissionais | o texto dos cenários e das ferramentas deve ser lido por profissionais e por pessoas autistas antes de uso amplo |
| Limitador de requisições em memória, ausência de CSP, limpeza do CSS antigo | decisões futuras |

## 8. Refinamento visual das ferramentas e do simulador (22/11/2026)

Causa raiz do cartão "Sobrecarregado" (e de problemas parecidos): colunas e tamanhos de fonte dependiam da largura da **janela**, não do espaço real do painel, que encolhe dentro das Configurações ou com texto ampliado. E a fonte dos títulos (Inter Tight) tem espaço entre palavras estreito (0,2 em), o que, com o espaçamento negativo, colava palavras ("Um poucoagitado").

- `ferramentas-ui.css`: o palco da ferramenta virou contêiner (`container: tw / inline-size`). A escala "Como estou" passa de 5 colunas para 3 + 2 centralizadas e depois lista, conforme a largura do painel; as duas colunas das ferramentas empilham pelo painel; tamanhos de relógio e fase usam `cqw`. Aviso de emergência alinhado ao cartão; abas das Configurações mais compactas.
- `conect-v12.css`: `word-spacing: .08em` nos títulos (h1–h5 e `role="heading"`); os componentes de ferramentas e simulador que usam a fonte de títulos receberam o mesmo ajuste; tracking dos títulos pequenos suavizado.
- `ferramentas-novas.css`: colunas pelo painel; prévia lateral fixa ao rolar (kit, ambiente, mapa, mensagem).
- `simulador.js`: inicial do avatar de "Prof. Fulano" (antes aparecia "P").
- Detector próprio (texto fora de cartão/botão, título órfão, alvo de toque pequeno, rolagem horizontal) em 534 combinações: 17 páginas × 3 telas (1440, 1280×720, 390) × 2 temas × Padrão/Calmo/Mínimo; ferramentas dentro das Configurações com texto normal/grande/muito grande; ferramentas e simulador com texto ampliado no tema claro. Resultado final: 0 problemas.

## 9. Nova logo "peça de quebra-cabeça" e Central de ferramentas redesenhada (22/11/2026)

**Por que as mudanças anteriores não apareciam:** a Central era uma pilha de cartões idênticos (quadradinho de ícone + título + texto + "Abrir →") numa grade uniforme sob um cabeçalho compacto. As rodadas anteriores só reagruparam e renomearam esses mesmos cartões, sem ilustração, sem hierarquia, sem filtro e sem peso visual diferente entre ferramentas. A logo anterior era um quadrado com um pino redondo, sem a silhueta de um quebra-cabeça.

**Logo** (`frontend/js/brand.js`, fonte única; SVGs gerados por `node scripts/gerar-marca.js`):
- Peça de quebra-cabeça de verdade, desenhada por um gerador (`jigsaw()`): cantos arredondados, pinos com pescoço, filete na base e cabeça circular, encaixes correspondentes. Peça azul na frente, com espessura e brilho discretos, e peça ciano atrás, girada, cujos pinos entram nos encaixes da azul. Ponto âmbar = individualidade.
- Três variantes por tamanho: completa (profundidade) em arquivos e tamanhos grandes; **plana** (duas peças com contorno separador) em menus e topos; **só a peça azul** no favicon e em 16–32 px. Uma cor (carimbo/impressão): só a peça da frente.
- Arquivos: `assets/brand/` (símbolo claro/escuro/uma cor, logo horizontal e empilhada claro/escuro, ícone do app, favicon, PNG 180/192/512). `marca.html` mostra tudo e as regras de uso.

**Central** (`ferramentas.html`, `css/central.css`, `js/ferramentas-arte.js`, `js/pages/ferramentas-central.js`; os arquivos antigos `ferramentas.css` e o script embutido deixaram de ser usados nesta página):
- Cabeçalho com título serifado, descrição e resumo numérico; faixa **"Está difícil agora?"** (Modo crise, Respirar, Mapa do momento).
- **Filtro por categoria** (Todas + 5, com contagem) e **busca** por título, descrição e palavras-chave, com aviso quando nada é encontrado.
- 5 categorias: Autoconhecimento e emoções · Comunicação e interação social · Organização e rotina · Regulação sensorial e bem-estar · Apoio e preparação para situações. Cada seção é um "bento" com cartão principal em destaque (grande ou largo) e cartões comuns.
- **15 ilustrações próprias** (uma por ferramenta, mesmo sistema de traço e paleta; `ToolArt`), ícone, descrição curta, informação de uso (tempo, onde os dados ficam) e estado de hover (borda na cor da ferramenta, seta preenchida, leve elevação; desligado em Calmo, Mínimo e movimento reduzido).
- Todos os links, ferramentas e dados foram preservados (15 links verificados).
- Responsivo por largura da área (container queries): 3 colunas → 2 → 1; filtros viram carrossel no celular; faixa de ajuda em botões largos.

**Verificação:** 15/15 links; filtro, busca e estado vazio; axe 0 violações (claro/escuro × desktop/celular; um contraste do botão "Modo crise" foi corrigido); detector de layout 54 combinações (3 telas × 2 temas × 3 modos × 3 tamanhos de texto) sem problemas.
Capturas: `_ARQUIVOS-DO-PROJETO/previas/PREVIA-CENTRAL-LOGO/` (fora do repositório, na pasta acima) (logo e Central em desktop, notebook, celular, claro, escuro, Calmo e Mínimo).

## 10. Biblioteca ampliada (332 materiais) e logo "Peça C" (22/11/2026)

**Biblioteca.** 173 → **332 materiais** (159 novos, ids 500+), 9 → 15 assuntos (novos: Diagnóstico e avaliação, Neurodiversidade e vozes autistas, Trabalho e carreira, Tecnologia e apoios, Mitos e evidências, Amizades e relações). Nada do que existia foi alterado (`catalog.js` com o mesmo hash; os 173 ids antigos continuam).
- Descoberta sem inventar nada: artigos pela API OpenAlex (acesso aberto, português), vídeos pela busca do YouTube conferidos por oEmbed, podcasts pela API do iTunes, guias e cartilhas de órgãos públicos e universidades conferidos pelo texto da 1ª página do PDF.
- Links: 172 candidatos conferidos; 154 aprovados de primeira, 5 recuperados por conferência do texto do PDF; **13 ficaram de fora** (sites que não responderam ou conteúdo que não confere). Livros: só 3 entraram, porque a Open Library estava fora do ar durante a verificação.
- Novos filtros: Para quem (11 públicos), Faixa etária, Etapa de ensino, acesso gratuito (além de assunto, formato, duração, origem e idioma). Metadados em `frontend/js/catalog-meta.js` (chave = link normalizado; os dos materiais antigos são sugestões automáticas por assunto/título). Cartões mostram instituição · idioma · gratuito.
- Gerador: `scripts/gerar-biblioteca-3.js` (dados em `scripts/biblioteca-3-dados.json`). Migração aditiva `backend/database/migracoes/004-biblioteca-ampliada-3.sql` + `-desfazer.sql`: testadas só no banco `conect_tea_e2e` (173 → 332 → reaplicada 332 → desfeita 173). **Não executada em produção.**

**Logo "Peça C".** Cinco propostas comparadas (balão-peça, C-peça, peça com C, par encaixado, rotação); escolhida uma peça de quebra-cabeça com o "C" de Conect recortado em espaço negativo, aberto à direita, ponto âmbar na abertura, gradiente azul → ciano. Em `frontend/js/brand.js` (variantes completa, plana, pequena/favicon, uma cor); ativos regenerados em `assets/brand/`; página `marca.html` atualizada.

### 10.1 Complemento (22/11/2026): Biblioteca 381 materiais
- +49 materiais (208 novos no total) em tecnologia, mitos, crianças/adolescentes, ensino superior, trabalho e livros abertos em português (UDESC, UFMS, UFS, Unifesp, EDUFBA, educapes). Links conferidos pelo texto da 1ª página (PDF) ou oEmbed. 6 candidatos ficaram de fora (3 sites que não responderam, 2 que não conferem, 1 erro 502).
- Metadados dos 173 antigos revisados com regras conservadoras: só classifica quando o título/resumo diz algo claro; sem informação, fica "todas" (sem classificação específica). Corrigidos, por exemplo, documentos profissionais que apareciam como "para autistas" e guias de universidade sem etapa.
- Modo API real testado no banco `conect_tea_e2e` (migração aplicada): 381/381 materiais com metadados; filtros e favoritos funcionam. Os "22 sem correspondência" eram artefato do export pelo cliente MySQL (acentos e `\r`), não do site.
- Migração 3 (381): aplicada, reaplicada (idempotente) e desfeita (173) no banco de teste. Não executada em produção.

### 10.2 Revisão final: Conect IA com Gemini real (23/11/2026)
- Bateria `ia-real` (API :3333 → Gemini real → banco `conect_tea_e2e`): 30/30. Cobre conversa nova, continuidade (lembrou "9 anos"), gravação no MySQL, histórico, 2 contas isoladas (404 ao acessar conversa alheia), limites de segurança (não diagnostica, não prescreve, risco imediato → 188/192), validações, limite por minuto (429 com Retry-After, por usuário) e falhas de API (chave rejeitada, IA não configurada, modelo inexistente: erro claro e nada gravado).
- Correção: chave inválida (HTTP 400 do Google) agora vira "problema de configuração", e não "reformule a mensagem".
- Removida de `frontend/js/api.js` a função `demoChatReply` (respostas prontas), que ficava como reserva no modo demonstração.
- A IA só existe no Chat (`/chat/conversations/:id/messages` e `/ai/chat`); Painel, Biblioteca e Artigo apenas abrem o Chat com a pergunta pronta. As ferramentas e o simulador funcionam sem IA (localmente).

## 11. Melhorias finais (23/11/2026)
- **Meu plano:** a porcentagem agora é "plano configurado" (temas escolhidos ÷ 6) e muda na hora ao marcar/desmarcar. Com a API real as escolhas ficam na conta (`user_plan_goals`, `GET/PUT /api/users/plan`); no modo demonstração, no navegador.
- **Biblioteca 173 × 381:** a interface do ambiente real mostrava o que o BANCO tinha (173): a migração 3 tinha sido desfeita no banco de teste depois dos testes. Não era erro de contagem. Agora o banco de teste está com a migração aplicada (393) e administradores recebem um aviso quando o servidor tem menos materiais que o catálogo do site. Comunicação + Vídeos + até 5 min dá 1 resultado porque só existe 1 material assim. A lista vazia mostra quantos resultados voltariam ao tirar cada filtro. A pesquisa reconhece palavras relacionadas (barulho→som/sensorial, faculdade→ensino superior), plural e público/etapa.
- **Respiração guiada:** o círculo agora é animado quadro a quadro, em sincronia com texto, contagem, anel e barra (inspirar cresce, segurar fica, expirar diminui); pausa congela, continuar retoma, parar zera. Com movimento reduzido a variação é pequena e lenta.
- **Modo crise:** pessoa de confiança + aviso por e-mail pelo servidor (`/api/crisis/*`, Resend). Exige autorização marcada, confirmação antes de enviar, 1 aviso a cada 10 min, 5 por dia, 3 por dia por destinatário; só acusa sucesso quando o provedor aceita. **Precisa configurar:** `RESEND_API_KEY`, `MAIL_FROM` (ou `CRISIS_MAIL_FROM`) com domínio verificado no Resend e a migração `005-plano-aviso-confianca.sql`.
- **Alto contraste:** `css/alto-contraste.css`, em todas as páginas, claro e escuro (contraste do texto ≥ 19:1); preferência guardada na conta.
- **Configurações:** aba "Ferramentas" removida (as ferramentas ficam no menu lateral).
- **Notificações:** uma sugestão por dia (7 tipos, 56 textos + materiais reais da Biblioteca + ferramentas ainda não abertas), sem repetir tipo nem título em dias seguidos; liga/desliga em Preferências ("Sugestões do dia"); lida e histórico guardados na conta.
- **Logo "Peça Fio":** peça clássica em duas faces com um fio de luz da entrada ao pino e ponto âmbar; regenerados SVGs, PNGs e favicon; `marca.html` atualizada.
- **Biblioteca:** 393 materiais (+12 verificados em tecnologia e mitos).

## 12. Primeiros passos, acessibilidade, Minha evolução, Opinião e Central de ajuda (23/11/2026)
Visual, logo e funcionalidades anteriores preservados. Páginas novas: `primeiros-passos.html`, `evolucao.html`, `opiniao.html`, `ajuda.html` (nenhuma duplica página existente; a edição dos primeiros passos reutiliza a mesma página com `?editar=1`).
- **Primeiros passos:** boas-vindas curta + 2 perguntas opcionais (como usa; interesses). Dá para pular em qualquer etapa; não grava respostas ao pular; não presume diagnóstico. Salvo na conta (`user_profile`) e editável em Configurações > Preferências. Só contas criadas depois da migração são levadas aos Primeiros passos. Alimenta: faixa "Sugestões para você" na Biblioteca, selos e "Marcar esses temas" no Meu plano e as sugestões do dia.
- **Acessibilidade:** além de tamanho do texto, movimento e alto contraste (já existentes), agora há espaço entre linhas, espaço entre letras e leitura simplificada (`js/access.js`, `css/acessibilidade.css`), aplicados na hora em todas as páginas, salvos na conta (`user_access_prefs`) e compatíveis com tema claro/escuro. O pedido de menos movimento do sistema operacional passa a ser respeitado (`js/reduce-motion.js`).
- **Minha evolução:** só registros reais (ferramentas abertas, materiais abertos, favoritos, etapas do plano, conquistas). Sem pontos, sem sequências e sem comparação; a pessoa pode ocultar conquistas automáticas e escrever/apagar as suas (`user_activity`, `user_milestones`).
- **Opinião:** avaliar ferramenta/Biblioteca/experiência, informar problema, sugerir; nota e comentário opcionais; confirmação só depois de gravar; limites (5 em 10 min, 20 por dia). Privada: cada conta vê só as suas. Visão administrativa em Administração > Opiniões recebidas (rota `GET /api/admin/feedback`, só administrador; status nova/lida/resolvida).
- **Central de ajuda:** 32 respostas curtas em 8 categorias, busca por palavras-chave, links diretos para cada recurso e botão de ajuda no topo que abre a categoria da página atual.
- **Banco:** `006-perfil-evolucao-opiniao.sql` (+ `-desfazer.sql`): 5 tabelas novas (`user_profile`, `user_access_prefs`, `user_activity`, `user_milestones`, `feedback`); só cria tabelas; aplicada e testada só no banco `conect_tea_e2e`. **Não executada em produção.**
- **API:** `/api/me/{profile,access,activity,evolution,milestones,feedback}`.

## 13. Organização do repositório para o GitHub (23/11/2026)
- **Migrações** reunidas em `backend/database/migracoes/` com numeração (001 a 006) e arquivos `-desfazer`; `backend/database/README.md` explica a ordem. O instalador `banco-completo.sql` agora cria as 19 tabelas e já traz os 393 materiais.
- **Documentos** movidos para `docs/`: `13-deploy-vercel.md` (era `DEPLOY-VERCEL.md`) e `14-conect-ia-gemini.md` (era `backend/README-GEMINI.md`, reescrito). Índice em `docs/README.md`. Os documentos 04 e 05 foram regenerados do banco e das rotas reais.
- **Geradores** (`gerar-docs-tecnicos.js`, `gerar-kanban.js`) movidos para `scripts/`.
- **README.md** reescrito; `.env.example` completo e sem valores reais; `.gitignore` e `.vercelignore` revisados; senha de teste removida dos scripts.
- **Testes:** `care.test.js` e `me.test.js` adicionados (80 testes no total); expectativas antigas (9 temas) atualizadas para 15.
- **Capturas atuais** em `docs/screenshots/atual/`.
- **Removidos:** `docs/historico/README-ULTIMA-VERSAO.md` (cópia idêntica de `COMECE-AQUI.md`) e `frontend/assets/sounds/LEIA-ME.txt` (instruções de um recurso que não existe mais).
