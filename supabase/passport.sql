-- Passport merge: the family's iPad and phone share the kids' photos and drawings through a private storage bucket.
-- Files are encrypted on the device before upload. Only the passport-sync edge function (service role) can reach them,
-- and only for the family's own trusted trip link.
insert into storage.buckets(id,name,public,file_size_limit) values('passport','passport',false,31457280) on conflict(id) do nothing;
create or replace function public.orbit_claim_passport(p_id uuid,p_key text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public,extensions as $$
begin
 if not exists(select 1 from public.orbit_trips where id=p_id and key_hash=extensions.digest(p_key,'sha256')) then
  return jsonb_build_object('status',401,'error','The family trip link was not accepted. Ask a grown-up to connect it again.');
 end if;
 if not public.orbit_trusted_trip(p_id,p_key) then
  return jsonb_build_object('status',403,'error','Sharing between devices only works with the family’s own trip link.');
 end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.orbit_claim_passport(uuid,text) from public,anon,authenticated;
grant execute on function public.orbit_claim_passport(uuid,text) to service_role;
notify pgrst,'reload schema';
