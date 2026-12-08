-- Deploy after chat.sql. Bao (the Taiwan Passport app's talking bear) allowance: 600 talks per trip and 800 per project each UTC day.
-- Separate from Orbit's chat allowance, so Bao never uses up Orbit's questions. Only the bao-chat edge function (service role) may call this.
create or replace function public.orbit_claim_bao(p_id uuid,p_key text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,extensions as $$
declare today date := (now() at time zone 'UTC')::date; used_global integer; used_room integer;
begin
 if not exists(select 1 from public.orbit_trips where id=p_id and key_hash=extensions.digest(p_key,'sha256')) then
  return jsonb_build_object('status',401,'error','Bao needs the family trip link. Ask a grown-up to connect it again.');
 end if;
 if not public.orbit_trusted_trip(p_id,p_key) then
  return jsonb_build_object('status',403,'error','Bao only works with the family’s own trip link.');
 end if;
 perform pg_advisory_xact_lock(716284093);
 select coalesce(max(used),0) into used_global from public.orbit_research_budget where budget_day=today and scope='bao';
 select coalesce(max(used),0) into used_room from public.orbit_research_budget where budget_day=today and scope='bao:'||p_id::text;
 if used_global>=800 or used_room>=600 then return jsonb_build_object('status',429,'error','Bao has talked a lot today and needs a sleep. Let’s talk again tomorrow!'); end if;
 insert into public.orbit_research_budget values(today,'bao',1),(today,'bao:'||p_id::text,1)
 on conflict(budget_day,scope) do update set used=orbit_research_budget.used+1;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.orbit_claim_bao(uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_claim_bao(uuid,text) to service_role;
-- The family's own trip (the link the owner uses) may talk to Bao. Only the id is here; the key stays secret.
update public.orbit_trips set trusted=true where id='13c244bf-c3b2-4819-9369-7ae3bdd9817a' and not trusted;
notify pgrst,'reload schema';
