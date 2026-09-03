/*
PostgreSQL Index Lab
Este arquivo cria os índices do laboratório.

Importante para estudo:
índices aceleram leituras específicas, mas tornam escritas mais caras.
Em INSERT, UPDATE e DELETE o PostgreSQL precisa manter a tabela e todos os
índices afetados. Por isso, em projetos reais, índices devem nascer de consultas
frequentes e medidas com EXPLAIN ANALYZE, não de adivinhação.
*/

/*
1. B-Tree em price

O que faz:
- Organiza os preços em uma estrutura ordenada.

Quando melhora:
- Filtros por igualdade: price = 199.90.
- Filtros por intervalo: price BETWEEN 100 AND 500.
- Ordenação por price quando combinada com LIMIT pode ser útil.

Consultas que conseguem usar:
- WHERE price = 100
- WHERE price >= 100 AND price <= 500
- ORDER BY price ASC LIMIT 20

Consultas que não conseguem aproveitar bem:
- Filtros em outro campo, como WHERE name = 'Notebook'.
- Expressões que mudam a coluna, como WHERE price * 2 > 1000,
  a menos que exista um índice específico para essa expressão.

Vantagens:
- É o índice padrão e mais versátil do PostgreSQL.
- Excelente para intervalos.

Limitações:
- Não resolve busca textual.
- Não ajuda busca espacial.

Impacto na escrita:
- Cada alteração em price precisa atualizar este índice.

Quando vale a pena:
- Quando preço é usado com frequência em filtros, intervalos ou ordenação.
*/
CREATE INDEX IF NOT EXISTS idx_products_price_btree
ON products USING BTREE (price);

/*
2. Hash em sku

O que faz:
- Cria uma estrutura otimizada para comparação de igualdade.

Quando melhora:
- Busca exata por SKU: WHERE sku = 'SKU-000123'.

Consultas que conseguem usar:
- WHERE sku = 'SKU-000123'

Consultas que não conseguem usar:
- WHERE sku LIKE 'SKU-000%'
- ORDER BY sku
- WHERE sku > 'SKU-000123'

Vantagens:
- Didático para mostrar um índice focado em igualdade.

Limitações:
- B-Tree também resolve igualdade e costuma ser mais flexível.
- Hash não serve para ordenação nem intervalo.

Impacto na escrita:
- Todo INSERT de produto precisa inserir também uma entrada no índice hash.
- UPDATE em sku precisa atualizar o índice.

Quando vale a pena:
- Em projetos reais, use com cuidado. Para muitos casos, B-Tree é suficiente.
*/
CREATE INDEX IF NOT EXISTS idx_products_sku_hash
ON products USING HASH (sku);

/*
3. Índice composto em category_id e price

O que faz:
- Organiza primeiro por categoria e, dentro de cada categoria, por preço.

Quando melhora:
- Consultas que filtram por categoria e faixa de preço juntas.

Consultas que conseguem usar:
- WHERE category_id = 3 AND price BETWEEN 100 AND 500
- WHERE category_id = 3

Consultas que não conseguem aproveitar bem:
- WHERE price BETWEEN 100 AND 500 sem category_id.
  Como category_id é a primeira coluna, ele é a porta de entrada natural.

Vantagens:
- Evita combinar dois índices separados em muitas consultas comuns.

Limitações:
- A ordem das colunas importa.
- Pode ser redundante se a aplicação quase nunca filtra categoria com preço.

Impacto na escrita:
- INSERT e alterações em category_id ou price atualizam o índice.

Quando vale a pena:
- Quando a tela principal filtra categoria e preço com frequência.
*/
CREATE INDEX IF NOT EXISTS idx_products_category_price
ON products USING BTREE (category_id, price);

/*
4. Índice único em sku

O que faz:
- Impede SKU duplicado.

Quando melhora:
- Busca exata por SKU e validação de integridade.

Consultas que conseguem usar:
- WHERE sku = 'SKU-000123'

Consultas que não conseguem usar:
- Busca textual por nome ou descrição.
- Busca por faixa de preço.

Vantagens:
- Além de performance, protege o dado.

Limitações:
- Não permite duplicidade nem durante importações.

Impacto na escrita:
- Cada INSERT precisa verificar se o valor já existe.
- UPDATE em sku também valida unicidade.

Quando vale a pena:
- Sempre que uma regra de negócio exige valor único.
*/
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_sku_unique
ON products USING BTREE (sku);

/*
5. Índice parcial para produtos ativos

O que faz:
- Indexa apenas linhas onde active = true.

Quando melhora:
- Listagens frequentes de produtos ativos ordenados por criação.

Consultas que conseguem usar:
- WHERE active = true ORDER BY created_at DESC LIMIT 50

Consultas que não conseguem usar:
- WHERE active = false
- Consultas sem a condição active = true.

Vantagens:
- Menor que um índice completo.
- Mais barato de ler quando a aplicação quase sempre trabalha com ativos.

Limitações:
- Só ajuda consultas compatíveis com a cláusula WHERE do índice.

Impacto na escrita:
- INSERT de produto ativo entra no índice.
- UPDATE que alterna active adiciona ou remove a linha do índice.

Quando vale a pena:
- Quando a aplicação consulta muito um subconjunto previsível da tabela.
*/
CREATE INDEX IF NOT EXISTS idx_products_active_created_at_partial
ON products USING BTREE (created_at DESC)
WHERE active = TRUE;

/*
6. Full Text Search com GIN

O que faz:
- Cria um índice invertido para termos encontrados em name e description.

Quando melhora:
- Busca por palavras, variações linguísticas e combinações de termos.

Consultas que conseguem usar:
- to_tsvector('portuguese', name || ' ' || description)
  @@ websearch_to_tsquery('portuguese', 'notebook gamer')

Consultas que não conseguem usar:
- WHERE name LIKE '%notebook%'
- WHERE description ILIKE '%gamer%'
  Essas consultas usam operadores diferentes.

Vantagens:
- Muito melhor que LIKE para busca textual em massa de dados.
- Permite ranking e linguagem natural.

Limitações:
- Não substitui motores de busca dedicados em cenários muito avançados.
- A configuração de idioma influencia stemming e stop words.

Impacto na escrita:
- INSERT e UPDATE em name ou description precisam atualizar o índice GIN.

Quando vale a pena:
- Quando usuários pesquisam texto livre em campos longos.
*/
CREATE INDEX IF NOT EXISTS idx_products_full_text_gin
ON products USING GIN (
    to_tsvector('portuguese', name || ' ' || description)
);

/*
7. Índice espacial GiST em location

O que faz:
- Indexa coordenadas geográficas para buscas por distância.

Quando melhora:
- Consultas do tipo "produtos dentro de um raio".

Consultas que conseguem usar:
- WHERE ST_DWithin(location, ST_MakePoint(longitude, latitude)::geography, raio_em_metros)

Consultas que não conseguem usar:
- Filtros somente em latitude sem usar a coluna location.
- Cálculos manuais de distância que não usam operadores/funções compatíveis.

Vantagens:
- É o caminho correto para geolocalização no PostgreSQL.
- Usa PostGIS, que entende geometria/geografia.

Limitações:
- Exige extensão PostGIS.
- É preciso passar longitude e latitude na ordem correta em ST_MakePoint.

Impacto na escrita:
- INSERT e UPDATE de localização mantêm o índice espacial.

Quando vale a pena:
- Quando distância, mapa ou proximidade fazem parte do produto.
*/
CREATE INDEX IF NOT EXISTS idx_products_location_gist
ON products USING GIST (location);
