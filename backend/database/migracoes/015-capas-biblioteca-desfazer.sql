-- Desfaz a migração 015: tira SÓ as capas que ela colocou (as que apontam para assets/capas/).
-- Capas cadastradas por pessoas (outros endereços) não são tocadas. Nenhum material é apagado.
SET NAMES utf8mb4;
UPDATE resources SET cover_url = NULL WHERE cover_url LIKE 'assets/capas/%';
