-- Desfaz a migração "perfil, evolução e opinião": remove SÓ as 5 tabelas criadas por ela (e os dados que guardam).
-- Não toca em users, resources, conversations nem em nenhuma tabela anterior.
DROP TABLE IF EXISTS feedback;
DROP TABLE IF EXISTS user_milestones;
DROP TABLE IF EXISTS user_activity;
DROP TABLE IF EXISTS user_access_prefs;
DROP TABLE IF EXISTS user_profile;
