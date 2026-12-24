-- Receita pública, perfil de cada pessoa, comentários no feed, denúncia e bloqueio

alter table public.receitas add column publica boolean not null default false;
create index receitas_publicas on public.receitas(criado_em desc) where publica;

-- ---------- bloqueio e denúncia
create table public.bloqueios (
  quem uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  alvo uuid not null references public.perfis(id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (quem, alvo), check (quem <> alvo)
);
create index bloqueios_alvo on public.bloqueios(alvo);
create table public.denuncias (
  id uuid primary key default gen_random_uuid(),
  quem uuid default auth.uid() references public.perfis(id) on delete set null,
  tipo text not null check (tipo in ('receita', 'feito', 'comentario', 'pessoa')),
  alvo uuid not null,
  motivo text not null default '' check (char_length(motivo) <= 300),
  criado_em timestamptz not null default now(),
  unique (quem, tipo, alvo)
);

-- ---------- comentários do feed
create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  feito_id uuid not null references public.feitos(id) on delete cascade,
  quem uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 500),
  criado_em timestamptz not null default now()
);
create index comentarios_feito on public.comentarios(feito_id, criado_em);
create index comentarios_quem on public.comentarios(quem);

-- ---------- quem vê o quê
create function privado.bloqueado(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bloqueios b where (b.quem = (select auth.uid()) and b.alvo = u) or (b.quem = u and b.alvo = (select auth.uid())));
$$;
-- minha ou de um grupo meu
create function privado.receita_de_casa(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where x.id = r and x.dono = (select auth.uid()))
    or exists (select 1 from public.receita_grupos rg join public.membros m on m.grupo_id = rg.grupo_id
      where rg.receita_id = r and m.user_id = (select auth.uid()));
