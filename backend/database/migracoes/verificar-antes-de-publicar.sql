-- =====================================================================
-- SÓ LEITURA — conferência do banco de PRODUÇÃO antes de publicar esta versão (Conect TEA, redesign + capas).
-- Não altera nada: só SELECT. Não mostra dados pessoais (só contagens e os e-mails PÚBLICOS das contas de teste).
-- Uso:  mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/verificar-antes-de-publicar.sql
-- Tudo deve sair como indicado em "esperado". Se algo der diferente, NÃO publique (veja docs/21-publicacao.md e o checklist de lançamento).
-- =====================================================================

-- 1) Migrações que esta versão exige (esperado: SIM em todas)
SELECT 'migração' AS item, 'esperado' AS esperado, 'situação' AS situacao
UNION ALL SELECT '012 Mundo TEA (tabela mundo_tea_progress)', 'SIM',
  IF(EXISTS(SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mundo_tea_progress'), 'SIM', 'NAO')
UNION ALL SELECT '013 Minha Rotina (tabela routines)', 'SIM',
  IF(EXISTS(SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'routines'), 'SIM', 'NAO')
UNION ALL SELECT '014 conteúdos (tabela user_content)', 'SIM',
  IF(EXISTS(SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_content'), 'SIM', 'NAO')
UNION ALL SELECT '015 capas (materiais com assets/capas/)', 'SIM (217)',
  CONCAT(IF((SELECT COUNT(*) FROM resources WHERE cover_url LIKE 'assets/capas/%') > 0, 'SIM', 'NAO'), ' (',
         (SELECT COUNT(*) FROM resources WHERE cover_url LIKE 'assets/capas/%'), ')');

-- 2) Contas de TESTE com senha pública (aparecem em demo.html e na documentação). Esperado: nenhuma linha.
--    Se aparecer alguma, troque a senha ou remova a conta ANTES de publicar (quem souber a senha entra no site).
SELECT email AS conta_de_teste_no_banco, role AS papel
FROM users WHERE email IN ('admin@conecttea.local', 'demo@conecttea.local', 'profissional@conecttea.local');

-- 3) Visão geral (só contagens). Esperado: ao menos 1 administrador.
SELECT (SELECT COUNT(*) FROM users) AS usuarios,
       (SELECT COUNT(*) FROM users WHERE role = 'admin') AS administradores,
       (SELECT COUNT(*) FROM resources) AS materiais,
       (SELECT COUNT(*) FROM resources WHERE published = 1) AS materiais_publicados,
       (SELECT COUNT(*) FROM categories) AS temas;

-- 4) Marca de banco de TESTES (trava de ambiente). Esperado em PRODUÇÃO: 'sem marca'.
--    Se aparecer 'teste', este é o banco de testes do Preview — não aponte a produção para ele.
SELECT IF(EXISTS(SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conect_ambiente'),
          'tem a tabela conect_ambiente: confira a marca com  SELECT * FROM conect_ambiente;', 'sem marca') AS marca_de_ambiente;
