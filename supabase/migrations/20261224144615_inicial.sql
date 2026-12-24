-- Livro de receitas em família: tabelas, regras de acesso e fotos
create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  avatar jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

create table public.grupos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 1 and 60),
  criado_por uuid references public.perfis(id) on delete set null,
  criado_em timestamptz not null default now()
);

create table public.membros (
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  user_id uuid not null references public.perfis(id) on delete cascade,
  papel text not null default 'membro' check (papel in ('admin','membro')),
  entrou_em timestamptz not null default now(),
  primary key (grupo_id, user_id)
);
create index membros_user on public.membros(user_id);

-- o código fica em tabela própria: só quem é do grupo lê
create table public.convites (
  grupo_id uuid primary key references public.grupos(id) on delete cascade,
  codigo text not null unique,
  criado_em timestamptz not null default now()
);

create table public.receitas (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 120),
  categoria text not null default 'salgado' check (categoria in ('doce','salgado','bebida')),
  de_quem text not null default '' check (char_length(de_quem) <= 60),
  da_vo boolean not null default false,
  rendimento int not null default 4 check (rendimento between 1 and 500),
  unidade text not null default 'porções' check (char_length(unidade) between 1 and 30),
  minutos int check (minutos between 1 and 10000),
  ingredientes jsonb not null default '[]'::jsonb check (jsonb_typeof(ingredientes) = 'array'),
  passos jsonb not null default '[]'::jsonb check (jsonb_typeof(passos) = 'array'),
  dica text not null default '' check (char_length(dica) <= 500),
  arte text not null default 'panela',
  cor text not null default 'rosa',
  foto text,
  caderno text,
  origem_id uuid references public.receitas(id) on delete set null,
  raiz_id uuid not null,
  mudanca text not null default '' check (char_length(mudanca) <= 200),
  criado_em timestamptz not null default now(),
  mudou_em timestamptz not null default now(),
  check (pg_column_size(ingredientes) < 60000 and pg_column_size(passos) < 60000)
);
create index receitas_dono on public.receitas(dono);
create index receitas_raiz on public.receitas(raiz_id);
create index receitas_origem on public.receitas(origem_id);

create table public.receita_grupos (
  receita_id uuid not null references public.receitas(id) on delete cascade,
  grupo_id uuid not null references public.grupos(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (receita_id, grupo_id)
);
create index receita_grupos_grupo on public.receita_grupos(grupo_id, criado_em desc);

-- receitas de outras pessoas guardadas no meu livro
create table public.guardadas (
  user_id uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  receita_id uuid not null references public.receitas(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (user_id, receita_id)
);
create index guardadas_receita on public.guardadas(receita_id);

-- ---------- funções de apoio (evitam recursão entre as regras)
create function privado.sou_membro(g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membros m where m.grupo_id = g and m.user_id = (select auth.uid()));
$$;
create function privado.sou_admin(g uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membros m where m.grupo_id = g and m.user_id = (select auth.uid()) and m.papel = 'admin');
$$;
create function privado.mesmo_grupo(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.membros a join public.membros b using (grupo_id)
    where a.user_id = (select auth.uid()) and b.user_id = u);
$$;
create function privado.sou_dono(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where x.id = r and x.dono = (select auth.uid()));
$$;
create function privado.vejo_receita(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where x.id = r and x.dono = (select auth.uid()))
    or exists (select 1 from public.receita_grupos rg join public.membros m on m.grupo_id = rg.grupo_id
      where rg.receita_id = r and m.user_id = (select auth.uid()));
$$;
create function privado.vejo_foto(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where (x.foto = p or x.caderno = p)
    and (x.dono = (select auth.uid()) or exists (
      select 1 from public.receita_grupos rg join public.membros m on m.grupo_id = rg.grupo_id
      where rg.receita_id = x.id and m.user_id = (select auth.uid()))));
$$;
revoke all on all functions in schema privado from public;
grant execute on all functions in schema privado to authenticated;

-- ---------- gatilhos
create function privado.novo_usuario() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome) values (new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data->>'nome'), ''), 'Cozinheiro'), 60));
  return new;
