# 26 · Evidências e entregáveis finais

Parte da auditoria do TCC ([23](23-auditoria-tcc.md)), feita em 06/12/2026. Lista **o que existe de fato**, onde está e o que falta. Nenhuma captura, resultado ou documento acadêmico foi criado sem base real.

## 1. Evidências que já existem

| Evidência | Onde | Data | Observação |
|---|---|---|---|
| Saída dos testes de API (217/217) | `docs/evidencias/2026-12-06-testes-api.txt` | 06/12/2026 | Banco local de teste, Gemini simulado. A falha intermitente está registrada no cabeçalho. |
| Verificação de páginas (138/138) | `docs/evidencias/2026-12-06-verificar-paginas.txt` | 06/12/2026 | 35 páginas × computador, tablet e celular. |
| Fluxos pela tela (126/126) | `docs/evidencias/2026-12-06-fluxos-navegador.txt` | 06/12/2026 | Inclui teclado, diálogos, Mundo TEA, Minha Rotina e modo demonstração. |
| Saída dos testes da versão 1 (41 testes) | `docs/evidencias/testes-api.txt` | Novembro de 2026 | Histórico. |
| Script de responsividade (versão 1) | `docs/evidencias/verificar-responsividade.py` | Novembro de 2026 | Histórico. |
| Teste real da IA (4 perguntas) e ponta a ponta com banco real local (54 verificações) | Descritos em `docs/11` §1 e §2 | 22/11/2026 | Só a descrição; a saída bruta não foi guardada. |
| Capturas de tela | `docs/screenshots/` (15/11) e `docs/screenshots/atual/` (23/11) | Novembro de 2026 | **Anteriores** à identidade "Acolhida" e aos módulos novos. |
| Kanban (72 cartões, com evidência por cartão) | `docs/06-kanban.md`, `docs/kanban/kanban.csv` | Novembro de 2026 | Não inclui as Fases 2 a 5 de dezembro. |
| Histórico de desenvolvimento | `git log` (36 commits desde 19/10/2026) e `docs/08`, `docs/12`, `docs/16` a `docs/22` | Out. a dez. de 2026 | — |
| Integração contínua | `.github/workflows/testes.yml` | — | O resultado no GitHub **não foi conferido** (repositório privado e sem `gh` nesta máquina). Confira em *Actions* e salve uma captura. |
| Diagrama entidade-relacionamento | `docs/04` §4.1 (Mermaid) | Atualizado em 06/12 | 27 tabelas. |
| Diagrama de arquitetura | `docs/03` §3.1 (Mermaid) | Atualizado em 06/12 | — |
| Registro da pesquisa | `REGISTRO DA PESQUISA — CONECT TEA.pdf` (Downloads, fora do repositório) | Dezembro de 2026 | 1 página; "139 respondentes". Conferir com a planilha (23 A1). |

## 2. Evidências que faltam

| Falta | Para quê | Como obter | Quem |
|---|---|---|---|
| Planilha (ou exportação) das respostas do questionário | Comprovar n e percentuais | Google Forms → Respostas → baixar CSV. **Não versionar no GitHub se tiver e-mails ou dados pessoais**: guardar só os totais por pergunta. | Autor |
| Respostas do formulário de avaliação (se houver) | Comprovar ou retirar a afirmação do dossiê (23 A3) | Google Forms | Autor |
| Capturas da versão que será apresentada | Artigo, slides, plano B | `npm run verificar:paginas` gera capturas automáticas de todas as páginas (pasta temporária indicada ao final). Para o TCC, prefira capturas do **site publicado**, logado com a conta da banca e **sem dados pessoais** na tela. | Autor + Claude |
| Teste real da IA no site publicado | Resultado atual (o último é de 22/11) | Fazer 3 ou 4 perguntas no site e salvar as capturas | Autor |
| Captura do GitHub Actions aprovado | Integração contínua | GitHub → *Actions* | Autor |
| Vídeo curto da demonstração | Plano B da banca | Gravar a tela (2 a 3 min) | Autor |
| `/api/health` da produção respondendo `ok` | Mostrar o sistema no ar | Abrir no navegador e capturar | Autor |

## 2b. Capturas de tela a produzir (versão completa)

Fazer **no site publicado** (depois da publicação), logado com a **conta da banca**, sem e-mails reais, senhas ou dados de outras pessoas na tela. Tema claro, janela de 1440 × 900 (computador) e 390 × 844 (celular). Nome: `AAAA-MM-DD-modulo-tela.png`.

