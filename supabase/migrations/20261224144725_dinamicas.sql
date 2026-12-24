-- Dinâmicas da família: Panela da vez, Saiu do forno, Pede pra vó, Quem leva o quê e Segredo de família

-- nome que vem do Google ou da Apple
create or replace function privado.novo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.perfis (id, nome) values (new.id,
    left(coalesce(nullif(btrim(m->>'nome'), ''), nullif(btrim(m->>'given_name'), ''),
      nullif(split_part(btrim(coalesce(m->>'full_name', m->>'name', '')), ' ', 1), ''), 'Cozinheiro'), 60));
  return new;
end $$;

-- ---------- Pede pra vó: pedido por texto, resposta por áudio
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  de uuid default auth.uid() references public.perfis(id) on delete set null,
  para uuid references public.perfis(id) on delete set null,
  para_nome text not null check (char_length(btrim(para_nome)) between 1 and 60),
  texto text not null check (char_length(btrim(texto)) between 1 and 300),
  audio text,
  segundos int check (segundos between 0 and 3600),
  resposta text not null default '' check (char_length(resposta) <= 4000),
  respondido_por uuid references public.perfis(id) on delete set null,
  respondido_em timestamptz,
  criado_em timestamptz not null default now()
);
create index pedidos_grupo on public.pedidos(grupo_id, criado_em desc);
alter table public.receitas add column pedido_id uuid references public.pedidos(id) on delete set null;

-- ---------- Segredo de família: o ingrediente fica fora da receita, só a família do segredo lê
create table public.segredos (
  receita_id uuid primary key references public.receitas(id) on delete cascade,
  grupo_id uuid references public.grupos(id) on delete set null,
  ingrediente jsonb not null check (jsonb_typeof(ingrediente) = 'object' and pg_column_size(ingrediente) < 2000)
);

-- ---------- Panela da vez
create table public.panelas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  receita_id uuid references public.receitas(id) on delete set null,
  titulo text not null,
  escolhida_por uuid references public.perfis(id) on delete set null,
  ate date not null,
  criado_em timestamptz not null default now()
);
create index panelas_grupo on public.panelas(grupo_id, criado_em desc);

