-- Barra palavras ofensivas no que outras pessoas podem ver.
-- Ficam de fora as que também são comida ou nome de gente, como cacete, rosca, peru e pinto.
create function privado.ofende(t text) returns boolean
language sql immutable set search_path = '' as $$
  select privado.sem_acento(coalesce(t, '')) ~ ('\m(' ||
    'porra|caralh[oa]s?|buceta|puta|putas|putaria|putinha|fod[ae]|foder|fodase|fodid[oa]s?|arrombad[oa]s?|cuz(ao|oes)|viad(o|os|inho)|piroca|xoxota|vagabunda|vadia|' ||
    'retardad[oa]s?|mongoloide|nazis(mo|ta|tas)|hitler|estupr(o|ar|ador)|pedofil(o|os|ia)|porno|pornografia|fuck|fucking|bitch|nigger|faggot' || ')\M');
$$;
create function privado.barra_ofensa() returns trigger
language plpgsql security definer set search_path = '' as $$
declare campo text; novo jsonb := to_jsonb(new); velho jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) else '{}'::jsonb end;
begin
  foreach campo in array tg_argv loop
    if (novo -> campo) is distinct from (velho -> campo) and privado.ofende(novo ->> campo) then
      raise exception 'Tem uma palavra ofensiva no texto. Troque e tente de novo.' using errcode = 'P0004';
    end if;
  end loop;
  return new;
end $$;
revoke all on function privado.ofende(text), privado.barra_ofensa() from public;

create trigger ofensa before insert or update on public.receitas for each row execute function privado.barra_ofensa('titulo', 'de_quem', 'ingredientes', 'passos', 'dica', 'mudanca');
create trigger ofensa before insert or update on public.feitos for each row execute function privado.barra_ofensa('titulo', 'recado');
create trigger ofensa before insert or update on public.comentarios for each row execute function privado.barra_ofensa('texto');
create trigger ofensa before insert or update on public.pedidos for each row execute function privado.barra_ofensa('texto', 'resposta', 'para_nome');
create trigger ofensa before insert or update on public.grupos for each row execute function privado.barra_ofensa('nome');
create trigger ofensa before insert or update on public.encontros for each row execute function privado.barra_ofensa('titulo', 'onde');
create trigger ofensa before insert or update on public.pratos for each row execute function privado.barra_ofensa('nome');
create trigger ofensa before insert or update on public.segredos for each row execute function privado.barra_ofensa('ingrediente');
-- só na mudança, para um nome vindo da Apple ou do Google nunca impedir a criação da conta
create trigger ofensa before update on public.perfis for each row execute function privado.barra_ofensa('nome');
