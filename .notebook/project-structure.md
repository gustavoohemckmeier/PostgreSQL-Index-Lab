# Project Structure
> Full-stack lab layout and data flow

Entry: `docker-compose.yml`

Database: `backend/sql/schema.sql` → `backend/sql/indexes.sql` → `backend/sql/seed.sql`
- PostGIS image initializes schema, indexes, 100k-row seed
- Index explanations live in `backend/sql/indexes.sql`

Backend: `backend/src/app.js`
- routes → controllers → services → repositories → Prisma
- CRUD uses Prisma models in `backend/prisma/schema.prisma`
- PostGIS `location` updated with raw SQL in `backend/src/repositories/productRepository.js:updateProductLocation()`
- Performance scenarios in `backend/src/repositories/performanceRepository.js`

Frontend: `frontend/src/App.jsx`
- local page state, no router dependency
- pages call API modules in `frontend/src/services`

Updated: 2026-08-05
