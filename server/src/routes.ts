import { Router } from 'express';
import { z } from 'zod';
import { appPool as pool } from './db';

export const router = Router();

/* ----------------------------- helpers ----------------------------- */

function ok<T>(res: any, data: T, status = 200) {
  return res.status(status).json(data);
}
function bad(res: any, message = 'bad_request') {
  return res.status(400).json({ error: message });
}

/* ------------------------------ health ----------------------------- */

router.get('/health', async (_req, res) => {
  try {
    await pool.query('select 1');
    return ok(res, { ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false });
  }
});

/* -------------------------------- KPIs ----------------------------- */

router.get('/kpis', async (_req, res, next) => {
  try {
    const [{ count: projects }] = (await pool.query(`select count(*)::int from projects`)).rows as any;
    const [{ count: tasks }]    = (await pool.query(`select count(*)::int from tasks`)).rows as any;
    const [{ count: open }]     = (await pool.query(`select count(*)::int from tasks where not done`)).rows as any;
    const [{ count: done }]     = (await pool.query(`select count(*)::int from tasks where done`)).rows as any;
    return ok(res, { projects, tasks, open, done });
  } catch (e) { next(e); }
});

/* -------------------------- activity (chart) ------------------------ */
/* Devuelve series creadas/completadas por día para los últimos N días */

router.get('/activity', async (req, res, next) => {
  try {
    const q = z.object({ days: z.coerce.number().int().min(1).max(60).default(14) }).parse(req.query);
    const { days } = q;

    const created = await pool.query(
      `select to_char(date_trunc('day', created_at),'YYYY-MM-DD') as day, count(*)::int as c
         from tasks
        where created_at >= now() - ($1 || ' days')::interval
        group by 1
        order by 1`,
      [days]
    );

    const completed = await pool.query(
      `select to_char(date_trunc('day', created_at),'YYYY-MM-DD') as day, count(*)::int as c
         from tasks
        where done = true
          and created_at >= now() - ($1 || ' days')::interval
        group by 1
        order by 1`,
      [days]
    );

    const daysArr: string[] = (() => {
      const out: string[] = [];
      const today = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        out.push(d.toISOString().slice(0, 10));
      }
      return out;
    })();

    const m1 = new Map(created.rows.map((r: any) => [r.day, r.c]));
    const m2 = new Map(completed.rows.map((r: any) => [r.day, r.c]));

    return ok(res, {
      days: daysArr,
      created: daysArr.map(d => m1.get(d) ?? 0),
      completed: daysArr.map(d => m2.get(d) ?? 0),
    });
  } catch (e) { next(e); }
});

/* ------------------------ by-project (bars) ------------------------ */

router.get('/by-project', async (_req, res, next) => {
  try {
    const q = await pool.query(
      `select p.name, count(t.*)::int as value
         from projects p
    left join tasks t on t.project_id = p.id
     group by p.id, p.name
     order by p.created_at asc`
    );
    return ok(res, q.rows);
  } catch (e) { next(e); }
});

/* =============================== CRUD ============================== */
/* ----------------------------- Projects ---------------------------- */

const projectCreateSchema = z.object({
  name: z.string().min(1).max(200),
  color: z.string().min(1).max(20).optional().nullable(),
});

router.get('/projects', async (_req, res, next) => {
  try {
    const r = await pool.query(
      `select id, name, color, created_at
         from projects
     order by created_at desc`
    );
    return ok(res, r.rows);
  } catch (e) { next(e); }
});

router.post('/projects', async (req, res, next) => {
  try {
    const body = projectCreateSchema.parse(req.body);
    const r = await pool.query(
      `insert into projects (name, color)
           values ($1, $2)
        returning id, name, color, created_at`,
      [body.name.trim(), body.color ?? null]
    );
    return ok(res, r.rows[0], 201);
  } catch (e) {
    if (e instanceof z.ZodError) return bad(res, e.errors.map(er => er.message).join(', '));
    next(e);
  }
});

router.delete('/projects/:id', async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const r = await pool.query(
      `delete from projects where id = $1 returning id`,
      [id]
    );
    if (r.rowCount === 0) return res.status(404).json({ error: 'not_found' });
    return ok(res, { deleted: id });
  } catch (e) {
    if (e instanceof z.ZodError) return bad(res, 'invalid_id');
    next(e);
  }
});

/* ------------------------------ Tasks ------------------------------ */

const taskCreateSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1).max(300),
  due: z.string().date().optional().nullable().or(z.literal('')).transform(v => v || null),
  notes: z.string().max(1000).optional().nullable(),
});

const taskUpdateSchema = z.object({
  title: z.string().min(1).max(300).optional(),
  done: z.boolean().optional(),
  due: z.string().date().optional().nullable().or(z.literal('')).transform(v => v || null),
  notes: z.string().max(1000).optional().nullable(),
}).refine(obj => Object.keys(obj).length > 0, { message: 'payload vacío' });

router.get('/tasks', async (req, res, next) => {
  try {
    const q = z.object({ project_id: z.string().uuid().optional() }).parse(req.query);
    const hasFilter = !!q.project_id;
    const r = await pool.query(
      `select id, project_id, title, done, due, notes, created_at
         from tasks
        ${hasFilter ? 'where project_id = $1' : ''}
     order by created_at desc`,
      hasFilter ? [q.project_id] : []
    );
    return ok(res, r.rows);
  } catch (e) { next(e); }
});

router.post('/tasks', async (req, res, next) => {
  try {
    const body = taskCreateSchema.parse(req.body);
    const r = await pool.query(
      `insert into tasks (project_id, title, due, notes)
           values ($1, $2, $3, $4)
        returning id, project_id, title, done, due, notes, created_at`,
      [body.projectId, body.title.trim(), body.due ?? null, body.notes ?? null]
    );
    return ok(res, r.rows[0], 201);
  } catch (e) {
    if (e instanceof z.ZodError) return bad(res, e.errors.map(er => er.message).join(', '));
    next(e);
  }
});

router.patch('/tasks/:id', async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const body = taskUpdateSchema.parse(req.body);

    // Construir SET dinámico y valores
    const sets: string[] = [];
    const vals: any[] = [];
    let i = 1;
    if (body.title !== undefined) { sets.push(`title = $${i++}`); vals.push(body.title.trim()); }
    if (body.done !== undefined)  { sets.push(`done = $${i++}`);  vals.push(body.done); }
    if (body.due !== undefined)   { sets.push(`due = $${i++}`);   vals.push(body.due); }
    if (body.notes !== undefined) { sets.push(`notes = $${i++}`); vals.push(body.notes); }

    const r = await pool.query(
      `update tasks set ${sets.join(', ')}
        where id = $${i}
    returning id, project_id, title, done, due, notes, created_at`,
      [...vals, id]
    );
    if (r.rowCount === 0) return res.status(404).json({ error: 'not_found' });
    return ok(res, r.rows[0]);
  } catch (e) {
    if (e instanceof z.ZodError) return bad(res, e.errors.map(er => er.message).join(', '));
    next(e);
  }
});

router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const r = await pool.query(`delete from tasks where id = $1 returning id`, [id]);
    if (r.rowCount === 0) return res.status(404).json({ error: 'not_found' });
    return ok(res, { deleted: id });
  } catch (e) {
    if (e instanceof z.ZodError) return bad(res, 'invalid_id');
    next(e);
  }
});

/* ----------------------------- fallback ---------------------------- */

router.use((req, res) => res.status(404).json({ error: 'not_found' }));

export default router;