| # | Tela | Para onde vai | Observação |
|---|---|---|---|
| 1 | Página inicial pública | Artigo (Figura 2, esquerda) | Não mudou na versão nova; a atual pode ser reaproveitada se estiver nítida |
| 2 | Biblioteca com capas e filtros abertos | Artigo (Figura 2, direita), slides | Mostrar o filtro de formato |
| 3 | Página de um material com a fonte original | Evidências | — |
| 4 | Conect IA: lista de sugestões | Artigo (Figura 3, esquerda) | — |
| 5 | Conect IA: resposta com "Citados nesta resposta" e 👍/👎 | Artigo (Figura 3, direita), slides | Usar a pergunta do artigo: "Como criar uma rotina visual em casa?" |
| 6 | Quadro com as cores da identidade "Acolhida" | Artigo (Figura 1, nova) | Não é captura: use o quadro `Figura1_cores_identidade.svg` da pasta de revisão (cores tiradas de `frontend/css/identidade.css`) ou monte um no Canva. A página `marca.html` mostra as cores do **logotipo**, não as da interface. |
| 7 | Início logado com o menu em grupos | Artigo (nova figura), slides | Mostra todos os módulos |
| 8 | Comunicador visual com uma frase montada | Artigo (nova figura), slides | Comunicação alternativa |
| 9 | Minha Rotina com o "Agora" e a barra de progresso | Artigo (nova figura), slides | — |
| 10 | Mundo TEA: explicação depois de uma escolha | Artigo (nova figura), slides | — |
| 11 | Central de Conhecimento: um tema aberto | Artigo (nova figura) | — |
| 12 | Situações do cotidiano: uma situação aberta | Evidências | — |
| 13 | Famílias e Educadores | Evidências | — |
| 14 | Central de Ferramentas | Evidências | — |
| 15 | Simulador de situações sociais | Evidências | — |
| 16 | Menu do perfil › Conforto sensorial (modo Calmo ativo) e Configurações › Preferências | Evidências, slides | — |
| 17 | Alto contraste ativo | Evidências | — |
| 18 | Minha evolução / Favoritos | Evidências | — |
| 19 | Exportar dados / excluir conta (só a tela, sem executar) | Evidências | Privacidade |
| 20 | Administração (lista de usuários com dados fictícios) | Evidências | Só se não aparecerem dados de pessoas reais |
| 21 | 3 telas no celular: Início, Minha Rotina, Comunicador | Slides, evidências | Responsividade |
| 22 | `/api/health` da produção respondendo `ok` | Evidências | Prova de que está no ar |
| 23 | GitHub Actions com os testes aprovados | Evidências, slides | Integração contínua |

As capturas automáticas de `npm run verificar:paginas` (ambiente local) servem para conferência, mas **não** devem substituir as capturas do site publicado no artigo, porque a legenda das figuras diz "aplicação publicada".

## 3. Estrutura sugerida para as evidências

Sugestão, **ainda não criada** (para não gerar pastas vazias):

```
docs/evidencias/
├── LEIA-ME.md                 o que é cada arquivo, data e ambiente
├── testes/                    saídas de npm test, verificar:paginas e testar:fluxos (as de 06/12 podem ir para cá)
├── pesquisa/                  só totais por pergunta, sem dados pessoais
├── ia/                        capturas das perguntas feitas ao Gemini real
├── publicacao/                /api/health da produção, GitHub Actions
└── telas/
    ├── biblioteca/
    ├── conect-ia/
    ├── ferramentas/           respiração, simulador, modo crise
    ├── conforto-acessibilidade/
    ├── conta-privacidade/     exportar, excluir conta
    ├── administracao/
    ├── mundo-tea/             (opção B)
    ├── minha-rotina/          (opção B)
    └── comunicador/           (opção B)
```

Regra para toda captura: nome `AAAA-MM-DD-tela.png`; sem e-mails reais, senhas, tokens ou dados de outras pessoas; indicar se é produção, local ou demonstração.

## 4. Organização dos arquivos

### No repositório

