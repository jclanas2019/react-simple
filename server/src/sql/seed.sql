insert into projects (id, name, color) values
  (gen_random_uuid(),'Proyecto Demo','#2563eb'),
  (gen_random_uuid(),'Investigación','#16a34a');

insert into tasks (project_id, title, done)
select p.id, 'Tarea de ejemplo', false from projects p limit 1;

insert into tasks (project_id, title, done)
select p.id, 'Leer documentación', true from projects p order by created_at asc limit 1;
