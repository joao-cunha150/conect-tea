-- Desfaz a 2ª migração da Biblioteca: remove SÓ os 13 materiais inseridos por ela (identificados pelo link).
-- Favoritos e histórico desses materiais são removidos junto (ON DELETE CASCADE).
DELETE FROM resources WHERE external_url IN (
  'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/decreto/d8368.htm',
  'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/decreto/d6949.htm',
  'https://oabrj.org.br/sites/default/files/cartilha_autismo_2.pdf',
  'https://www.mpsc.mp.br/documents/d/guest/2024-06-25_cartilha-familiares_entrelinhas-autismo_op2',
  'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/TEA-Guia-de-orientacoes-para-as-IES.pdf',
  'https://www2.uepg.br/proex/wp-content/uploads/sites/8/2025/03/Ebook-Assessoria-Autismo.pdf',
  'https://www.ifsc.usp.br/cip/wp-content/uploads/2025/04/Guia_CAUSP.pdf',
  'https://vkc.vumc.org/assets/files/resources/sexedtoolkit_port.pdf',
  'https://periodicos.fclar.unesp.br/iberoamericana/article/view/20323',
  'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/a/autismo/atencao-especializada',
  'https://www.nhs.uk/conditions/autism/',
  'https://www.cdc.gov/autism/treatment/index.html',
  'https://www.autismcentral.nhs.uk/guidance/puberty'
);
