-- Alta del juego Raimat Natura en la clasificación.
--
-- Sin esta fila, la política de inserción rechaza las marcas de `/raimat`.
-- Idempotente: se puede volver a ejecutar sin efecto.
insert into public.games (slug, name)
values ('raimat', 'WildKeys × Raimat Natura')
on conflict (slug) do nothing;
