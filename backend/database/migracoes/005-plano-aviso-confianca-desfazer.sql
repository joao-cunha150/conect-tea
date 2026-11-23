-- Desfaz a migração "plano + aviso de confiança": remove SÓ as 3 tabelas criadas por ela (e os dados que elas guardam).
-- Não toca em users, resources, conversations nem em nenhuma tabela anterior.
DROP TABLE IF EXISTS crisis_alerts;
DROP TABLE IF EXISTS trusted_contacts;
DROP TABLE IF EXISTS user_plan_goals;
