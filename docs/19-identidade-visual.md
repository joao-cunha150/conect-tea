# 19 · Fase 3 — Identidade visual "Acolhida"

Esta fase reformula a **aparência e a organização** do Conect TEA. Nenhuma regra de negócio mudou: todas as funções, rotas, dados e integrações (API, Conect IA, Biblioteca, Mundo TEA, Minha Rotina, Comunicador) foram mantidos. O que mudou é como tudo é apresentado.

## Princípios

- **Calma antes de impacto:** fundo claro e quente (`#F6F5F1`), texto azul-escuro (`#14213A`), sombras suaves e bastante espaço entre os blocos. O tema escuro continua disponível.
- **Cada módulo tem uma cor**, usada no cabeçalho, no destaque do título, nos ícones e nos atalhos. A cor sempre vem acompanhada de texto ou ícone, nunca é a única pista.

| Módulo | Cor | Páginas |
| --- | --- | --- |
| Saber | azul `#2457D6` | Biblioteca, Central de Conhecimento, Artigo, Explorar |
| Cotidiano | verde-azulado `#0E8A7B` | Situações, Famílias e Educadores |
| Comunicar | coral `#D9603F` | Comunicador, Conect IA |
| Brincar | violeta `#6E55E6` | Mundo TEA, Simulador |
| Rotina | âmbar `#D08A12` | Minha Rotina, Meu plano, Evolução, Ferramentas |

> Valores atualizados em 06/12/2026 conforme `frontend/css/identidade.css` (as versões iniciais `#13A08F`, `#E5704F`, `#7B61F2` e `#EDA83A` foram escurecidas). Cada cor também tem uma variação `-text`, mais escura, usada em textos.

- **Tipografia:** Inter Tight nos títulos, Inter no texto. Uma palavra do título aparece em serifa itálica na cor do módulo. Os rótulos deixaram de usar fonte monoespaçada.
- **Ilustrações próprias** (`frontend/assets/ilustracoes/*.svg`, cerca de 1 KB cada, só formas geométricas e sem pessoas). Elas são decorativas (`aria-hidden`) e somem nos modos Mínimo, Alto contraste e Leitura simples.

## Arquitetura

- `frontend/css/identidade.css` é carregado em **todas as 35 páginas**, depois das folhas antigas. Ele define os tokens (cores, raios, sombras, larguras) e a aparência comum: menu, barra superior, cabeçalho das páginas, cartões, botões, campos, chips, estados de carregamento e vazio, avisos, modais e navegação do celular.
- Especificidade: `html:root[data-theme='light']` vence os temas antigos e **perde para o alto contraste** (`alto-contraste.css`, carregado por último).
- `topnav.js` marca a página com `body[data-modulo]`. É daí que vêm a cor e a ilustração do cabeçalho.
- As folhas de cada página (`painel.css`, `biblioteca.css`, `chat.css`, `conteudos.css`, `acesso.css`) receberam um bloco "Fase 3" no final.

## O que foi reorganizado

| Área | Antes | Depois |
| --- | --- | --- |
| Menu lateral | Lista longa e única | Grupos recolhíveis (**Aprender**, **Dia a dia**, **Meu espaço**, **Conta**). O grupo da página atual sempre abre e o estado fica salvo no navegador. No modo trilho (telas menores que 1360 px), mostra só os ícones com dicas. No celular, a folha "Mais" segue os mesmos grupos. |
| Início (painel) | Saudação e números soltos | Cabeçalho em faixa com ilustração, atalhos **"Seu Conect TEA"** para os 6 módulos e um estado "dia livre" com sugestões quando não há nada pendente |
| Biblioteca | Peça 3D decorativa em cada cartão | **Capas editoriais**: miniatura real nos vídeos do YouTube; nos demais materiais, uma capa gerada com a cor do tema, a textura do formato, o ícone, o nome do tema e a fonte. Todos os cartões seguem o mesmo sistema. |
| Conect IA | Respostas soltas no fundo | Conversa em cartão único: respostas da IA em balão próprio, mensagem do usuário em azul, campo de envio em destaque, sugestões em cartões. O aviso educativo aparece uma vez só. |
| Comunicador | Cartões pequenos | Faixa da mensagem em destaque (como uma prancha), categorias com a cor no topo e cartões maiores, fáceis de tocar |
| Conhecimento e Situações | Texto corrido | Leitura editorial: cabeçalho em faixa, índice fixo em pílulas, texto maior (17 px / 1.75), caixas para exemplos e orientações |
| Entrar e cadastro | Título escuro sobre painel escuro (ilegível no tema claro) | Título claro sobre o painel |

