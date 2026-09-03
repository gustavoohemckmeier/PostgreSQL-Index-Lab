import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import categoryRoutes from './routes/categoryRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import performanceRoutes from './routes/performanceRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok', project: 'PostgreSQL Index Lab' });
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/performance', performanceRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
