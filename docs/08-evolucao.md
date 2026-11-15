# 8. Evolução do projeto

Linha do tempo reconstruída a partir dos **registros que acompanharam cada versão** (`docs/historico/`) e do histórico Git. As datas reais de cada etapa devem ser conferidas no repositório/quadro online do grupo.

| Versão | O que entrou | Registro |
|---|---|---|
| **Base completa** | Frontend em HTML/CSS/JS + backend Node/Express + banco MySQL (usuários, recursos, favoritos, histórico, chat, ferramentas, admin) | `historico/README-versao-completa-original.md` |
| **Modo demonstração** | Execução sem backend (dados no navegador) para testar e apresentar | `historico/README-DEMO.md` |
| **IA com Gemini** | Chat com Google Gemini; ajuste de modelo após erro de disponibilidade (2.5 → 3.5 flash-lite) | `historico/README-IA.md`, `README-GEMINI-CORRIGIDO.md` |
| **Limpeza final** | Início simplificado; atividade centralizada no Perfil; página "Sobre" como apresentação do projeto | `historico/README-LIMPEZA-FINAL.md` |
| **Melhorias finais** | Chat: status da IA, contador, copiar, regenerar, limpar, sugestões | `historico/README-MELHORIAS-FINAIS.md` |
| **V8/V9 "modelo antigo final"** | Consolidação para entrega | arquivo `CONECT-TEA-V9-MODELO-ANTIGO-FINAL` |
| **V10 (esta entrega)** | Ver abaixo | `historico/README-V10-notas.md` e `git log` |

## 8.1 O que mudou na V10
**Produto**
- Catálogo reorganizado em **9 temas** e ampliado de 78 para **107 materiais** (20 vídeos, 13 livros, 15 podcasts, 13 cartilhas, 6 PDFs, 40 artigos), com links de fontes oficiais.
- Livros, PDFs, cartilhas e podcasts abrem **direto na fonte**; vídeos têm player embutido.
- Novo visual: Início com banner e temas, Biblioteca com filtros combináveis e contadores, página do material, chat redesenhado, logo em quebra-cabeça com 4 peças encaixadas.
- Chat com **materiais relacionados** a cada resposta.
- Correções de responsividade (sem rolagem horizontal em 360–1920 px) e de contraste da marca no tema claro.
- Removidos botões "login social" que apenas exibiam um aviso.

**Engenharia**
- **Modo real do frontend reimplementado**: o `api.js` agora conversa com a API/MySQL (antes só existia o modo demonstração).
- Backend: `app.js` separado de `server.js`; IA do backend migrada de OpenAI para **Gemini** e exposta em `/api/ai`.
- **Banco**: SQL completo (local e nuvem) gerado a partir do catálogo, contas de teste com bcrypt; `schema.sql` limpo de dados antigos.
- **41 testes automatizados** + workflow de CI.
- **Deploy** em Vercel (`vercel.json`, função serverless) e guia para MySQL em nuvem.
- **Documentação** completa, Kanban detalhado (72 cartões) e diagramas gerados do código/banco reais.
- Cache offline deixou de guardar respostas da API.

## 8.2 Histórico Git
O repositório entregue contém commits organizados por área (`git log --oneline`). **Importante:** o histórico fiel do desenvolvimento do grupo é o do repositório online; este arquivo foi preparado para ser enviado a ele (ver `docs/09-manual.md`, seção "Repositório").
