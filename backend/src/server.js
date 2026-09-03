import dotenv from 'dotenv';
import app from './app.js';

dotenv.config();

const port = Number(process.env.PORT || 3333);

app.listen(port, () => {
  console.log(`PostgreSQL Index Lab API running on port ${port}`);
});