end $$;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function privado.novo_usuario();

-- mantém a árvore coerente: raiz vem da origem, e dono e origem não mudam depois
create function privado.arruma_receita() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.origem_id is not null then
      if not privado.vejo_receita(new.origem_id) then
        raise exception 'Receita de origem não encontrada' using errcode = '42501';
      end if;
      select x.raiz_id into new.raiz_id from public.receitas x where x.id = new.origem_id;
    else
      new.raiz_id := new.id;
    end if;
  else
    new.dono := old.dono; new.raiz_id := old.raiz_id; new.criado_em := old.criado_em;
    if new.origem_id is distinct from old.origem_id and new.origem_id is not null then
      new.origem_id := old.origem_id;
    end if;
    new.mudou_em := now();
  end if;
  -- só aceita fotos da pasta de quem é dono, ou a mesma foto da receita de origem
  if new.foto is not null and split_part(new.foto, '/', 1) <> new.dono::text
     and not (tg_op = 'UPDATE' and new.foto is not distinct from old.foto) then
    raise exception 'Foto inválida' using errcode = '42501';
  end if;
  if new.caderno is not null and split_part(new.caderno, '/', 1) <> new.dono::text
     and not (tg_op = 'UPDATE' and new.caderno is not distinct from old.caderno) then
    raise exception 'Foto inválida' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger arruma_receita before insert or update on public.receitas
  for each row execute function privado.arruma_receita();

-- quem sai do grupo leva junto as receitas que tinha compartilhado; se era o último admin, o mais antigo assume
create function privado.saiu_do_grupo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.receita_grupos rg using public.receitas r
    where rg.receita_id = r.id and rg.grupo_id = old.grupo_id and r.dono = old.user_id;
  if not exists (select 1 from public.membros where grupo_id = old.grupo_id) then
    delete from public.grupos where id = old.grupo_id;
  elsif not exists (select 1 from public.membros where grupo_id = old.grupo_id and papel = 'admin') then
    update public.membros set papel = 'admin' where grupo_id = old.grupo_id and user_id =
      (select user_id from public.membros where grupo_id = old.grupo_id order by entrou_em, user_id limit 1);
  end if;
  return old;
end $$;
create trigger saiu_do_grupo after delete on public.membros
  for each row execute function privado.saiu_do_grupo();

-- ---------- ações do app
create function privado.gera_codigo() returns text
language sql volatile set search_path = '' as $$
  -- 10 letras sem as que confundem: cerca de 46 bits
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(b, i) % 31), 1), '')
  from (select extensions.gen_random_bytes(10) as b) s, generate_series(0, 9) i;
$$;

