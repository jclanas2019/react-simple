import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { router } from './routes';
import { ensureDatabaseAndSchema } from './ensure';

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', router);

// Error handler simple
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error' });
});

const port = Number(process.env.PORT ?? 4000);

(async () => {
  try {
    await ensureDatabaseAndSchema();
    app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
  } catch (e) {
    console.error('❌ init error', e);
    process.exit(1);
  }
})();
