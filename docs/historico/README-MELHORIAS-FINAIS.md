# Conect TEA — melhorias finais

Esta versão mantém a arquitetura original do projeto e adiciona uma camada de polimento para a demonstração do TCC.

## Chat IA
- Indicador de conexão da Conect IA.
- Contador de caracteres e limite de 4000.
- Copiar resposta.
- Regenerar resposta usando a IA configurada.
- Botão para limpar a conversa.
- Sugestões de perguntas.
- Formatação básica de respostas da IA.
- Layout mais próximo de um assistente moderno e responsivo.

## Biblioteca
- Filtros por público: pessoa autista, família/cuidador, escola e profissional.
- Filtro por duração.
- Ordenação por recentes, acessos, duração e A–Z.
- Contador de resultados.
- Atalho para abrir uma nova conversa com a Conect IA.

## Ferramentas e acessibilidade
As ferramentas existentes foram preservadas: foco, cronômetro, checklist, agenda, sons, respiração e modo crise.
O modo crise continua com redução de estímulos, contato de apoio e acesso rápido à respiração.

## Segurança
- `backend/.env` e arquivos de ambiente locais estão protegidos pelo `.gitignore`.
- A chave Gemini permanece somente no backend.
- Nunca publique ou envie sua chave Gemini ao GitHub ou ao chat.

## Execução
No backend:

```powershell
npm install
npm run ai
```

O frontend continua funcionando pelo Live Server.
