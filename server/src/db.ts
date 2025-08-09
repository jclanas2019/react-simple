import 'dotenv/config';
import { Pool } from 'pg';
import { URL } from 'url';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no definido');
}

const appUrl = new URL(process.env.DATABASE_URL);
// admin: misma conexión pero contra la DB "postgres"
const adminUrl = new URL(appUrl.toString());
adminUrl.pathname = '/postgres';

export const adminPool = new Pool({ connectionString: adminUrl.toString() });
export const appPool = new Pool({ connectionString: appUrl.toString() });
