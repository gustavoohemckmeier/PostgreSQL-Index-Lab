# PostgreSQL Index Lab

Projeto educacional para estudar índices do PostgreSQL usando uma aplicação completa de catálogo de produtos.

O foco principal é aprendizado. O código foi escrito para ser lido linha por linha por quem está estudando PostgreSQL, Node.js, Express, Prisma, React e otimização de consultas.

## Tecnologias

- PostgreSQL com PostGIS
- Node.js com Express
- Prisma ORM
- React + Vite
- Docker Compose
- JavaScript com ESModules

## Como executar

```bash
docker compose up --build
```

Depois acesse:

- Frontend: http://localhost:5173
- Backend: http://localhost:3333/api/health
- PostgreSQL: localhost:55432

O banco é criado automaticamente na primeira subida do container. Os scripts executam nesta ordem:

1. `backend/sql/schema.sql`
2. `backend/sql/indexes.sql`
3. `backend/sql/seed.sql`

Se quiser recriar o banco do zero:

```bash
docker compose down -v
docker compose up --build
```

## Comandos locais

Backend:

```bash
cd backend
npm install
npm run prisma:generate
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Arquitetura

O backend usa camadas simples:

- `routes`: define URLs da API.
- `controllers`: traduz HTTP para chamadas de serviço.
- `services`: concentra regras de uso e validações.
- `repositories`: acessa o banco com Prisma.
- `middlewares`: trata erros e rotas inexistentes.
- `database`: cria o cliente Prisma.
- `utils`: funções auxiliares pequenas.

Essa separação foi escolhida para estudo. Ela evita misturar regras HTTP, validação e SQL no mesmo arquivo.

## Índices estudados

### B-Tree

Arquivo: `backend/sql/indexes.sql`

Usado em `products.price`. É ideal para igualdade, ordenação e intervalos, como `price BETWEEN 100 AND 500`.

### Hash

Usado em `products.sku`. É útil para igualdade simples, como `sku = 'SKU-000123'`. Não ajuda em ordenação, prefixo ou intervalo.

### Composto

Usado em `(category_id, price)`. Ajuda quando a consulta filtra primeiro por categoria e depois por preço.

### Único

Usado em `sku`. Garante integridade: dois produtos não podem ter o mesmo SKU. O backend transforma a violação em mensagem amigável.

### Parcial

Usado em produtos ativos ordenados por data. O índice só guarda linhas onde `active = true`, ficando menor e mais barato de ler para essa consulta.

### Full Text Search

Usa GIN em uma expressão com `name` e `description`. A busca textual usa `websearch_to_tsquery`, não `LIKE`.

### Espacial

Usa PostGIS com coluna `location` e índice GiST. Permite buscar produtos dentro de um raio em quilômetros.

## EXPLAIN ANALYZE

A página Performance executa consultas reais com `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`.

`EXPLAIN` mostra o plano escolhido pelo PostgreSQL. `ANALYZE` executa a consulta de verdade e adiciona tempos reais. O PostgreSQL pode escolher um índice quando acredita que ele reduz o trabalho total; também pode escolher leitura sequencial quando a consulta retorna muitos registros ou quando o custo de usar o índice não compensa.

## Exemplos de consultas

```sql
SELECT * FROM products WHERE price BETWEEN 100 AND 500;
SELECT * FROM products WHERE sku = 'SKU-000123';
SELECT * FROM products WHERE category_id = 2 AND price BETWEEN 100 AND 500;
SELECT * FROM products WHERE active = true ORDER BY created_at DESC LIMIT 50;
SELECT * FROM products WHERE to_tsvector('portuguese', name || ' ' || description) @@ websearch_to_tsquery('portuguese', 'notebook gamer');
```

## Prints

Espaço reservado para prints da aplicação:

- Dashboard
- Produtos
- Categorias
- Performance dos Índices