| Situação | Avaliação | Sugestão |
|---|---|---|
| `docs/00` a `docs/26` numerados, índice em `docs/README.md` | Boa | Manter. |
| `docs/historico/` (8 READMEs antigos e `css-antigo/`) | Registro, já indicado no índice | Manter. Um deles tem uma conta antiga com senha (23 A6): decidir depois de confirmar se a conta existe. |
| `docs/screenshots/` (versão 1) e `docs/screenshots/atual/` | "atual" não é mais atual | Depois das novas capturas, renomear `atual/` para `2026-11-23/` e atualizar os links do README (alteração pequena; não feita agora). |
| `docs/evidencias/` | Mistura versão 1 e 06/12 | Aplicar a estrutura da §3 quando houver novas evidências. |
| Arquivos temporários ou órfãos | Nenhum encontrado no repositório (`git status` mostra só as alterações desta auditoria e da trava de Preview) | — |
| Referências quebradas | Os links internos dos documentos novos e atualizados foram conferidos | — |

### Fora do repositório (pasta Downloads): sugestão, nada foi movido

| Arquivos | Situação | Sugestão |
|---|---|---|
| `Artigo_Final_Conect_TEA.docx` | Fonte editável do artigo | Guardar como **fonte oficial**. |
| `Artigo_Final_Conect_TEA.pdf` e `(1)` a `(4)` | Exportações sucessivas | Manter só a mais recente (`(4)`, 03/12 20:20) depois de conferir. As demais podem ir para uma pasta `antigos/`. |
| `RELATÓRIO FINAL - Conect Tea.pdf` | Mesmo texto do `Artigo (4)` | É o mesmo documento. Decidir qual nome será entregue. |
| `Dossie_Conect_TEA.docx` / `.pdf` / `Dossie Conect TEA.pdf` | Contém credenciais (23 C1) | Corrigir a fonte `.docx`, exportar de novo e apagar os PDFs antigos que têm a senha. |
| `Cópia de ... Dossiê ... MVP.pdf` (2 cópias idênticas) | Modelo | Manter uma. |
| `Roteiro_de_Fala_Conect_TEA.docx` e `..._FINAL.docx` | Duas versões | Manter a FINAL. |
| `TCC ATUALIZADO.pdf` | Slides (exportados do Canva) | Atualizar no Canva (Vercel, objetivos, ano). |
| `conect-tea-meus-dados-*.json` | **Exportações de dados pessoais** | Não entregar nem enviar a ninguém. Apagar se não forem necessárias (decisão do autor). |

Estrutura sugerida para a entrega acadêmica (fora do Git):

```
TCC-Conect-TEA/
├── 1-texto/          artigo .docx (fonte) e .pdf final
├── 2-apresentacao/   slides .pdf, roteiro FINAL, vídeo de demonstração
├── 3-pesquisa/       registro da pesquisa e totais por pergunta
├── 4-dossie/         dossiê corrigido (sem credenciais)
├── 5-evidencias/     capturas e saídas de teste (cópia de docs/evidencias)
└── LINKS.txt         site, repositório, Trello, Forms, Canva (os mesmos do apêndice do artigo)
```

## 5. Entregáveis finais

| Entregável | Existe? | Onde | Situação |
|---|---|---|---|
| Texto do TCC (artigo / relatório final) | Sim | Downloads (`.docx` + PDFs) | **Precisa de correções**: 23 C3, A1, A2, A4, A7, M3 |
| Documentação técnica | Sim | `docs/` + `README.md` | Atualizada em 06/12 (banco, API, números) |
| Slides | Sim | `TCC ATUALIZADO.pdf` (Canva) | **Precisa de correções**: A2, A7, M2 |
| Roteiro de apresentação | Sim | `Roteiro_de_Fala_Conect_TEA_FINAL.docx` + `docs/25` | Ajustar depois da decisão C2 e das correções do artigo |
| Registro de evidências | Parcial | `docs/evidencias/` | Faltam os itens da §2 |
| Manual de instalação | Sim | `README.md` (completo) e `docs/09` | — |
| Manual do usuário | **Parcial** | Central de ajuda dentro do site (`ajuda.html`) e `docs/09` (só instalação) | Não há manual do usuário em documento separado. Se a escola exigir, pode ser escrito a partir da Central de ajuda e das capturas novas. |
| Links do projeto | Sim | Apêndice do artigo e dossiê | Conferir se continuam abertos para a banca (23 §5, item 11) |
| Instruções de demonstração | Sim | `docs/25` §2 | Novo |
| Resultados dos testes | Sim | `docs/evidencias/2026-12-06-*.txt`, `docs/07` | — |
| Dossiê do MVP | Sim | Downloads | **Precisa de correções**: C1, A3, A5 |
| Registro da pesquisa | Sim | Downloads (1 página) | Conferir o n (A1) |