create function public.criar_grupo(nome text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid; eu uuid := auth.uid();
begin
  if eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  if (select count(*) from public.membros where user_id = eu) >= 30 then
    raise exception 'Você já está em muitos grupos';
  end if;
  insert into public.grupos (nome, criado_por) values (btrim(criar_grupo.nome), eu) returning id into g;
  insert into public.membros (grupo_id, user_id, papel) values (g, eu, 'admin');
  insert into public.convites (grupo_id, codigo) values (g, privado.gera_codigo());
  return g;
end $$;

create function public.ver_convite(codigo text) returns table (grupo text, pessoas int)
language sql stable security definer set search_path = '' as $$
  select g.nome, (select count(*)::int from public.membros m where m.grupo_id = g.id)
  from public.convites c join public.grupos g on g.id = c.grupo_id
  where c.codigo = upper(regexp_replace(ver_convite.codigo, '[^A-Za-z0-9]', '', 'g'));
$$;

create function public.entrar_no_grupo(codigo text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g uuid; eu uuid := auth.uid();
begin
  if eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  select c.grupo_id into g from public.convites c
    where c.codigo = upper(regexp_replace(entrar_no_grupo.codigo, '[^A-Za-z0-9]', '', 'g'));
  if g is null then raise exception 'Convite não encontrado' using errcode = 'P0002'; end if;
  insert into public.membros (grupo_id, user_id) values (g, eu) on conflict do nothing;
  return g;
end $$;

create function public.trocar_convite(grupo uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare c text := privado.gera_codigo();
begin
  if not privado.sou_admin(grupo) then raise exception 'Só quem administra pode trocar' using errcode = '42501'; end if;
  update public.convites set codigo = c, criado_em = now() where grupo_id = grupo;
  return c;
end $$;

revoke all on function public.criar_grupo(text), public.ver_convite(text), public.entrar_no_grupo(text), public.trocar_convite(uuid) from public, anon;
grant execute on function public.criar_grupo(text), public.entrar_no_grupo(text), public.trocar_convite(uuid) to authenticated;
grant execute on function public.ver_convite(text) to anon, authenticated;
revoke all on function privado.gera_codigo(), privado.novo_usuario(), privado.arruma_receita(), privado.saiu_do_grupo() from public, authenticated;

-- ---------- regras de acesso
alter table public.perfis enable row level security;
alter table public.grupos enable row level security;
alter table public.membros enable row level security;
alter table public.convites enable row level security;
alter table public.receitas enable row level security;
alter table public.receita_grupos enable row level security;
alter table public.guardadas enable row level security;

revoke all on public.perfis, public.grupos, public.membros, public.convites, public.receitas, public.receita_grupos, public.guardadas from anon, authenticated;
grant select on public.perfis, public.grupos, public.membros, public.convites, public.receitas, public.receita_grupos, public.guardadas to authenticated;
grant update (nome, avatar) on public.perfis to authenticated;
grant update (nome) on public.grupos to authenticated;
grant delete on public.membros to authenticated;
grant insert, update, delete on public.receitas to authenticated;
grant insert, delete on public.receita_grupos, public.guardadas to authenticated;

create policy perfis_ver on public.perfis for select to authenticated using (id = (select auth.uid()) or privado.mesmo_grupo(id));
create policy perfis_mudar on public.perfis for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy grupos_ver on public.grupos for select to authenticated using (privado.sou_membro(id));
create policy grupos_mudar on public.grupos for update to authenticated using (privado.sou_admin(id)) with check (privado.sou_admin(id));
create policy membros_ver on public.membros for select to authenticated using (privado.sou_membro(grupo_id));
create policy membros_sair on public.membros for delete to authenticated using (user_id = (select auth.uid()) or privado.sou_admin(grupo_id));
create policy convites_ver on public.convites for select to authenticated using (privado.sou_membro(grupo_id));
create policy receitas_ver on public.receitas for select to authenticated using (dono = (select auth.uid()) or privado.vejo_receita(id));
create policy receitas_criar on public.receitas for insert to authenticated with check (dono = (select auth.uid()));
create policy receitas_mudar on public.receitas for update to authenticated using (dono = (select auth.uid())) with check (dono = (select auth.uid()));
create policy receitas_apagar on public.receitas for delete to authenticated using (dono = (select auth.uid()));
create policy rg_ver on public.receita_grupos for select to authenticated using (privado.sou_membro(grupo_id));
create policy rg_criar on public.receita_grupos for insert to authenticated with check (privado.sou_dono(receita_id) and privado.sou_membro(grupo_id));
create policy rg_apagar on public.receita_grupos for delete to authenticated using (privado.sou_dono(receita_id) or privado.sou_admin(grupo_id));
create policy guardadas_ver on public.guardadas for select to authenticated using (user_id = (select auth.uid()));
create policy guardadas_criar on public.guardadas for insert to authenticated with check (user_id = (select auth.uid()) and privado.vejo_receita(receita_id));
create policy guardadas_apagar on public.guardadas for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- fotos (pasta = id de quem enviou)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 3145728, array['image/jpeg','image/webp','image/png']) on conflict (id) do nothing;
create policy fotos_ver on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and ((storage.foldername(name))[1] = (select auth.uid())::text or privado.vejo_foto(name)));
create policy fotos_enviar on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
