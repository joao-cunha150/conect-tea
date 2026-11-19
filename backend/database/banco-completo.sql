-- =====================================================================
-- CONECT TEA — BANCO COMPLETO (MySQL 8 / MariaDB 10.5+)
-- Rode este arquivo INTEIRO uma vez. Ele:
--   1) cria o banco conect_tea e as 11 tabelas;
--   2) cadastra 9 temas e 107 materiais (mesmo catálogo do site);
--   3) cria 3 contas de teste (senhas criptografadas):
--        admin@conecttea.local / admin123
--        demo@conecttea.local / 123456
--        profissional@conecttea.local / 123456
-- Em serviços online (Aiven, TiDB, Railway...) o banco já existe: apague as
-- linhas CREATE DATABASE e USE logo abaixo (veja DEPLOY-VERCEL.md).
-- =====================================================================
-- =====================================================================
-- CONECT TEA - Schema MySQL
-- Rode este arquivo inteiro no seu servidor MySQL para criar o banco.
-- =====================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS conect_tea
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE conect_tea;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150)  NOT NULL,
  email         VARCHAR(180)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('user','professional','admin') NOT NULL DEFAULT 'user',
  avatar_url    LONGTEXT      DEFAULT NULL,
  phone         VARCHAR(30)   DEFAULT NULL,
  birth_date    DATE          DEFAULT NULL,
  bio           VARCHAR(280)  DEFAULT NULL,
  reset_token       VARCHAR(255) DEFAULT NULL,
  reset_token_expires DATETIME DEFAULT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_settings (
  user_id            INT UNSIGNED PRIMARY KEY,
  theme              ENUM('light','dark','system') NOT NULL DEFAULT 'system',
  font_scale         ENUM('normal','large','xlarge') NOT NULL DEFAULT 'normal',
  reduce_motion      TINYINT(1) NOT NULL DEFAULT 0,
  email_notifications TINYINT(1) NOT NULL DEFAULT 1,
  push_notifications  TINYINT(1) NOT NULL DEFAULT 1,
  message_sounds      TINYINT(1) NOT NULL DEFAULT 1,
  vibration            TINYINT(1) NOT NULL DEFAULT 1,
  new_resources_alert  TINYINT(1) NOT NULL DEFAULT 1,
  daily_tips           TINYINT(1) NOT NULL DEFAULT 1,
  internal_notifications TINYINT(1) NOT NULL DEFAULT 1,
  high_contrast          TINYINT(1) NOT NULL DEFAULT 0,
  updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(100) NOT NULL UNIQUE,
  slug    VARCHAR(100) NOT NULL UNIQUE,
  color   VARCHAR(20)  DEFAULT '#5A93E0',
  icon    VARCHAR(50)  DEFAULT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS resources (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  summary       VARCHAR(500) DEFAULT NULL,
  content       LONGTEXT     DEFAULT NULL,
  type          ENUM('artigo','video','livro','pdf','cartilha','podcast','link') NOT NULL DEFAULT 'artigo',
  category_id   INT UNSIGNED DEFAULT NULL,
  cover_url     VARCHAR(255) DEFAULT NULL,
  external_url  VARCHAR(600) DEFAULT NULL,
  read_minutes  SMALLINT UNSIGNED DEFAULT 5,
  author_id     INT UNSIGNED DEFAULT NULL,
  published     TINYINT(1) NOT NULL DEFAULT 1,
  views         INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resource_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_resource_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  FULLTEXT INDEX ft_resource_search (title, summary, content)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, resource_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS history (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  resource_id INT UNSIGNED NOT NULL,
  viewed_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_hist_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  INDEX idx_hist_user_date (user_id, viewed_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversations (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL DEFAULT 'Nova conversa',
  category_id INT UNSIGNED DEFAULT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conv_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_conv_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_conv_user (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT UNSIGNED NOT NULL,
  role            ENUM('user','assistant','system') NOT NULL,
  content         LONGTEXT NOT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_conv FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  INDEX idx_msg_conv (conversation_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reminders (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  title       VARCHAR(150) NOT NULL,
  notes       VARCHAR(500) DEFAULT NULL,
  due_at      DATETIME DEFAULT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rem_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS checklist_items (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  label       VARCHAR(200) NOT NULL,
  done        TINYINT(1) NOT NULL DEFAULT 0,
  position    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_reads (
  user_id         INT UNSIGNED NOT NULL,
  notification_id VARCHAR(50)  NOT NULL,
  read_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, notification_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- MIGRAÇÃO (para bancos já existentes, criados antes desta versão)
-- =====================================================================
-- Garante que avatar_url comporte uma foto em base64 (não só uma URL
-- curta). Rodar de novo não tem efeito colateral se já estiver certo.
ALTER TABLE users MODIFY COLUMN avatar_url LONGTEXT DEFAULT NULL;
-- Notificações persistentes (tabela notification_reads + colunas internal_notifications/high_contrast):
-- em bancos já existentes rode  node database/migrar-notificacoes.js --sim


-- ---------- Catálogo ----------
SET NAMES utf8mb4;
INSERT INTO categories (id, name, slug, color, icon) VALUES
(1, 'Entendendo o TEA', 'entendendo', '#5A93E0', 'bookOpen'),
(2, 'Comunicação', 'comunicacao', '#3BB3C4', 'messageCircle'),
(3, 'Sensorial', 'sensorial', '#F2B84B', 'volume'),
(4, 'Rotina', 'rotina', '#54B27A', 'calendar'),
(5, 'Direitos', 'direitos', '#8B6FD6', 'shield'),
(6, 'Educação', 'educacao', '#F0806B', 'bookMarked'),
(7, 'Vida adulta', 'vida-adulta', '#4C8DF0', 'target'),
(8, 'Saúde e bem-estar', 'bem-estar', '#E26D9B', 'heart'),
(9, 'Família', 'familia', '#E0A24A', 'users');

INSERT INTO resources (id, title, summary, content, type, category_id, external_url, read_minutes, published, views, created_at) VALUES
(1, 'Como acolher durante uma crise sensorial', 'Estratégias simples para reduzir estímulos e oferecer segurança durante momentos de sobrecarga.', 'Durante uma crise sensorial, priorize segurança e redução de estímulos. Diminua luzes e sons, evite excesso de perguntas e ofereça um espaço previsível. A pessoa pode precisar de tempo para se regular.', 'artigo', 3, NULL, 5, 1, 36, NOW() - INTERVAL 23 DAY),
(2, 'Comunicação além da fala', 'Gestos, imagens, apontar e outras formas de comunicação também são válidas.', 'Comunicação pode acontecer de muitas maneiras. Observe gestos, expressões, imagens, apontar e recursos de comunicação alternativa. Valorize a intenção comunicativa e ofereça tempo para resposta.', 'artigo', 2, NULL, 6, 1, 35, NOW() - INTERVAL 24 DAY),
(3, 'Rotina visual na prática', 'Veja como organizar atividades do dia usando imagens e etapas previsíveis.', 'Uma rotina visual pode apresentar as principais etapas do dia com fotos, pictogramas ou palavras. Comece com poucas atividades e avise mudanças com antecedência.', 'cartilha', 4, NULL, 8, 1, 34, NOW() - INTERVAL 25 DAY),
(4, 'Direitos da pessoa com TEA', 'Informações introdutórias sobre direitos, inclusão e acesso a serviços.', 'A pessoa com TEA é considerada pessoa com deficiência para todos os efeitos legais no Brasil. Para decisões jurídicas ou situações específicas, consulte fontes oficiais e profissionais qualificados.', 'artigo', 5, NULL, 7, 1, 33, NOW() - INTERVAL 26 DAY),
(5, 'Inclusão no ambiente escolar', 'Ideias para tornar atividades e ambientes escolares mais acessíveis.', 'Inclusão escolar envolve participação, acessibilidade, comunicação clara e adaptações adequadas às necessidades de cada estudante. O planejamento individualizado ajuda a identificar barreiras e estratégias.', 'artigo', 6, NULL, 12, 1, 32, NOW() - INTERVAL 27 DAY),
(6, 'Sensibilidade a sons e ambientes', 'Entenda como estímulos sonoros podem afetar algumas pessoas e como preparar ambientes.', 'Algumas pessoas podem apresentar maior sensibilidade a sons. Antecipar ambientes barulhentos, oferecer opções de proteção auditiva e permitir pausas pode ajudar.', 'artigo', 3, NULL, 10, 1, 31, NOW() - INTERVAL 28 DAY),
(7, 'Comunicação alternativa: primeiros passos', 'Introdução aos recursos que apoiam pessoas que usam pouca ou nenhuma fala.', 'Recursos de comunicação alternativa podem complementar ou substituir a fala. O recurso ideal depende da pessoa e deve ser escolhido com orientação adequada.', 'artigo', 2, NULL, 9, 1, 30, NOW() - INTERVAL 29 DAY),
(8, 'Pausa e regulação', 'Um guia curto para montar momentos de pausa ao longo da rotina.', 'Pausas previsíveis podem ajudar na organização da rotina. Combine duração, local e atividade de regulação de maneira simples e respeitosa.', 'artigo', 4, NULL, 14, 1, 29, NOW() - INTERVAL 30 DAY),
(9, 'Estereotipias: o que são e por que podem ter função', 'Entenda movimentos e sons repetitivos sem reduzir a pessoa a um comportamento.', 'Estereotipias são movimentos, sons ou formas repetitivas de comportamento que podem aparecer no autismo. Elas podem ter diferentes funções, como autorregulação, expressão de emoção, busca ou redução de estímulos. Em vez de tentar eliminar automaticamente uma estereotipia, é mais útil observar o contexto: quando aparece, o que aconteceu antes e se existe risco ou sofrimento. Se não há perigo, interromper pode não ser necessário. Quando existe risco de machucar alguém ou prejuízo importante para a participação, a equipe que acompanha a pessoa pode ajudar a pensar em alternativas seguras.', 'artigo', 3, NULL, 7, 1, 28, NOW() - INTERVAL 31 DAY),
(10, 'Meltdown e shutdown: duas formas de sobrecarga', 'Um guia para compreender respostas de sobrecarga e pensar em suporte antes, durante e depois.', 'Meltdown e shutdown são termos usados para descrever respostas de sobrecarga. Um meltdown pode envolver choro, gritos, movimentos intensos ou tentativa de escapar de estímulos. Um shutdown pode aparecer como silêncio, afastamento, redução de respostas ou dificuldade de continuar uma atividade. A apresentação varia de pessoa para pessoa. O foco deve ser segurança e redução de demandas: diminuir estímulos, dar espaço, usar comunicação simples e evitar discussões no auge da sobrecarga. Depois, vale investigar gatilhos e barreiras para planejar apoios futuros.', 'artigo', 3, NULL, 8, 1, 27, NOW() - INTERVAL 32 DAY),
(11, 'Interocepção: perceber sinais do próprio corpo', 'Como fome, sede, dor, cansaço e necessidade de ir ao banheiro podem ser percebidos de formas diferentes.', 'Interocepção é a percepção de sinais internos do corpo. Algumas pessoas autistas podem ter dificuldade para identificar ou interpretar certos sinais, embora isso não aconteça com todas. Uma estratégia prática é transformar sinais abstratos em pistas observáveis: horários de refeições, hidratação, pausas, temperatura e mudanças de energia. Rotinas podem apoiar a autonomia, mas não devem substituir a percepção individual. Dor nova, persistente ou intensa merece avaliação profissional.', 'artigo', 3, NULL, 6, 1, 26, NOW() - INTERVAL 33 DAY),
(12, 'Seletividade alimentar: olhar além do “não quer comer”', 'Texturas, cheiros, previsibilidade e experiências sensoriais podem influenciar a alimentação.', 'Seletividade alimentar pode envolver preferência por marcas, cores, temperaturas, texturas ou formas específicas de preparo. Em vez de pressionar ou transformar a refeição em disputa, observe padrões e registre alimentos aceitos, recusados e condições do ambiente. Mudanças devem ser graduais e individualizadas. Quando há perda de peso, baixa variedade importante, engasgos ou outras preocupações, é indicado buscar avaliação de profissionais de saúde.', 'artigo', 3, NULL, 8, 1, 25, NOW() - INTERVAL 34 DAY),
(13, 'Contato visual não é sinônimo de atenção', 'Por que exigir olhar nos olhos pode atrapalhar a comunicação de algumas pessoas.', 'Olhar para o rosto não é a única maneira de demonstrar atenção. Algumas pessoas autistas podem compreender melhor uma conversa quando não precisam manter contato visual constante. Em atividades educativas ou conversas, observe se a pessoa consegue compreender e responder mesmo olhando para outro ponto. O objetivo da comunicação é troca de informação e participação, não a aparência de atenção.', 'artigo', 2, NULL, 5, 1, 24, NOW() - INTERVAL 35 DAY),
(14, 'Tempo de processamento: quando uma resposta demora', 'Como dar mais tempo para compreender uma pergunta e formular uma resposta.', 'Depois de uma pergunta ou instrução, algumas pessoas precisam de mais tempo para processar a informação. Repetir imediatamente a pergunta, mudar de assunto ou fazer várias perguntas pode aumentar a carga. Experimente uma frase curta, uma instrução por vez e alguns segundos de espera. Se necessário, ofereça alternativas visuais ou respostas de escolha. O tempo adequado deve ser ajustado à pessoa e à situação.', 'artigo', 2, NULL, 5, 1, 23, NOW() - INTERVAL 36 DAY),
(15, 'Comunicação alternativa não significa desistir da fala', 'CAA pode ampliar as possibilidades de comunicação e pode coexistir com a fala.', 'Comunicação Aumentativa e Alternativa (CAA) reúne recursos como pranchas, símbolos, gestos, escrita e dispositivos eletrônicos. Usar CAA não significa presumir que a pessoa nunca falará. O recurso deve ser acessível, consistente e adaptado às necessidades da pessoa. O planejamento com profissionais especializados pode ajudar a escolher vocabulário, acesso e estratégias de uso em diferentes ambientes.', 'artigo', 2, NULL, 9, 1, 22, NOW() - INTERVAL 37 DAY),
(16, 'Conversas sociais: criando caminhos previsíveis', 'Estratégias para iniciar, manter e encerrar conversas sem transformar interação em cobrança.', 'Conversas podem ser cansativas quando há muitas regras implícitas. Uma abordagem acessível é explicitar etapas: cumprimentar, apresentar o assunto, fazer uma pergunta, ouvir a resposta e encerrar. Também é útil aceitar interesses específicos como portas de entrada para interação. Não existe uma única maneira correta de conversar; o objetivo é construir uma troca que respeite os participantes.', 'artigo', 2, NULL, 6, 1, 21, NOW() - INTERVAL 38 DAY),
(17, 'Transições: como avisar que uma atividade vai terminar', 'Antecedência e previsibilidade podem tornar mudanças de atividade mais compreensíveis.', 'Trocar de uma atividade preferida para outra pode ser difícil para algumas pessoas. Experimente avisos graduais, temporizadores, uma rotina visual ou frases consistentes como “faltam cinco minutos” e “depois do desenho, vamos guardar”. Sempre que possível, explique o que vem em seguida. Se uma estratégia não funcionar, registre o contexto e ajuste em vez de aumentar a cobrança.', 'artigo', 4, NULL, 6, 1, 20, NOW() - INTERVAL 39 DAY),
(18, 'Interesses intensos e hiperfoco: usando interesses como ponte', 'Interesses específicos podem ser uma fonte de motivação, aprendizagem e conexão social.', 'Interesses intensos fazem parte da experiência de algumas pessoas autistas. Em vez de tratar automaticamente o interesse como algo a ser retirado, ele pode servir como ponte para aprendizagem e interação. Um interesse por mapas pode apoiar geografia; por jogos, leitura, planejamento e resolução de problemas. O equilíbrio depende da pessoa e da situação, especialmente quando sono, alimentação, segurança ou compromissos importantes são afetados.', 'artigo', 1, NULL, 7, 1, 19, NOW() - INTERVAL 40 DAY),
(19, 'Planejando uma rotina flexível', 'Rotina não precisa significar rigidez: veja como incluir escolhas e planos para mudanças.', 'Uma rotina pode oferecer previsibilidade sem transformar o dia em uma sequência inflexível. Uma forma de fazer isso é separar atividades fixas, atividades flexíveis e momentos de escolha. Também é útil criar um plano B para mudanças comuns, como chuva, atraso ou cancelamento. Assim, a pessoa não aprende apenas “o que acontece”, mas também “o que fazer quando muda”.', 'artigo', 4, NULL, 7, 1, 18, NOW() - INTERVAL 41 DAY),
(20, 'Autonomia no dia a dia: dividir tarefas em etapas', 'Transforme tarefas grandes em pequenos passos observáveis para facilitar a aprendizagem.', 'Vestir-se, preparar um lanche, organizar uma mochila ou tomar banho são tarefas compostas por várias etapas. Para ensinar uma habilidade, descreva os passos de maneira objetiva e escolha uma estratégia de ajuda que possa ser retirada aos poucos. Fotos, listas e checklists podem apoiar a independência. A meta é aumentar a participação da pessoa, não fazer tudo por ela.', 'cartilha', 4, NULL, 8, 1, 17, NOW() - INTERVAL 42 DAY),
(21, 'Autismo na vida adulta: trabalho, rotina e identidade', 'Questões que aparecem depois da escola: trabalho, relações, autonomia e necessidades de suporte.', 'O autismo acompanha a pessoa ao longo da vida, mas as necessidades e prioridades mudam. Na vida adulta, podem surgir desafios relacionados ao trabalho, transporte, organização financeira, relações, moradia e participação social. Apoio não precisa significar falta de autonomia: pode significar adaptar ambientes, ferramentas e rotinas para que a pessoa consiga exercer escolhas e responsabilidades.', 'artigo', 7, NULL, 8, 1, 16, NOW() - INTERVAL 43 DAY),
(22, 'Masking: quando a pessoa esconde dificuldades para se adaptar', 'Uma introdução ao conceito de mascaramento e aos custos que algumas pessoas relatam.', 'Masking, ou mascaramento, descreve esforços conscientes ou automáticos para esconder características, dificuldades ou necessidades e parecer mais alinhado às expectativas sociais. Algumas pessoas relatam que isso pode consumir muita energia e contribuir para exaustão. O conceito não descreve todas as pessoas autistas da mesma forma. Escutar a experiência individual e permitir formas diferentes de comunicação pode reduzir a necessidade de atuar constantemente.', 'artigo', 8, NULL, 7, 1, 15, NOW() - INTERVAL 44 DAY),
(23, 'Autismo e amizades: não existe um único jeito de se relacionar', 'Como respeitar diferentes formas de amizade, proximidade e comunicação.', 'Amizade pode envolver mensagens, atividades compartilhadas, interesses em comum, presença silenciosa e diferentes frequências de contato. Algumas pessoas preferem combinar previamente encontros ou precisam de períodos de recuperação depois de interações intensas. Uma relação saudável não depende de seguir um roteiro social único. Perguntar preferências e respeitar limites ajuda a construir acordos mais claros.', 'artigo', 8, NULL, 6, 1, 14, NOW() - INTERVAL 45 DAY),
(24, 'Inclusão no trabalho: barreiras que podem ser ajustadas', 'Exemplos de adaptações de comunicação, ambiente e organização que podem favorecer participação.', 'Barreiras no trabalho podem aparecer em reuniões, ruído, iluminação, mudanças inesperadas, instruções vagas ou excesso de interrupções. Algumas adaptações são simples: instruções por escrito, agenda de reuniões, local mais silencioso, previsibilidade de mudanças e definição clara de prioridades. A necessidade de suporte é individual e deve ser discutida com a pessoa, respeitando regras e direitos aplicáveis.', 'artigo', 7, NULL, 7, 1, 13, NOW() - INTERVAL 46 DAY),
(25, 'O que causa o autismo? Separando ciência de culpa', 'Uma explicação introdutória sobre fatores associados ao TEA e por que não existe uma causa única simples.', 'A ciência não aponta para uma única causa do autismo. Pesquisas investigam a participação de múltiplos fatores genéticos e ambientais. Isso é diferente de dizer que a família “causou” o autismo. O mais útil é trocar a busca por culpa pela busca por compreensão, suporte e informação confiável. Este texto é educativo e não substitui avaliação profissional.', 'artigo', 1, NULL, 6, 1, 12, NOW() - INTERVAL 47 DAY),
(26, 'Como avaliar uma informação sobre autismo na internet', 'Um checklist simples para reconhecer promessas exageradas, fontes frágeis e conteúdos confiáveis.', 'Antes de compartilhar uma informação, pergunte: quem publicou? Existe autor identificado? Há referências? O texto diferencia evidência de opinião? Promete cura rápida ou resultado garantido? Usa um único caso como prova? Organizações públicas, universidades, sociedades profissionais e materiais com referências podem ajudar na checagem. Mesmo uma fonte confiável pode ter limitações; compare informações quando o assunto for importante.', 'cartilha', 1, NULL, 7, 1, 11, NOW() - INTERVAL 48 DAY),
(27, 'Direitos e acessibilidade: por que informação também é inclusão', 'Acesso a serviços e ambientes depende não apenas da existência de direitos, mas de informação e acessibilidade.', 'Conhecer direitos ajuda famílias e pessoas autistas a identificar barreiras e procurar os canais adequados. No Brasil, a Lei 12.764/2012 instituiu a Política Nacional de Proteção dos Direitos da Pessoa com Transtorno do Espectro Autista. Situações concretas podem depender de legislação complementar e do contexto local. Para questões jurídicas específicas, procure orientação atualizada em fontes oficiais ou profissional habilitado.', 'artigo', 5, 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12764.htm', 7, 1, 10, NOW() - INTERVAL 49 DAY),
(28, 'Vídeo: Birra ou crise no autismo?', 'Vídeo educativo sobre a diferença entre uma situação de oposição e uma resposta de sobrecarga.', 'Recurso externo para complementar o estudo. Antes de assistir, lembre que comportamentos intensos podem ter diferentes causas e que a interpretação depende do contexto e da pessoa. Use o vídeo como material educativo, não como diagnóstico ou prescrição individual.', 'video', 3, 'https://www.youtube.com/watch?v=njzJ2QRWFC4', 15, 1, 9, NOW() - INTERVAL 50 DAY),
(29, 'Vídeo: Comunicação alternativa e seu impacto no TEA', 'Conteúdo em vídeo para conhecer melhor possibilidades de comunicação além da fala.', 'Recurso externo sobre comunicação alternativa. A CAA pode assumir diferentes formatos e deve ser adaptada à pessoa. Ao assistir, observe quais recursos aparecem e pense em como poderiam apoiar comunicação funcional em diferentes ambientes.', 'video', 2, 'https://www.youtube.com/watch?v=-qUptPidp9E', 20, 1, 8, NOW() - INTERVAL 51 DAY),
(30, 'Vídeo: O que causa o autismo?', 'Material introdutório para discutir causas do TEA sem recorrer a explicações simplistas.', 'Recurso externo recomendado para estudo introdutório. A questão das causas do autismo é complexa e envolve pesquisa científica. Evite conteúdos que culpem pais, famílias ou apresentem uma causa única como fato estabelecido.', 'video', 1, 'https://www.youtube.com/watch?v=NNaiwC6tnQQ', 15, 1, 7, NOW() - INTERVAL 52 DAY),
(35, 'Tecnologia assistiva e comunicação digital', 'Como ferramentas digitais podem apoiar comunicação, organização e participação.', 'Tecnologia assistiva pode incluir recursos simples ou sofisticados que ajudam uma pessoa a realizar atividades e participar de ambientes. No contexto do autismo, ferramentas digitais podem apoiar comunicação, rotinas, organização, acesso a informação e participação. A tecnologia deve partir da necessidade da pessoa, não o contrário. Uma ferramenta útil é aquela que realmente reduz uma barreira sem criar outra.', 'artigo', 2, NULL, 7, 1, 6, NOW() - INTERVAL 53 DAY),
(36, 'Como preparar um ambiente para menos sobrecarga', 'Um checklist de iluminação, ruído, organização e previsibilidade para ambientes mais acessíveis.', 'Observe quatro pontos: som, luz, organização visual e previsibilidade. Reduza ruídos desnecessários, ofereça um local de pausa, evite excesso de estímulos visuais e avise mudanças importantes. Não existe um ambiente perfeito para todas as pessoas; o ideal é perguntar preferências e testar ajustes pequenos.', 'cartilha', 3, NULL, 6, 1, 40, NOW() - INTERVAL 54 DAY),
(37, 'Autismo e sono: rotina, ambiente e sinais de alerta', 'Informações gerais sobre hábitos de sono e quando procurar orientação profissional.', 'Alterações de sono podem ocorrer em algumas pessoas autistas, mas não são universais. Uma rotina previsível, ambiente adequado e horários consistentes podem ajudar algumas pessoas. Registre mudanças persistentes, despertares frequentes ou impacto importante durante o dia. Problemas de sono duradouros devem ser discutidos com profissional de saúde, especialmente quando há ronco intenso, pausas respiratórias, dor ou grande prejuízo funcional.', 'artigo', 8, NULL, 7, 1, 39, NOW() - INTERVAL 55 DAY),
(38, 'Autismo e emoções: reconhecer não é adivinhar', 'Como apoiar a identificação e expressão de emoções sem exigir uma resposta padronizada.', 'Pessoas autistas podem expressar emoções de maneiras diferentes das expectativas sociais. Em vez de concluir o que alguém sente apenas pela expressão facial, combine observação com perguntas simples e alternativas visuais quando necessário. Cartões de emoções, escalas pessoais e registros de situações podem ajudar no aprendizado de vocabulário emocional. O mais importante é não tratar uma expressão específica como prova automática de um estado interno.', 'artigo', 8, NULL, 7, 1, 38, NOW() - INTERVAL 56 DAY),
(101, 'Vídeo: Autismo e inclusão escolar — parte 1', 'Introdução ao autismo e à importância da inclusão no ambiente escolar.', 'Vídeo externo recomendado para introdução ao tema e reflexão sobre inclusão escolar. Use como material educativo e complemente com as necessidades individuais de cada estudante.', 'video', 6, 'https://www.youtube.com/watch?v=lJZVX_TVoMo', 14, 1, 37, NOW() - INTERVAL 57 DAY),
(102, 'Vídeo: Autismo e inclusão escolar — parte 2', 'Continuação da série sobre inclusão e participação de estudantes autistas.', 'Vídeo externo sobre inclusão escolar. A proposta é observar barreiras, adaptações e formas de ampliar a participação do estudante.', 'video', 6, 'https://www.youtube.com/watch?v=AbV_sxYsf6U', 15, 1, 36, NOW() - INTERVAL 58 DAY),
(103, 'Vídeo: Seletividade alimentar no autismo', 'Conteúdo sobre seletividade alimentar, sensibilidade e estratégias respeitosas.', 'Vídeo externo sobre seletividade alimentar. O tema envolve preferências, texturas, cheiros, temperatura e contexto das refeições. Estratégias devem ser individualizadas.', 'video', 3, 'https://www.youtube.com/watch?v=AYVJv2ivFIY', 18, 1, 35, NOW() - INTERVAL 59 DAY),
(104, 'Vídeo: Seletividade alimentar — parte 1', 'Discussão introdutória sobre seletividade alimentar no autismo.', 'Vídeo do canal Mundo Autista sobre seletividade alimentar. O conteúdo pode ser usado para iniciar uma conversa sobre alimentação e diferenças sensoriais.', 'video', 3, 'https://www.youtube.com/watch?v=RziAWt0OArM', 13, 1, 34, NOW() - INTERVAL 20 DAY),
(105, 'Vídeo: Diagnóstico precoce de autismo no SUS', 'Notícia sobre a linha de cuidados do SUS e identificação de sinais de TEA.', 'Vídeo jornalístico sobre atualização da linha de cuidados do SUS. Notícias podem mudar com o tempo; consulte também as páginas oficiais do Ministério da Saúde.', 'video', 5, 'https://www.youtube.com/watch?v=eFlKNqFfP00', 5, 1, 33, NOW() - INTERVAL 21 DAY),
(106, 'Vídeo: Canais de autismo feitos por autistas', 'Apresentação de diferentes canais brasileiros produzidos por pessoas autistas.', 'O vídeo apresenta canais e criadores autistas. É útil para ampliar o contato com diferentes perspectivas e experiências, lembrando que uma vivência individual não representa todo o espectro.', 'video', 2, 'https://www.youtube.com/watch?v=pLNlMQjtCYw', 12, 1, 32, NOW() - INTERVAL 22 DAY),
(108, 'Vídeo: Autismo e sensibilidade sensorial', 'Explicação em vídeo sobre hiper-reatividade a estímulos sensoriais e exemplos do dia a dia.', 'Vídeo educativo sobre sensibilidade sensorial no autismo. Ele ajuda a entender por que sons, luzes, cheiros e texturas podem ser vividos de forma mais intensa por algumas pessoas. Use como ponto de partida e lembre que cada pessoa tem um perfil sensorial próprio.', 'video', 3, 'https://www.youtube.com/watch?v=oHv8B044jXw', 12, 1, 31, NOW() - INTERVAL 23 DAY),
(109, 'Vídeo: Autismo na vida adulta', 'Seleção de vídeos sobre autonomia, trabalho, relações e vida adulta.', 'Seleção de conteúdos sobre experiências autistas na vida adulta. O objetivo é apresentar perspectivas variadas sobre autonomia, relações e participação social.', 'video', 7, 'https://www.youtube.com/results?search_query=autismo+vida+adulta+autistas', 12, 1, 30, NOW() - INTERVAL 24 DAY),
(110, 'Vídeo: Como montar uma prancha de comunicação alternativa', 'Passo a passo para criar uma prancha temática de CAA, com orientação de uma fonoaudióloga.', 'Vídeo prático sobre como montar uma prancha temática de Comunicação Aumentativa e Alternativa (CAA). A escolha do vocabulário e do formato deve considerar a pessoa e, sempre que possível, o acompanhamento de um profissional de fonoaudiologia.', 'video', 2, 'https://www.youtube.com/watch?v=T-TORe0ficY', 15, 1, 29, NOW() - INTERVAL 25 DAY),
(111, 'Transtorno do espectro autista: concepção atual e multidisciplinar na saúde', 'Obra científica com abordagem multidisciplinar sobre diferentes aspectos do TEA.', 'Livro digital disponibilizado pelo Portal eduCAPES. A obra reúne diferentes perspectivas sobre o TEA e tem caráter acadêmico e multidisciplinar.', 'livro', 1, 'https://educapes.capes.gov.br/handle/capes/714912', 90, 1, 28, NOW() - INTERVAL 26 DAY),
(112, 'Transtorno do Espectro Autista na Infância', 'Perspectivas da neurologia infantil e da saúde coletiva sobre o TEA.', 'Livro digital do Portal eduCAPES publicado em 2026, com foco em infância, neurodesenvolvimento e saúde coletiva.', 'livro', 9, 'https://educapes.capes.gov.br/handle/capes/1133992', 80, 1, 27, NOW() - INTERVAL 27 DAY),
(113, 'Você sabe o que é o autismo?', 'Introdução acessível a conceitos e diferentes aspectos relacionados ao autismo.', 'Livro digital disponibilizado pelo Portal eduCAPES. Recurso introdutório para quem está começando a estudar o tema.', 'livro', 1, 'https://educapes.capes.gov.br/handle/capes/973020', 70, 1, 26, NOW() - INTERVAL 28 DAY),
(114, 'A Fonoaudiologia e Linguagem no Transtorno do Espectro Autista', 'Material sobre linguagem, comunicação e comunicação alternativa no TEA.', 'E-book produzido pela Universidade Estadual de Ciências da Saúde de Alagoas e disponibilizado pelo eduCAPES. Aborda linguagem e comunicação alternativa.', 'livro', 2, 'https://educapes.capes.gov.br/handle/capes/1001005', 85, 1, 25, NOW() - INTERVAL 29 DAY),
(115, 'Autismo: pesquisas e relatos', 'Coletânea que reúne pesquisas, experiências e diferentes perspectivas sobre o TEA.', 'Livro digital com estudos e relatos sobre desenvolvimento, rotinas, inclusão educacional e social e experiências relacionadas ao TEA.', 'livro', 1, 'https://educapes.capes.gov.br/handle/capes/1132400', 95, 1, 24, NOW() - INTERVAL 30 DAY),
(116, 'Pesquisas sobre TEA: educação, saúde, direitos e inclusão social', 'Coletânea de 2026 com abordagem interdisciplinar sobre educação, saúde e direitos.', 'Livro digital publicado em 2026 pelo eduCAPES, reunindo pesquisas sobre educação, saúde, direitos e inclusão social.', 'livro', 5, 'https://educapes.capes.gov.br/handle/capes/1178673', 100, 1, 23, NOW() - INTERVAL 31 DAY),
(117, 'Autismo: Guia para educadores bacanas e responsáveis', 'Guia voltado a educadores e responsáveis para ampliar a compreensão do autismo.', 'Material do Instituto Federal Fluminense disponível no eduCAPES, com foco em educação e apoio a responsáveis.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/642980', 60, 1, 22, NOW() - INTERVAL 32 DAY),
(118, 'Direitos das pessoas com TEA', 'Livro digital sobre direitos e cidadania das pessoas com transtorno do espectro autista.', 'Livro digital disponibilizado pelo Portal eduCAPES, dedicado aos direitos das pessoas com TEA.', 'livro', 5, 'https://educapes.capes.gov.br/handle/capes/983927', 75, 1, 21, NOW() - INTERVAL 33 DAY),
(119, 'Incluir Autismo', 'Material sobre inclusão escolar e educação integral.', 'Livro digital do Instituto Federal de Educação, Ciência e Tecnologia, disponibilizado no eduCAPES com licença Creative Commons.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/553046', 65, 1, 20, NOW() - INTERVAL 34 DAY),
(120, 'Introvertendo 22 — Sensibilidade Sensorial', 'Autistas conversam sobre sons, estímulos visuais, temperatura e outras sensibilidades.', 'Episódio do Introvertendo com relatos e discussão sobre sensibilidades sensoriais. A experiência sensorial varia de pessoa para pessoa.', 'podcast', 3, 'https://www.introvertendo.com.br/introvertendo-22-sensibilidade-sensorial/', 35, 1, 19, NOW() - INTERVAL 35 DAY),
(121, 'Introvertendo 78 — Autistas na Comunicação', 'Discussão sobre autismo, formação e trabalho na área de comunicação social.', 'Episódio com participantes autistas discutindo formação, mercado e experiências profissionais na comunicação.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-78-autistas-na-comunicacao/', 45, 1, 18, NOW() - INTERVAL 36 DAY),
(122, 'Introvertendo 192 — Comunicação Alternativa', 'Conversa com fonoaudióloga sobre comunicação alternativa e aumentativa.', 'Episódio que aborda CAA, tecnologia assistiva e o problema da comunicação facilitada. É um recurso para estudo e reflexão, não substituto de avaliação profissional.', 'podcast', 2, 'https://www.introvertendo.com.br/introvertendo-192-comunicacao-alternativa-e-o-problema-da-comunicacao-facilitada/', 50, 1, 17, NOW() - INTERVAL 37 DAY),
(123, 'Introvertendo 264 — O Desafio das Amizades', 'Discussão sobre fazer e manter amizades, reciprocidade e relações sociais.', 'Episódio dividido em partes que explora experiências de pessoas autistas com amizades e relações sociais.', 'podcast', 8, 'https://www.introvertendo.com.br/introvertendo-264-o-desafio-das-amizades-parte-1/', 45, 1, 16, NOW() - INTERVAL 38 DAY),
(124, 'Introvertendo 276 — Desregulação, Sensorial e Crises', 'Experiências e reflexões sobre desregulação, crises e sobrecarga.', 'Episódio com participantes autistas discutindo situações que podem levar a sobrecarga e formas de lidar com crises.', 'podcast', 3, 'https://www.introvertendo.com.br/introvertendo-276-desregulacao-emocional-sensorial-e-crises/', 40, 1, 15, NOW() - INTERVAL 39 DAY),
(125, 'Introvertendo 186 — Autocuidado e autonomia', 'Conversa sobre autonomia, autocuidado e vida cotidiana no autismo.', 'Episódio sobre autonomia e autocuidado, especialmente na vida adulta, com diferentes experiências de pessoas autistas.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-186-autocuidado-e-autonomia/', 45, 1, 14, NOW() - INTERVAL 40 DAY),
(126, 'Introvertendo 237 — Guia para o diagnóstico do autismo', 'Discussão sobre avaliação, profissionais e diagnóstico, especialmente na vida adulta.', 'Episódio informativo sobre o processo de avaliação e diagnóstico. Não substitui avaliação clínica individual.', 'podcast', 1, 'https://www.introvertendo.com.br/introvertendo-237-guia-completo-para-o-diagnostico-do-autismo/', 50, 1, 13, NOW() - INTERVAL 41 DAY),
(127, 'Introvertendo 224 — Mercado de Trabalho e Formações', 'Conversa sobre áreas profissionais, habilidades e barreiras no trabalho.', 'Episódio sobre múltiplas áreas profissionais, habilidades e acessibilidade no ambiente empresarial.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-224-mercado-de-trabalho-autistas-e-formacoes/', 45, 1, 12, NOW() - INTERVAL 42 DAY),
(128, 'Introvertendo 283 — Autismo e Vida Financeira', 'Discussão sobre organização financeira e autonomia na vida adulta.', 'Episódio que aborda organização, planejamento e desafios financeiros vivenciados por pessoas autistas.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-283-autismo-e-vida-financeira/', 40, 1, 11, NOW() - INTERVAL 43 DAY),
(129, 'Introvertendo 217 — Autismo na Adolescência', 'Experiências sobre adolescência, relações, família e hiperfocos.', 'Episódio com relatos de experiências autistas na adolescência e temas como relações, família e participação social.', 'podcast', 9, 'https://www.introvertendo.com.br/introvertendo-217-autismo-na-adolescencia/', 45, 1, 10, NOW() - INTERVAL 44 DAY),
(130, 'Cartilha: Guia de referência para educação inclusiva com foco no TEA', 'Guia prático para gestores, professores, famílias e comunidade escolar.', 'Cartilha do eduCAPES com módulos sobre fundamentos legais, ambiente escolar, planejamento pedagógico, práticas inclusivas e acompanhamento.', 'cartilha', 6, 'https://educapes.capes.gov.br/handle/capes/870323', 35, 1, 9, NOW() - INTERVAL 45 DAY),
(131, 'Cartilha: Guia Prático de Direitos de Acessibilidade', 'Referência oficial sobre direitos de acessibilidade em diferentes áreas da vida.', 'Guia do Ministério dos Direitos Humanos e da Cidadania com informações sobre educação, saúde, transporte, trabalho, tecnologia assistiva e participação social.', 'cartilha', 5, 'https://www.gov.br/mdh/pt-br/navegue-por-temas/pessoa-com-deficiencia/publicacoes/guia-pratico-de-direitos-de-acessibilidade', 30, 1, 8, NOW() - INTERVAL 46 DAY),
(132, 'Cartilha: Conscientização sobre o autismo no Rio Grande do Sul', 'Material da FADERS com informações introdutórias sobre TEA e direitos.', 'Cartilha produzida pela FADERS Acessibilidade e Inclusão para esclarecer dúvidas e levar informações sobre o TEA à população.', 'cartilha', 1, 'https://justica.rs.gov.br/upload/arquivos/202004/02121525-cartilha-conscientizacao-autismo.pdf', 25, 1, 7, NOW() - INTERVAL 47 DAY),
(133, 'Materiais gratuitos da AMA (Centro de Conhecimento)', 'Biblioteca de downloads gratuitos da AMA, com guias e publicações sobre autismo.', 'O Centro de Conhecimento da AMA reúne publicações gratuitas sobre autismo, como guias práticos e materiais sobre direitos. Acesse o site oficial para ver a lista atualizada e baixar os arquivos.', 'cartilha', 1, 'https://ama.org.br/ama/centro-de-conhecimento/downloads-gratis/', 25, 1, 6, NOW() - INTERVAL 48 DAY),
(134, 'Cartilha: Programa TEA — inclusão dentro e fora do avião', 'Informações sobre direitos e acessibilidade para passageiros autistas.', 'Material do Ministério de Portos e Aeroportos sobre inclusão, direitos e salas multissensoriais em aeroportos.', 'cartilha', 5, 'https://www.gov.br/portos-e-aeroportos/pt-br/assuntos/transporte-aereo/programa-tea', 20, 1, 40, NOW() - INTERVAL 49 DAY),
(135, 'Cartilha: TEA na Atenção Primária à Saúde', 'Informações do Ministério da Saúde sobre cuidado e acompanhamento na atenção primária.', 'Página oficial do Ministério da Saúde que aborda sinais, acompanhamento contínuo, apoio às famílias, comunicação e inclusão ao longo da vida.', 'cartilha', 8, 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/autismo/aps', 15, 1, 39, NOW() - INTERVAL 50 DAY),
(140, 'Cartilha: Cuidados e estímulos para pessoas com TEA', 'Material digital sobre cuidados e estímulos relacionados às pessoas com TEA.', 'Material encontrado no Portal eduCAPES, voltado a cuidados e estímulos para pessoas com TEA.', 'cartilha', 9, 'https://educapes.capes.gov.br/handle/capes/983926', 30, 1, 38, NOW() - INTERVAL 51 DAY),
(201, 'Vídeo: 2 de Abril — Dia Mundial de Conscientização do Autismo', 'Vídeo institucional sobre o que é o TEA e por que existe uma data de conscientização.', 'Vídeo curto e introdutório sobre o Transtorno do Espectro Autista e a importância da conscientização. Bom para quem está começando a estudar o tema.', 'video', 1, 'https://www.youtube.com/watch?v=xZnPqxT3SlA', 3, 1, 0, NOW() - INTERVAL 1 DAY),
(202, 'Vídeo: O que é o autismo? Transtorno do Espectro Autista (TEA)', 'Explica as principais características do TEA e o impacto no aprendizado e no comportamento.', 'Vídeo explicativo sobre o que é o autismo, abordando características, aprendizagem e comportamento. Lembre que o espectro é diverso e que cada pessoa é única.', 'video', 1, 'https://www.youtube.com/watch?v=dtsQ4zBwrHQ', 10, 1, 0, NOW() - INTERVAL 2 DAY),
(203, 'Vídeo: Autismo — o que é e como perceber os sinais nas crianças', 'Introdução ao TEA como condição do neurodesenvolvimento e aos sinais que merecem atenção.', 'Vídeo informativo sobre o TEA e sinais que podem aparecer na infância. Ele não substitui avaliação profissional: se houver dúvidas sobre o desenvolvimento, procure o pediatra ou um serviço de saúde.', 'video', 1, 'https://www.youtube.com/watch?v=MTk2vG5hGhM', 8, 1, 0, NOW() - INTERVAL 3 DAY),
(204, 'Vídeo: Como usar o PECS na comunicação alternativa', 'Introdução ao sistema de comunicação por troca de figuras e como ele pode apoiar a comunicação.', 'O PECS (Sistema de Comunicação por Troca de Figuras) é um recurso de comunicação visual. O vídeo apresenta a ideia geral. A aplicação deve ser orientada por profissionais capacitados.', 'video', 2, 'https://www.youtube.com/watch?v=v6W9i0HrQuM', 12, 1, 0, NOW() - INTERVAL 4 DAY),
(205, 'Vídeo: Quadro de rotina para crianças autistas', 'Exemplo prático de quadro de rotina com atividades da vida diária.', 'Vídeo com um exemplo de quadro de rotina visual. Adapte imagens, quantidade de etapas e linguagem à pessoa; comece com poucas atividades.', 'video', 4, 'https://www.youtube.com/watch?v=Wh_x2O_L47A', 9, 1, 0, NOW() - INTERVAL 5 DAY),
(206, 'Vídeo: Como ajudar uma pessoa autista em crise?', 'Reflexão sobre ambiente, demandas e estratégias de apoio durante crises.', 'Vídeo que discute como ambiente, demandas e histórico influenciam crises. Use como material educativo, sem substituir orientação profissional individual.', 'video', 3, 'https://www.youtube.com/watch?v=XWeUVNmRTvY', 14, 1, 0, NOW() - INTERVAL 6 DAY),
(207, 'Vídeo: PECS — entrevista com os criadores (Revista Autismo)', 'Entrevista com Andy Bondy e Lori Frost sobre a origem e os princípios do PECS.', 'Entrevista em inglês, com legendas em português, sobre como surgiu o PECS e qual é seu objetivo principal: ensinar comunicação funcional.', 'video', 2, 'https://youtu.be/y9Rs84IEd04', 30, 1, 0, NOW() - INTERVAL 7 DAY),
(208, 'Vídeo: Quadro de rotina com dicas para pais e professores', 'Orientações para usar quadros de rotina em casa e na escola.', 'Vídeo com dicas de uso do quadro de rotina por famílias e educadores. Lembre de incluir pausas, momentos de escolha e aviso antecipado de mudanças.', 'video', 4, 'https://www.youtube.com/watch?v=qyHe-ujdfOw', 10, 1, 0, NOW() - INTERVAL 8 DAY),
(211, 'Agenda visual e rotinas: como estruturar o dia da criança com TEA', 'Como começar uma agenda visual pela rotina da manhã e ampliar aos poucos.', 'Resumo: a agenda visual funciona melhor quando já faz parte da rotina antes de uma dificuldade aparecer. Começar por um momento previsível, como a manhã, e expandir aos poucos costuma ser um bom caminho. Leia o texto completo na fonte indicada.', 'artigo', 4, 'https://institutoneurosaber.com.br/artigos/agenda-visual-e-rotinas-como-estruturar-o-dia-da-crianca-com-tea/', 7, 1, 0, NOW() - INTERVAL 9 DAY),
(212, 'Como criar uma rotina visual eficiente na sala de aula', 'Passo a passo para montar e ensinar o uso da rotina visual na escola.', 'Resumo: cartões com imagem e palavra, demonstração diária e aviso sobre mudanças ajudam estudantes a se antecipar ao que vem a seguir. Leia o texto completo na fonte indicada.', 'artigo', 6, 'https://iainclusiva.com.br/como-criar-uma-rotina-visual-eficiente/', 8, 1, 0, NOW() - INTERVAL 10 DAY),
(213, 'Como estruturar uma rotina visual para a independência', 'Passo a passo para listar atividades, escolher o formato e incluir pausas.', 'Resumo: liste as atividades do dia, escolha um formato (quadro fixo, móvel ou cartões) e inclua pausas e momentos de lazer para que a rotina não fique rígida. Leia o texto completo na fonte indicada.', 'artigo', 4, 'https://ludopia.com.br/como-estruturar-uma-rotina-visual-para-auxiliar-a-independencia-da-crianca-autista/', 6, 1, 0, NOW() - INTERVAL 11 DAY),
(214, 'Comunicação alternativa: entrevista com o casal criador do PECS', 'Reportagem sobre a origem do PECS e seu objetivo de ensinar comunicação funcional.', 'Resumo: reportagem da Revista Autismo sobre como o PECS nasceu nos Estados Unidos e chegou a vários países. Leia o texto completo na fonte indicada.', 'artigo', 2, 'https://www.canalautismo.com.br/noticia/comunicacao-alternativa-entrevista-com-o-casal-criador-do-pecs/', 8, 1, 0, NOW() - INTERVAL 12 DAY),
(215, 'Como os estímulos do ambiente afetam as pessoas com autismo', 'Seleção de vídeos que simulam a sobrecarga sensorial vista pela pessoa autista.', 'Resumo: página que reúne vídeos para ajudar a compreender como excesso de estímulos pode ser percebido. Lembre que a experiência varia de pessoa para pessoa. Leia na fonte indicada.', 'artigo', 3, 'https://www.inspiradospeloautismo.com.br/como-os-estimulos-do-ambiente-afetam-as-pessoas-com-autismo/', 6, 1, 0, NOW() - INTERVAL 13 DAY),
(216, 'OPAS/OMS: Folha informativa sobre o transtorno do espectro autista', 'Fatos gerais sobre TEA, estigma, condições associadas e apoio, segundo a OPAS/OMS.', 'Resumo: a folha informativa da OPAS/OMS Brasil apresenta fatos gerais sobre o TEA e destaca a importância de reduzir o estigma. Observação: a página foi atualizada pela última vez em 2017; confira dados mais recentes quando necessário.', 'artigo', 1, 'https://www3.paho.org/bra/index.php?option=com_content&view=article&id=5651:folha-informativa-transtornos-do-espectro-autista&Itemid=1098', 8, 1, 0, NOW() - INTERVAL 14 DAY),
(218, 'Lei nº 13.977/2020 (Lei Romeo Mion): a carteira CIPTEA', 'Texto oficial da lei que criou a Carteira de Identificação da Pessoa com TEA.', 'A Lei 13.977/2020 criou a CIPTEA, documento que facilita o acesso a atendimento prioritário e serviços. A emissão ocorre por órgãos estaduais ou municipais. Consulte o texto oficial no Planalto.', 'artigo', 5, 'http://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/L13977.htm', 10, 1, 0, NOW() - INTERVAL 15 DAY),
(221, 'Linha de cuidado para atenção às pessoas com TEA e suas famílias (RAPS/SUS)', 'Documento do Ministério da Saúde sobre cuidado em saúde mental no SUS.', 'Documento técnico do Ministério da Saúde com diretrizes para o cuidado de pessoas com TEA e suas famílias na Rede de Atenção Psicossocial. Linguagem técnica: indicado para estudo e consulta.', 'pdf', 8, 'https://bvsms.saude.gov.br/bvs/publicacoes/linha_cuidado_atencao_pessoas_transtorno.pdf', 60, 1, 0, NOW() - INTERVAL 16 DAY),
(222, 'Diretrizes de atenção à reabilitação da pessoa com TEA', 'Publicação do Ministério da Saúde com orientações para a reabilitação.', 'Diretrizes do Ministério da Saúde sobre atenção e reabilitação da pessoa com TEA. Material técnico, útil para estudo e referência.', 'pdf', 8, 'https://bvsms.saude.gov.br/bvs/publicacoes/diretrizes_atencao_reabilitacao_pessoa_autismo.pdf', 50, 1, 0, NOW() - INTERVAL 17 DAY),
(223, 'Linha de cuidado para pessoas com TEA (Ministério da Saúde)', 'Documento atualizado do Ministério da Saúde sobre cuidado de pessoas com TEA.', 'Linha de cuidado do Ministério da Saúde para pessoas com Transtorno do Espectro Autista. Boa referência oficial para entender o percurso de cuidado no SUS.', 'pdf', 1, 'https://bvsms.saude.gov.br/bvs/publicacoes/linha_cuidado_pessoas_tea.pdf', 45, 1, 0, NOW() - INTERVAL 18 DAY),
(231, 'Atendimento Educacional Especializado para o estudante com TEA', 'Livro em PDF sobre formação, diagnóstico e práticas do AEE para estudantes com TEA.', 'Obra do eduCAPES voltada à formação continuada de profissionais da educação, com capítulos sobre conceitos, legislação e atendimento educacional especializado.', 'pdf', 6, 'https://educapes.capes.gov.br/bitstream/capes/581305/2/Atendimento%20educacional%20especializado%20para%20o%20estudante.pdf', 70, 1, 0, NOW() - INTERVAL 19 DAY),
(232, 'Estratégias de inclusão para crianças com TEA na educação infantil', 'Produto educacional com sugestões de práticas para professores.', 'Livro para professores com sugestões de práticas educacionais e uma revisão breve sobre TEA, processamento sensorial e marcos do desenvolvimento.', 'pdf', 6, 'https://educapes.capes.gov.br/bitstream/capes/743980/2/ROSILENESILVA2023PRODEDUC.pdf', 60, 1, 0, NOW() - INTERVAL 20 DAY),
(233, 'TEA: trajetórias e desafios no ensino fundamental inclusivo', 'Livro em PDF sobre inclusão escolar, políticas públicas e práticas.', 'Obra do eduCAPES sobre o contexto da educação inclusiva e do TEA, incluindo legislação e políticas públicas.', 'pdf', 6, 'https://educapes.capes.gov.br/bitstream/capes/742850/1/transtorno-do-espectro-autista-trajetorias-e-desafios-na-formacao-do-ensino-fundamental-inclusivo-em-santa-catarina.pdf', 70, 1, 0, NOW() - INTERVAL 21 DAY),
(241, 'Livro-objeto e autismo: outros caminhos para o aprendizado', 'Caderno pedagógico com atividades lúdicas e tecnologia assistiva.', 'Caderno pedagógico do Colégio Pedro II disponível no eduCAPES, com propostas lúdicas e de multiletramento para estudantes autistas.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/744891', 60, 1, 0, NOW() - INTERVAL 22 DAY),
(242, 'O TEA na educação infantil: contribuições para professores', 'Material para professores sobre TEA na educação infantil.', 'Livro digital do eduCAPES com orientações para professores que atuam na educação infantil.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/1180909', 40, 1, 0, NOW() - INTERVAL 23 DAY),
(243, 'Guia para gestores: inclusão de alunos com TEA (IFAC)', 'Guia voltado à gestão escolar para incluir estudantes com TEA.', 'Guia produzido pelo Instituto Federal do Acre e disponível no eduCAPES, com foco em gestão democrática e espaços pedagógicos.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/643139', 45, 1, 0, NOW() - INTERVAL 24 DAY),
(244, 'Oficina educativa: inclusão de estudantes com TEA na educação profissional', 'Guia didático para práticas pedagógicas na educação profissional e tecnológica.', 'Guia didático do Instituto Federal de Sergipe com práticas que favorecem a inclusão de estudantes autistas.', 'livro', 6, 'https://educapes.capes.gov.br/handle/capes/918443', 50, 1, 0, NOW() - INTERVAL 25 DAY),
(251, 'Introvertendo 119 — Hipersensibilidade e hipossensibilidade', 'Autistas falam de sons, texturas, cheiros, temperatura e estratégias.', 'Episódio feito por pessoas autistas sobre hiper e hipossensibilidade sensorial e como elas podem se manifestar no dia a dia.', 'podcast', 3, 'https://www.introvertendo.com.br/introvertendo-119-hipersensibilidade-e-hipossensibilidade/', 40, 1, 0, NOW() - INTERVAL 26 DAY),
(252, 'Introvertendo 293 — Movimentos repetitivos, stims e estereotipias', 'Conversa sobre movimentos repetitivos e suas funções.', 'Episódio em que autistas explicam o que são estereotipias e stims, para que servem e como são vividos.', 'podcast', 3, 'https://www.introvertendo.com.br/introvertendo-293-movimentos-repetitivos-stims-estereotipias-etc/', 40, 1, 0, NOW() - INTERVAL 27 DAY),
(253, 'Introvertendo 71 — Pé na estrada', 'Viagens, transportes e sensibilidade sensorial sob a ótica de autistas.', 'Episódio sobre viajar sendo autista: planejamento, ambientes cheios e questões sensoriais.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-71-pe-na-estrada/', 40, 1, 0, NOW() - INTERVAL 28 DAY),
(254, 'Introvertendo 107 — Autistas em apps de relacionamento', 'Experiências de autistas com relacionamentos e aplicativos.', 'Episódio descontraído sobre experiências, dificuldades e vivências em relacionamentos.', 'podcast', 7, 'https://www.introvertendo.com.br/introvertendo-107-autistas-em-apps-de-relacionamento/', 35, 1, 0, NOW() - INTERVAL 29 DAY),
(255, 'Introvertendo 19 — Autismo na cultura pop', 'Personagens autistas ou com traços autistas na ficção.', 'Episódio que discute representações do autismo na cultura pop e seus limites.', 'podcast', 1, 'https://www.introvertendo.com.br/podcast/introvertendo-19-autismo-cultura-pop/', 35, 1, 0, NOW() - INTERVAL 30 DAY),
(260, 'Cartilha: CIPTEA passo a passo (FADERS/RS)', 'Como solicitar a Carteira de Identificação da Pessoa com TEA no Rio Grande do Sul.', 'Cartilha da FADERS com orientações sobre a CIPTEA: o que é, quem pode solicitar, documentos e passo a passo. Confira sempre a versão mais atual no site da FADERS.', 'cartilha', 5, 'https://www.faders.rs.gov.br/upload/arquivos/202110/04093358-cartilha-ciptea-passo-a-passo.pdf', 12, 1, 0, NOW() - INTERVAL 31 DAY),
(261, 'CIPTEA no Rio Grande do Sul (página oficial da FADERS)', 'Página oficial com informações sobre a carteira no RS.', 'Página da FADERS sobre a Carteira de Identificação da Pessoa com TEA. Fonte oficial para verificar procedimento e atualizações.', 'cartilha', 5, 'https://www.faders.rs.gov.br/carteira-de-identificacao-da-pessoa-com-transtorno-do-espectro-autista-ciptea', 6, 1, 0, NOW() - INTERVAL 32 DAY),
(270, 'Rede de apoio: quem pode ajudar a família', 'Escola, saúde, assistência social, amigos e comunidade: como montar uma rede.', 'Uma rede de apoio pode incluir familiares, escola, serviços de saúde, assistência social, associações e amigos. Vale listar quais necessidades existem (cuidado, tempo, informação, descanso) e quem pode ajudar em cada uma. Pedir ajuda não é fraqueza: dividir responsabilidades protege a saúde de todos. Para informações sobre serviços públicos, procure o CRAS, a Unidade Básica de Saúde e as secretarias do seu município.', 'artigo', 9, NULL, 6, 1, 0, NOW() - INTERVAL 33 DAY),
(271, 'Cuidar de quem cuida: autocuidado de familiares', 'Pausas, descanso e apoio emocional também fazem parte do cuidado.', 'Quem cuida de uma pessoa autista pode sentir cansaço, culpa ou sobrecarga. Reservar pequenos momentos de pausa, manter vínculos sociais e buscar apoio emocional ajuda a sustentar o cuidado ao longo do tempo. Se o cansaço ou a tristeza forem intensos e constantes, procure um profissional de saúde.', 'artigo', 9, NULL, 5, 1, 0, NOW() - INTERVAL 34 DAY),
(272, 'Conversando com irmãos e familiares sobre o autismo', 'Explicações simples e honestas ajudam a família a se aproximar.', 'Crianças costumam perceber diferenças e fazem perguntas. Explicações simples, honestas e adequadas à idade, sem culpa ou comparação, ajudam. Incluir irmãos em atividades compartilhadas e reconhecer seus sentimentos também é importante.', 'artigo', 9, NULL, 5, 1, 0, NOW() - INTERVAL 35 DAY),
(273, 'Ansiedade e autismo: sinais e quando buscar ajuda', 'Mudanças inesperadas, excesso de estímulos e cobrança podem aumentar a ansiedade.', 'Algumas pessoas autistas relatam ansiedade ligada a imprevistos, ambientes intensos ou pressão social. Rotinas previsíveis, avisos antecipados, pausas e comunicação clara podem ajudar. Se a ansiedade atrapalha sono, alimentação, escola, trabalho ou bem-estar, procure um profissional de saúde.', 'artigo', 8, NULL, 6, 1, 0, NOW() - INTERVAL 36 DAY),
(274, 'Primeiros sinais: o que observar e quando conversar com o pediatra', 'Sinais de atenção no desenvolvimento e como buscar avaliação.', 'Alguns sinais podem chamar atenção no desenvolvimento, como pouca resposta ao nome, dificuldade em compartilhar interesse ou atraso na comunicação. Esses sinais, sozinhos, não confirmam o autismo. O caminho é conversar com o pediatra e procurar avaliação. Quanto antes houver acompanhamento, mais cedo apoios podem ser planejados.', 'artigo', 1, NULL, 6, 1, 0, NOW() - INTERVAL 37 DAY),
(275, 'Níveis de suporte no TEA: o que significam', 'Entenda por que se fala em níveis de suporte e como eles variam.', 'Os níveis de suporte descrevem a quantidade de apoio de que uma pessoa pode precisar. Eles não medem valor, inteligência ou potencial e podem mudar conforme a fase da vida e o contexto. Uma avaliação profissional é necessária para entender as necessidades de cada pessoa.', 'artigo', 1, NULL, 6, 1, 0, NOW() - INTERVAL 38 DAY);

-- ---------- Contas de teste ----------
INSERT INTO users (id, name, email, password_hash, role) VALUES
(1, 'Administrador Demo', 'admin@conecttea.local', '$2a$10$qBdYAQrHbdXXJ9n4aOKZAeay6EoKQeVaNb6lZPBeLIA2IWHjHKU7q', 'admin'),
(2, 'João Demo', 'demo@conecttea.local', '$2a$10$NdubMpExnXRIFJ5cT6kqW.LBnMyAJl9Vr/N89A66nFrFtTa.f9aoy', 'user'),
(3, 'Profissional Demo', 'profissional@conecttea.local', '$2a$10$1KBRXjMaQTikA0zfn4UjGOQ2j6CvdGnc82gWo39T/t8iy/4Db8SWa', 'professional');
INSERT INTO user_settings (user_id) VALUES (1), (2), (3);
