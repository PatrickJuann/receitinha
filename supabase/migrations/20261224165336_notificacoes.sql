-- Notificações: quem recebe um pedido de receita é avisado, e quem pediu sabe quando ela chega

create table public.aparelhos (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[[^\]]{1,200}\]$'),
  user_id uuid not null references public.perfis(id) on delete cascade,
  plataforma text not null check (plataforma in ('ios', 'android')),
  visto_em timestamptz not null default now()
);
create index aparelhos_user on public.aparelhos(user_id);
-- o endereço do aparelho não é lido por ninguém pelo app, só pela função que avisa
alter table public.aparelhos enable row level security;
revoke all on public.aparelhos from anon, authenticated;
grant select, delete on public.aparelhos to service_role;

-- cada pedido avisa uma vez só em cada direção
alter table public.pedidos add column avisado_em timestamptz, add column resposta_avisada_em timestamptz;
grant select, update on public.pedidos to service_role;
grant select on public.perfis, public.membros, public.bloqueios, public.receitas, public.receita_grupos to service_role;

-- o mesmo aparelho passa para a conta que entrou por último
create function public.guardar_aparelho(token text, plataforma text) returns void
language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  insert into public.aparelhos as a (token, user_id, plataforma) values (guardar_aparelho.token, eu, guardar_aparelho.plataforma)
    on conflict on constraint aparelhos_pkey do update set user_id = eu, plataforma = excluded.plataforma, visto_em = now();
  -- no máximo 10 aparelhos por pessoa
  delete from public.aparelhos a where a.user_id = eu and a.token not in (select x.token from public.aparelhos x where x.user_id = eu order by x.visto_em desc limit 10);
end $$;
create function public.tirar_aparelho(token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.aparelhos a where a.token = tirar_aparelho.token and a.user_id = (select auth.uid());
$$;
revoke all on function public.guardar_aparelho(text, text), public.tirar_aparelho(text) from public, anon;
grant execute on function public.guardar_aparelho(text, text), public.tirar_aparelho(text) to authenticated;
