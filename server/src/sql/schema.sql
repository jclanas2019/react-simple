create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  due date,
  notes text,
  created_at timestamptz not null default now()
);

-- Indices
create index if not exists idx_tasks_project on tasks(project_id);
create index if not exists idx_tasks_created on tasks(created_at desc);
