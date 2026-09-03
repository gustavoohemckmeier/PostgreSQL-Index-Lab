import { prisma } from '../database/prismaClient.js';

export const performanceQueries = {
  btreePriceRange: {
    title: 'B-Tree: preço entre 100 e 500',
    indexName: 'idx_products_price_btree',
    explanation:
      'Esta consulta pode usar o índice B-Tree de preço porque procura um intervalo ordenável.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, price
        FROM products
        WHERE price BETWEEN 100 AND 500
        ORDER BY price ASC
        LIMIT 100
      `);
    },
  },
  hashSku: {
    title: 'Hash: busca exata por SKU',
    indexName: 'idx_products_sku_hash',
    explanation:
      'Esta consulta demonstra igualdade exata por SKU. O índice único B-Tree também pode competir com o Hash, e isso é uma boa conversa sobre custo do planner.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, sku
        FROM products
        WHERE sku = 'SKU-050000'
      `);
    },
  },
  compositeCategoryPrice: {
    title: 'Composto: categoria e faixa de preço',
    indexName: 'idx_products_category_price',
    explanation:
      'O índice começa por category_id e depois price, por isso combina bem com filtro por categoria seguido de intervalo de preço.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, category_id, price
        FROM products
        WHERE category_id = 2 AND price BETWEEN 100 AND 800
        ORDER BY price ASC
        LIMIT 100
      `);
    },
  },
  partialActiveProducts: {
    title: 'Parcial: produtos ativos recentes',
    indexName: 'idx_products_active_created_at_partial',
    explanation:
      'O índice parcial só contém produtos ativos, então ele é pequeno e eficiente para esta listagem.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, active, created_at
        FROM products
        WHERE active = TRUE
        ORDER BY created_at DESC
        LIMIT 100
      `);
    },
  },
  fullTextSearch: {
    title: 'GIN: busca textual por notebook gamer',
    indexName: 'idx_products_full_text_gin',
    explanation:
      'A busca usa to_tsvector e websearch_to_tsquery. Ela não é LIKE; por isso consegue usar o índice GIN de texto.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, description
        FROM products
        WHERE to_tsvector('portuguese', name || ' ' || description)
          @@ websearch_to_tsquery('portuguese', 'notebook gamer')
        LIMIT 100
      `);
    },
  },
  spatialNearby: {
    title: 'GiST/PostGIS: produtos próximos',
    indexName: 'idx_products_location_gist',
    explanation:
      'ST_DWithin compara a coluna geography com um ponto de referência. Essa forma permite o uso do índice GiST espacial.',
    async run() {
      return runExplainAndCount(`
        SELECT id, name, latitude, longitude
        FROM products
        WHERE ST_DWithin(
          location,
          ST_SetSRID(ST_MakePoint(-46.633309, -23.550520), 4326)::geography,
          5000
        )
        LIMIT 100
      `);
    },
  },
};

async function runExplainAndCount(queryText) {
  /*
  As consultas de performance são textos SQL internos e fixos, não dados
  digitados pelo usuário. Usamos $queryRawUnsafe aqui porque EXPLAIN precisa
  receber a consulta inteira como comando SQL. Em endpoints com parâmetros do
  usuário, prefira sempre templates parametrizados do Prisma.
  */
  const explainRows = await prisma.$queryRawUnsafe(`
    EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
    ${queryText}
  `);

  const resultRows = await prisma.$queryRawUnsafe(queryText);
  const plan = explainRows[0]['QUERY PLAN'][0];

  return {
    rowCount: resultRows.length,
    sampleRows: resultRows.slice(0, 5),
    executionTimeMs: plan['Execution Time'],
    planningTimeMs: plan['Planning Time'],
    explain: JSON.stringify(plan, null, 2),
    simpleExplanation: buildSimplePlanExplanation(plan),
  };
}

function buildSimplePlanExplanation(plan) {
  const planText = JSON.stringify(plan);

  if (planText.includes('Index Scan') || planText.includes('Bitmap Index Scan')) {
    return 'O PostgreSQL encontrou um caminho com índice. Isso normalmente acontece quando o filtro reduz bastante o número de linhas lidas.';
  }

  if (planText.includes('Seq Scan')) {
    return 'O PostgreSQL escolheu ler a tabela sequencialmente. Isso pode acontecer quando muitos registros atendem ao filtro ou quando o custo estimado do índice não compensa.';
  }

  return 'O plano usa uma combinação de operações. Leia os nós do plano de dentro para fora para entender onde as linhas são filtradas.';
}