$$;
create function privado.receita_publica(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and exists (select 1 from public.receitas x where x.id = r and x.publica and not privado.bloqueado(x.dono));
$$;
-- o livro carrega o que é de casa e as públicas que a pessoa guardou; as outras públicas só vêm pela busca e pelo perfil
create or replace function privado.vejo_receita(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select privado.receita_de_casa(r) or (privado.receita_publica(r)
    and exists (select 1 from public.guardadas g where g.receita_id = r and g.user_id = (select auth.uid())));
$$;
create function privado.posso_ver_receita(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$ select privado.receita_de_casa(r) or privado.receita_publica(r); $$;
create function privado.vejo_pessoa(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select u = (select auth.uid()) or privado.mesmo_grupo(u)
    or exists (select 1 from public.bloqueios b where b.quem = (select auth.uid()) and b.alvo = u)
    or exists (select 1 from public.guardadas g join public.receitas x on x.id = g.receita_id
      where g.user_id = (select auth.uid()) and x.dono = u and x.publica);
$$;
-- a página do caderno nunca é pública
create or replace function privado.vejo_foto(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.receitas x where x.foto = p and privado.posso_ver_receita(x.id))
    or exists (select 1 from public.receitas x left join public.segredos s on s.receita_id = x.id
      where x.caderno = p and privado.receita_de_casa(x.id)
      and (x.dono = (select auth.uid()) or s.receita_id is null or privado.sou_membro(s.grupo_id)))
    or exists (select 1 from public.feitos f where f.foto = p and privado.sou_membro(f.grupo_id));
$$;
revoke all on function privado.bloqueado(uuid), privado.receita_de_casa(uuid), privado.receita_publica(uuid), privado.posso_ver_receita(uuid), privado.vejo_pessoa(uuid) from public;
grant execute on function privado.posso_ver_receita(uuid), privado.vejo_pessoa(uuid) to authenticated;

-- dá para fazer a própria versão de uma receita pública
create or replace function privado.arruma_receita() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.origem_id is not null then
      if not privado.posso_ver_receita(new.origem_id) then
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

-- ---------- o que as telas de busca e de perfil pedem
create function privado.cartao(x public.receitas) returns jsonb
language sql immutable set search_path = '' as $$ select to_jsonb(x) || '{"caderno":null,"pedido_id":null}'::jsonb; $$;
create function privado.sem_acento(t text) returns text
language sql immutable set search_path = '' as $$ select translate(lower(t), 'áàâãäéêíóôõöúüç', 'aaaaaeeioooouuc'); $$;

create function public.receitas_publicas(busca text default '', pular int default 0) returns jsonb
language sql stable security definer set search_path = '' as $$
  with achadas as (
    select r, p from public.receitas r join public.perfis p on p.id = r.dono
    where (select auth.uid()) is not null and r.publica and not privado.bloqueado(r.dono)
      and (btrim(coalesce(busca, '')) = '' or position(privado.sem_acento(btrim(left(busca, 80))) in privado.sem_acento(r.titulo || ' ' || r.de_quem || ' ' || p.nome)) > 0)
    order by r.criado_em desc, r.id offset greatest(0, least(pular, 5000)) limit 30)
  select jsonb_build_object(
    'receitas', coalesce((select jsonb_agg(privado.cartao(a.r) order by (a.r).criado_em desc, (a.r).id) from achadas a), '[]'::jsonb),
    'perfis', coalesce((select jsonb_agg(distinct jsonb_build_object('id', (a.p).id, 'nome', (a.p).nome, 'avatar', (a.p).avatar)) from achadas a), '[]'::jsonb));
$$;
-- só abre o perfil de quem é de um grupo meu ou tem receita pública
create function public.perfil_de(pessoa uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'perfis', jsonb_build_array(jsonb_build_object('id', p.id, 'nome', p.nome, 'avatar', p.avatar)),
    'receitas', coalesce((select jsonb_agg(privado.cartao(x) order by x.criado_em desc) from (
      select * from public.receitas y where y.dono = p.id and y.publica order by y.criado_em desc limit 300) x), '[]'::jsonb))
  from public.perfis p
  where p.id = perfil_de.pessoa and (select auth.uid()) is not null and not privado.bloqueado(p.id)
    and (p.id = (select auth.uid()) or privado.mesmo_grupo(p.id) or exists (select 1 from public.receitas y where y.dono = p.id and y.publica));
$$;
revoke all on function privado.cartao(public.receitas), privado.sem_acento(text) from public;
revoke all on function public.receitas_publicas(text, int), public.perfil_de(uuid) from public, anon;
grant execute on function public.receitas_publicas(text, int), public.perfil_de(uuid) to authenticated;

-- ---------- regras de acesso
alter table public.bloqueios enable row level security;
alter table public.denuncias enable row level security;
alter table public.comentarios enable row level security;
revoke all on public.bloqueios, public.denuncias, public.comentarios from anon, authenticated;
grant select, insert (alvo), delete on public.bloqueios to authenticated;
grant insert (tipo, alvo, motivo) on public.denuncias to authenticated;
grant select, insert (id, feito_id, texto), delete on public.comentarios to authenticated;

create policy bloqueios_ver on public.bloqueios for select to authenticated using (quem = (select auth.uid()));
create policy bloqueios_criar on public.bloqueios for insert to authenticated with check (quem = (select auth.uid()));
create policy bloqueios_apagar on public.bloqueios for delete to authenticated using (quem = (select auth.uid()));
create policy denuncias_criar on public.denuncias for insert to authenticated with check (quem = (select auth.uid()));
create policy comentarios_ver on public.comentarios for select to authenticated using (privado.sou_membro(privado.grupo_do_feito(feito_id)));
create policy comentarios_criar on public.comentarios for insert to authenticated with check (quem = (select auth.uid()) and privado.sou_membro(privado.grupo_do_feito(feito_id)));
-- apaga quem escreveu, quem postou a foto ou quem cuida do grupo
create policy comentarios_apagar on public.comentarios for delete to authenticated using (quem = (select auth.uid()) or privado.sou_admin(privado.grupo_do_feito(feito_id))
  or exists (select 1 from public.feitos f where f.id = feito_id and f.quem = (select auth.uid())));

drop policy perfis_ver on public.perfis;
create policy perfis_ver on public.perfis for select to authenticated using (id = (select auth.uid()) or privado.vejo_pessoa(id));
drop policy guardadas_criar on public.guardadas;
create policy guardadas_criar on public.guardadas for insert to authenticated with check (user_id = (select auth.uid()) and privado.posso_ver_receita(receita_id));
