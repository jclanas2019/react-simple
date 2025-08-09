import { adminPool, appPool } from './db';

export async function ensureDatabaseAndSchema() {
  // 1) Crear DB si no existe
  const { rows } = await adminPool.query<{ exists: boolean }>(
    `select exists(select 1 from pg_database where datname = current_database()) as exists`
  );
  // Nota: current_database() aquí es 'postgres', así que chequeamos por nombre explícito
  const targetDbRes = await adminPool.query(
    `select $1::text as db`, [new URL(process.env.DATABASE_URL!).pathname.replace('/','')]
  );
  const targetDb = targetDbRes.rows[0].db;

  const existsRes = await adminPool.query<{ exists: boolean }>(
    `select exists(select 1 from pg_database where datname = $1) as exists`,
    [targetDb]
  );
  if (!existsRes.rows[0].exists) {
    await adminPool.query(`create database "${targetDb}"`);
    console.log(`✅ creada DB ${targetDb}`);
  }

  // 2) En la DB de app: extensión y tablas
  await appPool.query(`create extension if not exists pgcrypto;`);

  await appPool.query(`
    create table if not exists projects (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      color text,
      created_at timestamptz not null default now()
    );
  `);

  await appPool.query(`
    create table if not exists tasks (
      id uuid primary key default gen_random_uuid(),
      project_id uuid not null references projects(id) on delete cascade,
      title text not null,
      done boolean not null default false,
      due date,
      notes text,
      created_at timestamptz not null default now()
    );
  `);

  // 3) Seed mínimo si vacío
  const { rows: pcount } = await appPool.query<{ count: string }>(`select count(*) from projects`);
  if (Number(pcount[0].count) === 0) {
    await appPool.query(`
      insert into projects (name, color) values
        ('Proyecto Demo', '#2563eb'),
        ('Investigación', '#16a34a');
    `);
    await appPool.query(`
      insert into tasks (project_id, title, done)
      select id, 'Tarea de ejemplo', false from projects order by created_at asc limit 1;
    `);
    await appPool.query(`
      insert into tasks (project_id, title, done)
      select id, 'Leer documentación', true from projects order by created_at desc limit 1;
    `);
    console.log('✅ seed mínimo insertado');
  }
}
