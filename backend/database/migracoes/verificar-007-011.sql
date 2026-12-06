-- =====================================================================
-- Verificador das migrações 007 a 011 — SOMENTE LEITURA (só SELECT; não altera nada).
-- Rode ANTES (para saber o que falta) e DEPOIS de aplicar as migrações (para confirmar).
--   mysql -h HOST -P PORTA -u USUARIO -p NOME_DO_BANCO < backend/database/migracoes/verificar-007-011.sql
-- Cada linha mostra a migração, se ela já está aplicada (SIM/NAO) e o que foi conferido.
-- =====================================================================
SET NAMES utf8mb4;

SELECT '007' AS migracao,
       IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'session_version') = 1
          AND (SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'rate_limits') = 1, 'SIM', 'NAO') AS aplicada,
       'users.session_version e tabela rate_limits' AS conferido
UNION ALL
SELECT '008',
       IF((SELECT CHARACTER_MAXIMUM_LENGTH FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME = 'external_url') >= 600
          AND (SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND INDEX_NAME = 'idx_resources_published') > 0, 'SIM', 'NAO'),
       'resources.external_url com 600+ caracteres e índice idx_resources_published'
UNION ALL
SELECT '009',
       IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'sources') = 1, 'SIM', 'NAO'),
       'messages.sources'
UNION ALL
SELECT '010',
       IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resources' AND COLUMN_NAME IN ('meta_audiences', 'meta_age', 'meta_stage', 'meta_institution', 'meta_language', 'meta_free')) = 6, 'SIM', 'NAO'),
       'as 6 colunas resources.meta_*'
UNION ALL
SELECT '011',
       IF((SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ai_ratings') = 1, 'SIM', 'NAO'),
       'tabela ai_ratings';

-- Contagens para comparar ANTES e DEPOIS (devem ser iguais: as migrações não apagam nem alteram dados).
SELECT (SELECT COUNT(*) FROM users) AS usuarios,
       (SELECT COUNT(*) FROM resources) AS materiais,
       (SELECT COUNT(*) FROM categories) AS temas,
       (SELECT COUNT(*) FROM conversations) AS conversas,
       (SELECT COUNT(*) FROM messages) AS mensagens,
       (SELECT COUNT(*) FROM favorites) AS favoritos;