-- ---------- Saiu do forno: quem fez, com foto e recado
create table public.feitos (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  receita_id uuid references public.receitas(id) on delete set null,
  panela_id uuid references public.panelas(id) on delete set null,
  titulo text not null check (char_length(titulo) between 1 and 120),
  quem uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  foto text,
  recado text not null default '' check (char_length(recado) <= 200),
  criado_em timestamptz not null default now()
);
create index feitos_grupo on public.feitos(grupo_id, criado_em desc);
create table public.curtidas (
  feito_id uuid not null references public.feitos(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  primary key (feito_id, user_id)
);

-- ---------- Quem leva o quê
create table public.encontros (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 80),
  quando timestamptz not null,
  onde text not null default '' check (char_length(onde) <= 120),
  pessoas int not null default 8 check (pessoas between 1 and 500),
  criado_por uuid default auth.uid() references public.perfis(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index encontros_grupo on public.encontros(grupo_id, quando);
create table public.pratos (
  id uuid primary key default gen_random_uuid(),
  encontro_id uuid not null references public.encontros(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 80),
  receita_id uuid references public.receitas(id) on delete set null,
  quem uuid references public.perfis(id) on delete set null,
  criado_por uuid default auth.uid() references public.perfis(id) on delete set null,
  criado_em timestamptz not null default now()
);
create index pratos_encontro on public.pratos(encontro_id);

-- ---------- leituras com IA por dia, para o gasto não fugir
create table public.leituras (
  user_id uuid not null references public.perfis(id) on delete cascade,
  dia date not null default current_date,
  vezes int not null default 1,
  primary key (user_id, dia)
);

-- ---------- funções de apoio
create function privado.grupo_do_feito(f uuid) returns uuid
language sql stable security definer set search_path = '' as $$ select grupo_id from public.feitos where id = f; $$;
create function privado.grupo_do_encontro(e uuid) returns uuid
language sql stable security definer set search_path = '' as $$ select grupo_id from public.encontros where id = e; $$;
create function privado.grupo_do_pedido(p uuid) returns uuid
language sql stable security definer set search_path = '' as $$ select grupo_id from public.pedidos where id = p; $$;
create function privado.no_grupo(u uuid, g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membros where user_id = u and grupo_id = g);
$$;
-- a vez é de quem nunca escolheu ou escolheu há mais tempo
create function privado.vez(g uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.user_id from public.membros m
  left join lateral (select max(p.criado_em) as ultima from public.panelas p
    where p.grupo_id = g and p.escolhida_por = m.user_id) u on true
  where m.grupo_id = g order by u.ultima nulls first, m.entrou_em, m.user_id limit 1;
$$;

-- a foto do caderno mostra o ingrediente secreto, então só a família do segredo vê; feitos também têm foto
create or replace function privado.vejo_foto(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where x.foto = p and privado.vejo_receita(x.id))
    or exists (select 1 from public.receitas x left join public.segredos s on s.receita_id = x.id
      where x.caderno = p and privado.vejo_receita(x.id)
      and (x.dono = (select auth.uid()) or s.receita_id is null or privado.sou_membro(s.grupo_id)))
    or exists (select 1 from public.feitos f where f.foto = p and privado.sou_membro(f.grupo_id));
$$;
create function privado.ouco_audio(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.pedidos x where x.audio = p and privado.sou_membro(x.grupo_id));
$$;

revoke all on function privado.grupo_do_feito(uuid), privado.grupo_do_encontro(uuid), privado.grupo_do_pedido(uuid),
  privado.no_grupo(uuid, uuid), privado.vez(uuid), privado.ouco_audio(text) from public;
grant execute on function privado.grupo_do_feito(uuid), privado.grupo_do_encontro(uuid), privado.grupo_do_pedido(uuid),
  privado.no_grupo(uuid, uuid), privado.ouco_audio(text) to authenticated;

-- foto e pedido de origem só valem se forem meus ou da minha família
create function privado.arruma_feito() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.foto is not null and split_part(new.foto, '/', 1) <> new.quem::text then
    raise exception 'Foto inválida' using errcode = '42501';
  end if;
  if new.receita_id is not null and not privado.vejo_receita(new.receita_id) then
    raise exception 'Receita não encontrada' using errcode = '42501';
  end if;
  if new.panela_id is not null and not exists (select 1 from public.panelas p where p.id = new.panela_id and p.grupo_id = new.grupo_id) then
    raise exception 'Panela não encontrada' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger arruma_feito before insert on public.feitos for each row execute function privado.arruma_feito();

create function privado.confere_pedido() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.pedido_id is not null and (tg_op = 'INSERT' or new.pedido_id is distinct from old.pedido_id)
     and not coalesce(privado.sou_membro(privado.grupo_do_pedido(new.pedido_id)), false) then
    raise exception 'Pedido não encontrado' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger confere_pedido before insert or update on public.receitas for each row execute function privado.confere_pedido();
revoke all on function privado.arruma_feito(), privado.confere_pedido() from public;

-- ---------- ações do app
create function public.vez_da_panela(grupo uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select case when privado.sou_membro(grupo) then privado.vez(grupo) end;
$$;

create function public.escolher_panela(grupo uuid, receita uuid, dias int default 7) returns uuid
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); nova uuid;
begin
  if not privado.sou_membro(grupo) then raise exception 'Grupo não encontrado' using errcode = '42501'; end if;
  perform 1 from public.grupos g where g.id = grupo for update;
  if exists (select 1 from public.panelas p where p.grupo_id = grupo and p.ate >= current_date) then
    raise exception 'Já tem uma panela no fogo';
  end if;
  if privado.vez(grupo) <> eu and not privado.sou_admin(grupo) then raise exception 'Ainda não é a sua vez' using errcode = '42501'; end if;
  if not exists (select 1 from public.receita_grupos rg where rg.receita_id = receita and rg.grupo_id = grupo) then
    raise exception 'Compartilhe a receita com o grupo antes';
  end if;
  insert into public.panelas (grupo_id, receita_id, titulo, escolhida_por, ate)
    select grupo, r.id, r.titulo, eu, current_date + greatest(1, least(dias, 30)) from public.receitas r where r.id = receita
    returning id into nova;
  return nova;
end $$;

create function public.responder_pedido(pedido uuid, audio text, segundos int, resposta text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if not coalesce(privado.sou_membro(privado.grupo_do_pedido(pedido)), false) then
    raise exception 'Pedido não encontrado' using errcode = '42501';
  end if;
  if audio is not null and split_part(audio, '/', 1) <> eu::text then raise exception 'Áudio inválido' using errcode = '42501'; end if;
  if audio is null and btrim(coalesce(resposta, '')) = '' then raise exception 'Grave ou escreva a resposta'; end if;
  update public.pedidos p set audio = responder_pedido.audio, segundos = responder_pedido.segundos,
    resposta = coalesce(btrim(responder_pedido.resposta), ''), respondido_por = eu, respondido_em = now()
    where p.id = pedido and (p.respondido_em is null or p.respondido_por = eu);
  if not found then raise exception 'Esse pedido já foi respondido'; end if;
end $$;

create function public.levar_prato(prato uuid, levo boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if not coalesce(privado.sou_membro((select privado.grupo_do_encontro(p.encontro_id) from public.pratos p where p.id = prato)), false) then
    raise exception 'Prato não encontrado' using errcode = '42501';
  end if;
  if levo then
    update public.pratos set quem = eu where id = prato and (quem is null or quem = eu);
    if not found then raise exception 'Alguém já vai levar esse prato'; end if;
  else
    update public.pratos set quem = null where id = prato and quem = eu;
  end if;
end $$;

create function public.usar_ia() returns int
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); n int;
begin
  if eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  insert into public.leituras (user_id) values (eu)
    on conflict (user_id, dia) do update set vezes = public.leituras.vezes + 1 returning vezes into n;
  if n > 20 then raise exception 'Você já usou as 20 leituras de hoje' using errcode = 'P0003'; end if;
  return n;
end $$;

revoke all on function public.vez_da_panela(uuid), public.escolher_panela(uuid, uuid, int), public.responder_pedido(uuid, text, int, text),
  public.levar_prato(uuid, boolean), public.usar_ia() from public, anon;
grant execute on function public.vez_da_panela(uuid), public.escolher_panela(uuid, uuid, int), public.responder_pedido(uuid, text, int, text),
  public.levar_prato(uuid, boolean), public.usar_ia() to authenticated;

-- ---------- regras de acesso
alter table public.pedidos enable row level security;
alter table public.segredos enable row level security;
alter table public.panelas enable row level security;
alter table public.feitos enable row level security;
alter table public.curtidas enable row level security;
alter table public.encontros enable row level security;
alter table public.pratos enable row level security;
alter table public.leituras enable row level security;
revoke all on public.pedidos, public.segredos, public.panelas, public.feitos, public.curtidas, public.encontros, public.pratos, public.leituras from anon, authenticated;
grant select on public.pedidos, public.segredos, public.panelas, public.feitos, public.curtidas, public.encontros, public.pratos to authenticated;
grant insert (id, grupo_id, para, para_nome, texto), delete on public.pedidos to authenticated;
grant insert, update, delete on public.segredos to authenticated;
grant delete on public.panelas to authenticated;
grant insert (id, grupo_id, receita_id, panela_id, titulo, foto, recado), delete on public.feitos to authenticated;
grant insert (feito_id), delete on public.curtidas to authenticated;
grant insert (id, grupo_id, titulo, quando, onde, pessoas), update (titulo, quando, onde, pessoas), delete on public.encontros to authenticated;
grant insert (id, encontro_id, nome, receita_id), delete on public.pratos to authenticated;

create policy pedidos_ver on public.pedidos for select to authenticated using (privado.sou_membro(grupo_id));
create policy pedidos_criar on public.pedidos for insert to authenticated with check (de = (select auth.uid()) and privado.sou_membro(grupo_id) and (para is null or privado.no_grupo(para, grupo_id)));
create policy pedidos_apagar on public.pedidos for delete to authenticated using (de = (select auth.uid()) or respondido_por = (select auth.uid()) or privado.sou_admin(grupo_id));

create policy segredos_ver on public.segredos for select to authenticated using (privado.sou_dono(receita_id) or (privado.sou_membro(grupo_id) and privado.vejo_receita(receita_id)));
create policy segredos_criar on public.segredos for insert to authenticated with check (privado.sou_dono(receita_id) and (grupo_id is null or privado.sou_membro(grupo_id)));
create policy segredos_mudar on public.segredos for update to authenticated using (privado.sou_dono(receita_id)) with check (privado.sou_dono(receita_id) and (grupo_id is null or privado.sou_membro(grupo_id)));
create policy segredos_apagar on public.segredos for delete to authenticated using (privado.sou_dono(receita_id));

create policy panelas_ver on public.panelas for select to authenticated using (privado.sou_membro(grupo_id));
create policy panelas_apagar on public.panelas for delete to authenticated using (privado.sou_membro(grupo_id) and (escolhida_por = (select auth.uid()) or privado.sou_admin(grupo_id)));

create policy feitos_ver on public.feitos for select to authenticated using (privado.sou_membro(grupo_id));
create policy feitos_criar on public.feitos for insert to authenticated with check (quem = (select auth.uid()) and privado.sou_membro(grupo_id));
create policy feitos_apagar on public.feitos for delete to authenticated using (quem = (select auth.uid()) or privado.sou_admin(grupo_id));
create policy curtidas_ver on public.curtidas for select to authenticated using (privado.sou_membro(privado.grupo_do_feito(feito_id)));
create policy curtidas_criar on public.curtidas for insert to authenticated with check (user_id = (select auth.uid()) and privado.sou_membro(privado.grupo_do_feito(feito_id)));
create policy curtidas_apagar on public.curtidas for delete to authenticated using (user_id = (select auth.uid()));

create policy encontros_ver on public.encontros for select to authenticated using (privado.sou_membro(grupo_id));
create policy encontros_criar on public.encontros for insert to authenticated with check (criado_por = (select auth.uid()) and privado.sou_membro(grupo_id));
create policy encontros_mudar on public.encontros for update to authenticated using (criado_por = (select auth.uid()) or privado.sou_admin(grupo_id)) with check (privado.sou_membro(grupo_id));
create policy encontros_apagar on public.encontros for delete to authenticated using (criado_por = (select auth.uid()) or privado.sou_admin(grupo_id));
create policy pratos_ver on public.pratos for select to authenticated using (privado.sou_membro(privado.grupo_do_encontro(encontro_id)));
create policy pratos_criar on public.pratos for insert to authenticated with check (privado.sou_membro(privado.grupo_do_encontro(encontro_id)) and (receita_id is null or privado.vejo_receita(receita_id)));
create policy pratos_apagar on public.pratos for delete to authenticated using (criado_por = (select auth.uid()) or privado.sou_admin(privado.grupo_do_encontro(encontro_id)));

-- ---------- áudios (pasta = id de quem gravou)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('audios', 'audios', false, 10485760, array['audio/mp4','audio/m4a','audio/x-m4a','audio/aac','audio/webm','audio/mpeg']) on conflict (id) do nothing;
create policy audios_ouvir on storage.objects for select to authenticated
  using (bucket_id = 'audios' and ((storage.foldername(name))[1] = (select auth.uid())::text or privado.ouco_audio(name)));
create policy audios_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'audios' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy audios_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'audios' and (storage.foldername(name))[1] = (select auth.uid())::text);
