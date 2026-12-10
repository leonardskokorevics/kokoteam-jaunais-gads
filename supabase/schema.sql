-- =====================================================================
--  KokoTeam · New Year 2027 — visa datubāzes shēma vienā failā
--  Iekopē visu šo failu Supabase → SQL Editor → New query un spied "Run".
--  Failu drīkst palaist atkārtoti (piemēram, pēc atjauninājumiem).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
--  Palīgfunkcija rūķa vārda normalizēšanai ("Rūķis  Pūķis" = "rūķis pūķis")
-- ---------------------------------------------------------------------
create or replace function public.normalize_elf_name(n text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(regexp_replace(btrim(coalesce(n, '')), '\s+', ' ', 'g'));
$$;

-- ---------------------------------------------------------------------
--  TABULAS
-- ---------------------------------------------------------------------

-- Publiskais profils: tikai īstais vārds (bez rūķa identitātes!)
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  real_name   text not null default '' check (char_length(real_name) <= 80),
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Rūķa identitāte. Saite uz lietotāju (user_id) nav redzama citiem,
-- tāpēc pēc rūķa nevar uzzināt, kurš ģimenes loceklis tas ir.
create table if not exists public.elves (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null unique references auth.users (id) on delete cascade,
  elf_name    text not null check (char_length(btrim(elf_name)) between 1 and 20),
  avatar_url  text,
  created_at  timestamptz not null default now()
);
create unique index if not exists elves_elf_name_unique
  on public.elves (public.normalize_elf_name(elf_name));

create table if not exists public.gifts (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title        text not null check (btrim(title) <> ''),
  image_url    text,
  link_or_tip  text,
  position     integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists gifts_owner_idx on public.gifts (owner_id, position);

-- Viena dāvana = ne vairāk kā viens rūķis (gift_id ir primārā atslēga)
create table if not exists public.claims (
  gift_id     uuid primary key references public.gifts (id) on delete cascade,
  elf_id      uuid not null references public.elves (id) on delete cascade,
  purchased   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists claims_elf_idx on public.claims (elf_id);

create table if not exists public.wishes (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  elf_id      uuid not null references public.elves (id) on delete cascade,
  text        text not null check (char_length(btrim(text)) between 1 and 300),
  created_at  timestamptz not null default now()
);
create index if not exists wishes_created_idx on public.wishes (created_at desc);

create table if not exists public.private_credentials (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  password_plain  text not null,
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
--  PALĪGFUNKCIJAS (security definer, lai RLS politikas būtu vienkāršas)
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

create or replace function public.my_elf_id()
returns uuid
language sql stable security definer
set search_path = ''
as $$
  select e.id from public.elves e where e.user_id = auth.uid();
$$;

create or replace function public.gift_owner(p_gift uuid)
returns uuid
language sql stable security definer
set search_path = ''
as $$
  select g.owner_id from public.gifts g where g.id = p_gift;
$$;

create or replace function public.wish_author(p_wish uuid)
returns uuid
language sql stable security definer
set search_path = ''
as $$
  select w.author_id from public.wishes w where w.id = p_wish;
$$;

-- ---------------------------------------------------------------------
--  TRIGERI
-- ---------------------------------------------------------------------

-- Jauns lietotājs → profils + rūķis (dati no reģistrācijas metadatiem)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_elf text := btrim(coalesce(new.raw_user_meta_data ->> 'elf_name', ''));
begin
  if v_elf = '' then
    v_elf := 'Rūķis ' || left(new.id::text, 6);
  end if;
  insert into public.profiles (id, real_name)
  values (new.id, left(btrim(coalesce(new.raw_user_meta_data ->> 'real_name', '')), 80))
  on conflict (id) do nothing;
  insert into public.elves (user_id, elf_name)
  values (new.id, left(v_elf, 20))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Maksimums 15 dāvanas vienam lietotājam
create or replace function public.enforce_gift_limit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
  if (select count(*) from public.gifts g where g.owner_id = new.owner_id) >= 15 then
    raise exception 'GIFT_LIMIT: 15 vēlmes ir maksimums' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists gifts_limit on public.gifts;
create trigger gifts_limit
  before insert on public.gifts
  for each row execute function public.enforce_gift_limit();

-- Claim vienmēr pieder pašam ielogotajam rūķim
create or replace function public.set_claim_elf()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  new.elf_id := public.my_elf_id();
  new.purchased := false;
  return new;
end;
$$;

drop trigger if exists claims_set_elf on public.claims;
create trigger claims_set_elf
  before insert on public.claims
  for each row execute function public.set_claim_elf();

-- Vēlējuma autors vienmēr ir pats ielogotais lietotājs
create or replace function public.set_wish_author()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  new.author_id := auth.uid();
  new.elf_id := public.my_elf_id();
  return new;
end;
$$;

drop trigger if exists wishes_set_author on public.wishes;
create trigger wishes_set_author
  before insert on public.wishes
  for each row execute function public.set_wish_author();

-- ---------------------------------------------------------------------
--  TIESĪBAS (kolonnu līmenī) + RLS
-- ---------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.elves               enable row level security;
alter table public.gifts               enable row level security;
alter table public.claims              enable row level security;
alter table public.wishes              enable row level security;
alter table public.private_credentials enable row level security;

revoke all on public.profiles, public.elves, public.gifts, public.claims,
              public.wishes, public.private_credentials from anon, authenticated;

-- profiles: visi redz vārdus; pats drīkst mainīt tikai savu īsto vārdu
grant select (id, real_name, is_admin, created_at) on public.profiles to anon, authenticated;
grant update (real_name) on public.profiles to authenticated;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (true);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- elves: rūķa vārds un bilde ir publiski, user_id — nē
grant select (id, elf_name, avatar_url, created_at) on public.elves to anon, authenticated;
grant update (avatar_url) on public.elves to authenticated;

drop policy if exists elves_select on public.elves;
create policy elves_select on public.elves for select using (true);
drop policy if exists elves_update_own on public.elves;
create policy elves_update_own on public.elves for update to authenticated
  using (id = public.my_elf_id()) with check (id = public.my_elf_id());

-- gifts: visi redz; īpašnieks pievieno/labo/dzēš; administrators dzēš jebkuru
grant select on public.gifts to anon, authenticated;
grant insert (id, title, image_url, link_or_tip, position) on public.gifts to authenticated;
grant update (title, image_url, link_or_tip, position) on public.gifts to authenticated;
grant delete on public.gifts to authenticated;

drop policy if exists gifts_select on public.gifts;
create policy gifts_select on public.gifts for select using (true);
drop policy if exists gifts_insert_own on public.gifts;
create policy gifts_insert_own on public.gifts for insert to authenticated
  with check (owner_id = auth.uid());
drop policy if exists gifts_update_own on public.gifts;
create policy gifts_update_own on public.gifts for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists gifts_delete on public.gifts;
create policy gifts_delete on public.gifts for delete to authenticated
  using (owner_id = auth.uid() or public.is_admin());

-- claims: NEAUTORIZĒTI neredz neko; autorizēti redz tikai CITU dāvanu rūķus
--         (arī administrators neredz rūķus pie savām dāvanām).
--         "purchased" nav lasāms tieši — tikai caur my_shopping_list().
grant select (gift_id, elf_id, created_at) on public.claims to authenticated;
grant insert (gift_id) on public.claims to authenticated;
grant delete on public.claims to authenticated;

drop policy if exists claims_select on public.claims;
create policy claims_select on public.claims for select to authenticated
  using (auth.uid() is not null and public.gift_owner(gift_id) is distinct from auth.uid());
drop policy if exists claims_insert on public.claims;
create policy claims_insert on public.claims for insert to authenticated
  with check (
    elf_id = public.my_elf_id()
    and public.gift_owner(gift_id) is not null
    and public.gift_owner(gift_id) <> auth.uid()
  );
drop policy if exists claims_delete on public.claims;
create policy claims_delete on public.claims for delete to authenticated
  using (
    public.gift_owner(gift_id) <> auth.uid()
    and (elf_id = public.my_elf_id() or public.is_admin())
  );

-- wishes: visi lasa; autorizēti raksta; autors vai administrators dzēš
grant select (id, elf_id, text, created_at) on public.wishes to anon, authenticated;
grant insert (text) on public.wishes to authenticated;
grant delete on public.wishes to authenticated;

drop policy if exists wishes_select on public.wishes;
create policy wishes_select on public.wishes for select using (true);
drop policy if exists wishes_insert on public.wishes;
create policy wishes_insert on public.wishes for insert to authenticated
  with check (author_id = auth.uid() and elf_id = public.my_elf_id());
drop policy if exists wishes_delete on public.wishes;
create policy wishes_delete on public.wishes for delete to authenticated
  using (public.wish_author(id) = auth.uid() or public.is_admin());

-- private_credentials: TIKAI pats lietotājs
grant select, insert, update on public.private_credentials to authenticated;

drop policy if exists creds_select_own on public.private_credentials;
create policy creds_select_own on public.private_credentials for select to authenticated
  using (user_id = auth.uid());
drop policy if exists creds_insert_own on public.private_credentials;
create policy creds_insert_own on public.private_credentials for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists creds_update_own on public.private_credentials;
create policy creds_update_own on public.private_credentials for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
--  RPC FUNKCIJAS (izsauc no lapas)
-- ---------------------------------------------------------------------

-- Vai rūķa vārds jau aizņemts? (drīkst arī neautorizēts — reģistrācijai)
create or replace function public.elf_name_taken(p_name text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.elves e
    where public.normalize_elf_name(e.elf_name) = public.normalize_elf_name(p_name)
  );
$$;

-- Mana konta informācija (tikai sev)
create or replace function public.get_my_account()
returns table (
  user_id uuid, real_name text, is_admin boolean,
  elf_id uuid, elf_name text, avatar_url text, password_plain text
)
language sql stable security definer
set search_path = ''
as $$
  select p.id, p.real_name, p.is_admin, e.id, e.elf_name, e.avatar_url, c.password_plain
  from public.profiles p
  left join public.elves e on e.user_id = p.id
  left join public.private_credentials c on c.user_id = p.id
  where p.id = auth.uid();
$$;

-- Saglabā savu paroli (lai to varētu redzēt profilā)
create or replace function public.save_my_password(p_password text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  insert into public.private_credentials (user_id, password_plain, updated_at)
  values (auth.uid(), p_password, now())
  on conflict (user_id) do update set password_plain = excluded.password_plain, updated_at = now();
end;
$$;

-- Mans pirkšanas saraksts (dāvanas, kurām esmu rūķis) + privātā atzīme "Nopirkts"
create or replace function public.my_shopping_list()
returns table (
  gift_id uuid, title text, image_url text, link_or_tip text,
  owner_id uuid, owner_name text, purchased boolean, claimed_at timestamptz
)
language sql stable security definer
set search_path = ''
as $$
  select g.id, g.title, g.image_url, g.link_or_tip, p.id, p.real_name, c.purchased, c.created_at
  from public.claims c
  join public.gifts g on g.id = c.gift_id
  join public.profiles p on p.id = g.owner_id
  where c.elf_id = public.my_elf_id()
  order by p.real_name, g.position, g.created_at;
$$;

create or replace function public.set_purchased(p_gift uuid, p_value boolean)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.claims set purchased = p_value
  where gift_id = p_gift and elf_id = public.my_elf_id();
  if not found then raise exception 'NOT_YOUR_CLAIM'; end if;
end;
$$;

-- ADMINISTRATORS: visu lietotāju saraksts
create or replace function public.admin_list_users()
returns table (
  user_id uuid, real_name text, elf_name text, avatar_url text,
  is_admin boolean, gift_count bigint, created_at timestamptz
)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  return query
    select p.id, p.real_name, e.elf_name, e.avatar_url, p.is_admin,
           (select count(*) from public.gifts g where g.owner_id = p.id), p.created_at
    from public.profiles p
    left join public.elves e on e.user_id = p.id
    order by p.created_at;
end;
$$;

-- ADMINISTRATORS: paroles atiestatīšana
-- (lapa pievieno parolei to pašu slepeno sufiksu, ko pieslēdzoties)
create or replace function public.admin_reset_password(p_user_id uuid, p_new_password text)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if coalesce(p_new_password, '') = '' then raise exception 'EMPTY_PASSWORD'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(p_new_password || '::koko2027', extensions.gen_salt('bf', 10)),
         updated_at = now()
   where id = p_user_id;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  insert into public.private_credentials (user_id, password_plain, updated_at)
  values (p_user_id, p_new_password, now())
  on conflict (user_id) do update set password_plain = excluded.password_plain, updated_at = now();
end;
$$;

-- ADMINISTRATORS: lietotāja dzēšana (kopā ar visām viņa dāvanām, rūķi, vēlējumiem)
create or replace function public.admin_delete_user(p_user_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if p_user_id = auth.uid() then raise exception 'CANNOT_DELETE_SELF'; end if;
  delete from auth.users where id = p_user_id;
end;
$$;

-- Funkciju izpildes tiesības
revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.admin_reset_password(uuid, text) from public, anon;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
revoke execute on function public.get_my_account() from public, anon;
revoke execute on function public.save_my_password(text) from public, anon;
revoke execute on function public.my_shopping_list() from public, anon;
revoke execute on function public.set_purchased(uuid, boolean) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_reset_password(uuid, text) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.get_my_account() to authenticated;
grant execute on function public.save_my_password(text) to authenticated;
grant execute on function public.my_shopping_list() to authenticated;
grant execute on function public.set_purchased(uuid, boolean) to authenticated;
grant execute on function public.elf_name_taken(text) to anon, authenticated;

-- ---------------------------------------------------------------------
--  REALTIME (izmaiņas parādās bez lapas pārlādes)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['gifts', 'claims', 'wishes', 'profiles', 'elves'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;

-- ---------------------------------------------------------------------
--  STORAGE: bucket "images" (publiski lasāms)
--    avatars/<rūķa id>/...  — rūķa bildes
--    gifts/<lietotāja id>/... — dāvanu bildes
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images', 'images', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.can_write_image(p_name text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    ((storage.foldername(p_name))[1] = 'gifts'
      and (storage.foldername(p_name))[2] = auth.uid()::text)
    or
    ((storage.foldername(p_name))[1] = 'avatars'
      and (storage.foldername(p_name))[2] = public.my_elf_id()::text)
  );
$$;

drop policy if exists "images_insert_own" on storage.objects;
create policy "images_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and public.can_write_image(name));
drop policy if exists "images_update_own" on storage.objects;
create policy "images_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'images' and public.can_write_image(name))
  with check (bucket_id = 'images' and public.can_write_image(name));
drop policy if exists "images_delete_own" on storage.objects;
create policy "images_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'images' and public.can_write_image(name));

-- =====================================================================
--  GATAVS! Lai sevi padarītu par administratoru, pēc reģistrācijas lapā
--  palaid (aizstāj ar SAVU rūķa vārdu):
--
--  update public.profiles set is_admin = true
--  where id = (select user_id from public.elves
--              where public.normalize_elf_name(elf_name) = public.normalize_elf_name('Mans Rūķa Vārds'));
-- =====================================================================