O tema claro passou a ser o padrão para quem ainda não escolheu um. Quem escolheu o tema escuro continua com ele.

## Acessibilidade preservada

- Modos **Calmo**, **Mínimo**, **Alto contraste**, **Reduzir movimento**, **Leitura simples** e o tamanho de fonte continuam funcionando. Os efeitos novos (elevação ao passar o mouse, texturas e ilustrações) são desligados nesses modos.
- Foco visível, alvos de toque de pelo menos 40–44 px, `aria-*` mantidos e nenhuma informação transmitida só por cor.

## Segunda passada (revisão página por página)

Revisei cada página nas capturas de computador, tablet e celular, nos temas claro e escuro e nos modos Calmo, Mínimo e Alto contraste.

| Página | O que foi corrigido |
| --- | --- |
| **Todas** | A variável de fonte `--sans` era usada em 81 regras de 13 folhas, mas **nunca tinha sido definida**. Por isso, essas regras de fonte eram ignoradas: rótulos saíam grandes demais (as categorias da Ajuda, por exemplo) e os chips não tinham o tamanho planejado. Agora `--sans` vale a fonte do texto (Inter). |
| Menu lateral | Em telas de até 900 px de altura, os links ficam mais compactos e todos os grupos abertos cabem sem cortar o último item |
| **Ajuda** | A página **nunca desenhava o menu**, nem com sessão. Agora, com login, mostra o menu completo; sem login (a Ajuda é pública), mostra um cabeçalho com o logotipo, "Página inicial" e "Entrar". As categorias das perguntas voltaram ao tamanho de rótulo e, no celular, ficam numa linha própria. |
| **Meu plano** | A página se identificava como `plano` e o menu comparava com `meu-plano`: o item **nunca ficava destacado** e a cor do módulo não era aplicada. Isso foi normalizado no `topnav.js`. |
| Ferramentas | Cabeçalho no mesmo sistema das outras páginas: faixa do módulo Rotina, rótulo com ponto e números em cartões |
| Histórico, Favoritos e Artigo | A marca de cor do tema nos cartões de material era um tracinho cortado pela curva da borda e virou uma faixa inteira no topo. O botão "Ler mais"/"Assistir" ganhou altura mínima. |
| Configurações (4 páginas) | O título, que era só "*Configurações*" todo em itálico, passou a "Suas *configurações*" |
| Minhas publicações | A lista vazia mostrava uma tabela só com o cabeçalho e agora mostra um estado vazio com ilustração |
| Privacidade e Termos | Sem ilustração no cabeçalho, porque a coluna de leitura é estreita e a arte apertava o texto |
| Modo demonstração | Rótulo no padrão do sistema e sem emojis nos títulos |
| Início (modo Mínimo) | Sem a ilustração do "dia livre", o texto agora ocupa a largura toda (antes ficava numa coluna estreita) |

Revisadas sem necessidade de mudança: Explorar, Evolução, Simulador, Mundo TEA (início, desafios, histórias, conquistas e personagens), Minha Rotina (lista e nova rotina), Opinião, Administração, Primeiros passos, Marca, Entrar, Cadastro, Recuperar e Redefinir senha, e a página inicial pública.

## Verificação

- `node backend/scripts/verificar-paginas.js` abre todas as páginas em computador (1366 px), tablet (768 px) e celular (390 px). Ele confere erros de console e de rede e transbordo horizontal, e salva as capturas. Agora também confere a **Ajuda sem login**. Resultado final: **138 verificações, 0 problemas**.
- Opções do verificador:
  - `--tema=escuro`: tema escuro.
  - `--contraste`: alto contraste. Nas páginas com login, vale a preferência salva na conta.
  - `--conforto=calmo|minimo`: modos de conforto.
- Conferido também: tema escuro (10 páginas), Calmo e Mínimo (8 páginas cada) e alto contraste (páginas públicas). Nenhum problema.
- Testes do backend: **208 testes, 207 aprovados, 1 ignorado e 0 falhas**, em dois lotes, porque o limite de 30 logins a cada 15 minutos impede rodar tudo de uma vez localmente.
  - `npm test` agora inclui `mundo.test.js`, `rotina.test.js` e `conteudos.test.js`, que existiam mas não estavam na lista.
  - `conteudos.test.js` usa uma **conta temporária**, criada e excluída pelo próprio teste, no lugar da conta demo. Assim, ele não altera favoritos, histórico ou cartões de uma conta existente.
- O service worker está em `conect-tea-shell-v48` e inclui `identidade.css` e as ilustrações.
