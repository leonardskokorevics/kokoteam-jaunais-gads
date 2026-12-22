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
-- 'wish' = parasts vēlējums, 'astro' = "Novēlējums no astrologa" (numeroloģijas kalkulators)
alter table public.wishes add column if not exists kind text not null default 'wish';
alter table public.wishes drop constraint if exists wishes_kind_check;
alter table public.wishes add constraint wishes_kind_check check (kind in ('wish', 'astro'));
alter table public.wishes drop constraint if exists wishes_text_check;
alter table public.wishes add constraint wishes_text_check
  check (char_length(btrim(text)) between 1 and (case when kind = 'astro' then 600 else 300 end));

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
-- īstais vārds nāk no ģimenes saraksta (family_members), tāpēc lietotājs to tieši nemaina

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
grant select (id, elf_id, text, kind, created_at) on public.wishes to anon, authenticated;
grant insert (text, kind) on public.wishes to authenticated;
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
alter table public.elves add column if not exists elf_name_changed_at timestamptz;
drop function if exists public.get_my_account();
create or replace function public.get_my_account()
returns table (
  user_id uuid, real_name text, is_admin boolean,
  elf_id uuid, elf_name text, avatar_url text, password_plain text,
  elf_name_changed boolean
)
language sql stable security definer
set search_path = ''
as $$
  select p.id, p.real_name, p.is_admin, e.id, e.elf_name, e.avatar_url, c.password_plain,
         e.elf_name_changed_at is not null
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
revoke execute on function public.admin_reset_password(uuid, text) from public, anon;
revoke execute on function public.admin_delete_user(uuid) from public, anon;
revoke execute on function public.get_my_account() from public, anon;
revoke execute on function public.save_my_password(text) from public, anon;
revoke execute on function public.my_shopping_list() from public, anon;
revoke execute on function public.set_purchased(uuid, boolean) from public, anon;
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
--  2. KĀRTA: ĢIMENES SARAKSTS, GADA BALVAS, NFC
-- =====================================================================

-- ---------------------------------------------------------------------
--  Unicode NFC normalizācija visam lietotāju tekstam (garumzīmes!)
-- ---------------------------------------------------------------------
create or replace function public.nfc(t text)
returns text language sql immutable set search_path = ''
as $$ select case when t is null then null else normalize(t, NFC) end $$;

create or replace function public.nfc_row()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if tg_table_name = 'gifts' then
    new.title := public.nfc(new.title); new.link_or_tip := public.nfc(new.link_or_tip);
  elsif tg_table_name = 'wishes' then
    new.text := public.nfc(new.text);
  elsif tg_table_name = 'elves' then
    new.elf_name := public.nfc(new.elf_name);
  elsif tg_table_name = 'profiles' then
    new.real_name := public.nfc(new.real_name);
  elsif tg_table_name = 'family_members' then
    new.display_name := public.nfc(btrim(new.display_name));
    new.display_name_ru := nullif(public.nfc(btrim(new.display_name_ru)), '');
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------
--  Ģimenes saraksts
-- ---------------------------------------------------------------------
create table if not exists public.family_members (
  id            uuid primary key default gen_random_uuid(),
  display_name  text not null check (char_length(btrim(display_name)) between 1 and 60),
  position      integer not null default 0,
  user_id       uuid unique references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);
create unique index if not exists family_members_name_unique
  on public.family_members (lower(btrim(display_name)));
-- vārds krievu valodas versijai (4. kārta)
alter table public.family_members add column if not exists display_name_ru text;
alter table public.family_members drop constraint if exists family_members_name_ru_check;
alter table public.family_members add constraint family_members_name_ru_check
  check (display_name_ru is null or char_length(btrim(display_name_ru)) between 1 and 60);

-- Sākotnējie 8 vārdi (tikai, ja saraksts vēl tukšs — administratora labojumi netiek pārrakstīti)
insert into public.family_members (display_name, position)
select v.name, v.pos
from (values ('Lāsma', 1), ('Gabriela', 2), ('Leonards', 3), ('Nadia', 4), ('Aurēlija', 5),
             ('Krišjānis Kārlis', 6), ('Dominiks Nikolass', 7), ('Teodors Timotejs', 8)) as v(name, pos)
where not exists (select 1 from public.family_members);

do $$
declare t text;
begin
  foreach t in array array['gifts', 'wishes', 'elves', 'profiles', 'family_members'] loop
    execute format('drop trigger if exists nfc_%1$s on public.%1$I', t);
    execute format('create trigger nfc_%1$s before insert or update on public.%1$I for each row execute function public.nfc_row()', t);
  end loop;
end $$;

-- Esošos tekstus arī normalizējam (droši atkārtoti)
update public.gifts set title = public.nfc(title), link_or_tip = public.nfc(link_or_tip)
  where title is distinct from public.nfc(title) or link_or_tip is distinct from public.nfc(link_or_tip);
update public.wishes set text = public.nfc(text) where text is distinct from public.nfc(text);
update public.profiles set real_name = public.nfc(real_name) where real_name is distinct from public.nfc(real_name);

create or replace function public.my_member_id()
returns uuid language sql stable security definer set search_path = ''
as $$ select f.id from public.family_members f where f.user_id = auth.uid() $$;

-- Balsis (tabula zemāk) pieder piesaistītajam kontam: mainot piesaisti, vecās balsis dzēšas.
-- Piesaistītā konta īstais vārds vienmēr = vārds no saraksta.
create or replace function public.family_member_sync()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.user_id is distinct from new.user_id then
    delete from public.votes where voter_member_id = old.id;
  end if;
  if new.user_id is not null then
    update public.profiles set real_name = new.display_name
      where id = new.user_id and real_name is distinct from new.display_name;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------
--  Gada balvu balsis
-- ---------------------------------------------------------------------
create table if not exists public.votes (
  voter_member_id      uuid not null references public.family_members (id) on delete cascade,
  nomination_id        smallint not null check (nomination_id between 1 and 12),
  candidate_member_id  uuid not null references public.family_members (id) on delete cascade,
  updated_at           timestamptz not null default now(),
  primary key (voter_member_id, nomination_id),
  constraint votes_not_self check (voter_member_id <> candidate_member_id)
);

drop trigger if exists family_member_sync on public.family_members;
create trigger family_member_sync
  after insert or update on public.family_members
  for each row execute function public.family_member_sync();

-- Balsošana slēdzas un rezultāti atklājas: 2026-12-31 22:00 pēc Rīgas laika (20:00 UTC)
create or replace function public.awards_close_at()
returns timestamptz language sql stable set search_path = ''
as $$ select timestamptz '2026-12-31 20:00:00+00' $$;

create or replace function public.votes_touch()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists votes_touch on public.votes;
create trigger votes_touch before insert or update on public.votes
  for each row execute function public.votes_touch();

-- ---------------------------------------------------------------------
--  Tiesības + RLS
-- ---------------------------------------------------------------------
alter table public.family_members enable row level security;
alter table public.votes enable row level security;
revoke all on public.family_members, public.votes from anon, authenticated;

-- family_members: lasīt drīkst visi; mainīt tikai caur funkcijām (administrators / reģistrācija)
grant select (id, display_name, display_name_ru, position, user_id, created_at) on public.family_members to anon, authenticated;
drop policy if exists family_select on public.family_members;
create policy family_select on public.family_members for select using (true);

-- votes: tikai SAVAS balsis; ievietot/mainīt tikai līdz termiņam un ne par sevi
grant select, insert (voter_member_id, nomination_id, candidate_member_id) on public.votes to authenticated;
grant update (candidate_member_id) on public.votes to authenticated;
drop policy if exists votes_select_own on public.votes;
create policy votes_select_own on public.votes for select to authenticated
  using (voter_member_id = public.my_member_id());
drop policy if exists votes_insert_own on public.votes;
create policy votes_insert_own on public.votes for insert to authenticated
  with check (
    voter_member_id = public.my_member_id()
    and candidate_member_id <> voter_member_id
    and now() < public.awards_close_at()
  );
drop policy if exists votes_update_own on public.votes;
create policy votes_update_own on public.votes for update to authenticated
  using (voter_member_id = public.my_member_id() and now() < public.awards_close_at())
  with check (
    voter_member_id = public.my_member_id()
    and candidate_member_id <> voter_member_id
    and now() < public.awards_close_at()
  );

-- ---------------------------------------------------------------------
--  Funkcijas: ģimenes saraksts
-- ---------------------------------------------------------------------

-- Reģistrācijā: piesaista sevi brīvam vārdam
create or replace function public.claim_family_member(p_member uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_owner uuid; v_mine uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select id into v_mine from public.family_members where user_id = auth.uid();
  if v_mine = p_member then return; end if;
  if v_mine is not null then raise exception 'ALREADY_BOUND'; end if;
  select user_id into v_owner from public.family_members where id = p_member for update;
  if not found then raise exception 'MEMBER_NOT_FOUND'; end if;
  if v_owner is not null then raise exception 'MEMBER_TAKEN'; end if;
  update public.family_members set user_id = auth.uid() where id = p_member;
end;
$$;

create or replace function public.admin_add_member(p_name text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  insert into public.family_members (display_name, position)
  values (btrim(p_name), coalesce((select max(position) from public.family_members), 0) + 1)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.admin_rename_member(p_member uuid, p_name text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  update public.family_members set display_name = btrim(p_name) where id = p_member;
  if not found then raise exception 'MEMBER_NOT_FOUND'; end if;
end;
$$;

create or replace function public.admin_unbind_member(p_member uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  update public.family_members set user_id = null where id = p_member;
end;
$$;

create or replace function public.admin_bind_member(p_member uuid, p_user uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if exists (select 1 from public.family_members where user_id = p_user) then raise exception 'ALREADY_BOUND'; end if;
  update public.family_members set user_id = p_user where id = p_member and user_id is null;
  if not found then raise exception 'MEMBER_TAKEN'; end if;
end;
$$;

-- ADMINISTRATORS: visu lietotāju saraksts (+ piesaistītais ģimenes vārds)
drop function if exists public.admin_list_users();
drop function if exists public.admin_list_users_v1();
create function public.admin_list_users()
returns table (
  user_id uuid, real_name text, elf_name text, avatar_url text, is_admin boolean,
  gift_count bigint, created_at timestamptz, member_id uuid, member_name text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  return query
    select p.id, p.real_name, e.elf_name, e.avatar_url, p.is_admin,
           (select count(*) from public.gifts g where g.owner_id = p.id), p.created_at,
           f.id, f.display_name
    from public.profiles p
    left join public.elves e on e.user_id = p.id
    left join public.family_members f on f.user_id = p.id
    order by p.created_at;
end;
$$;

-- Tikai testa kontiem (rūķa vārds sākas ar "Tests "): ļauj izdzēst pašam sevi.
create or replace function public.delete_test_account()
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.elves where user_id = auth.uid() and elf_name like 'Tests %') then
    raise exception 'NOT_A_TEST_ACCOUNT';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------
--  Funkcijas: gada balvas
-- ---------------------------------------------------------------------

-- Balsot / mainīt balsi (izpildās ar lietotāja tiesībām, tātad RLS pārbauda visus noteikumus)
create or replace function public.cast_vote(p_nomination smallint, p_candidate uuid)
returns void language plpgsql security invoker set search_path = ''
as $$
declare v_me uuid := public.my_member_id();
begin
  if v_me is null then raise exception 'NOT_A_FAMILY_MEMBER'; end if;
  if now() >= public.awards_close_at() then raise exception 'VOTING_CLOSED'; end if;
  if p_candidate = v_me then raise exception 'NO_SELF_VOTE'; end if;
  insert into public.votes (voter_member_id, nomination_id, candidate_member_id)
  values (v_me, p_nomination, p_candidate)
  on conflict (voter_member_id, nomination_id)
  do update set candidate_member_id = excluded.candidate_member_id;
end;
$$;

-- Progress: cik ģimenes locekļu nobalsojuši vismaz vienā nominācijā (tikai skaitļi)
create or replace function public.award_progress()
returns table (voted integer, total integer)
language sql stable security definer set search_path = ''
as $$
  select (select count(distinct voter_member_id)::int from public.votes),
         (select count(*)::int from public.family_members);
$$;

-- Rezultāti: pirms atklāšanas tukši; pēc tam tikai apkopoti skaitļi (bez balsotājiem)
drop function if exists public.award_results();
create function public.award_results()
returns table (nomination_id smallint, candidate_member_id uuid, display_name text, display_name_ru text, votes integer)
language sql stable security definer set search_path = ''
as $$
  select v.nomination_id, v.candidate_member_id, f.display_name, f.display_name_ru, count(*)::int
  from public.votes v
  join public.family_members f on f.id = v.candidate_member_id
  where now() >= public.awards_close_at()
  group by v.nomination_id, v.candidate_member_id, f.display_name, f.display_name_ru
  order by v.nomination_id, count(*) desc, f.display_name;
$$;

revoke execute on function public.claim_family_member(uuid) from public, anon;
revoke execute on function public.admin_add_member(text) from public, anon;
revoke execute on function public.admin_rename_member(uuid, text) from public, anon;
revoke execute on function public.admin_unbind_member(uuid) from public, anon;
revoke execute on function public.admin_bind_member(uuid, uuid) from public, anon;
revoke execute on function public.admin_list_users() from public, anon;
revoke execute on function public.delete_test_account() from public, anon;
revoke execute on function public.cast_vote(smallint, uuid) from public, anon;
grant execute on function public.claim_family_member(uuid) to authenticated;
grant execute on function public.admin_add_member(text) to authenticated;
grant execute on function public.admin_rename_member(uuid, text) to authenticated;
grant execute on function public.admin_unbind_member(uuid) to authenticated;
grant execute on function public.admin_bind_member(uuid, uuid) to authenticated;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.delete_test_account() to authenticated;
grant execute on function public.cast_vote(smallint, uuid) to authenticated;
grant execute on function public.award_progress() to anon, authenticated;
grant execute on function public.award_results() to anon, authenticated;

-- ---------------------------------------------------------------------
--  Esošo kontu piesaiste ģimenes sarakstam (droši atkārtoti)
-- ---------------------------------------------------------------------
-- Feinrūķis → Leonards
update public.family_members f
   set user_id = e.user_id
  from public.elves e
 where public.normalize_elf_name(e.elf_name) = public.normalize_elf_name('Feinrūķis')
   and f.display_name = 'Leonards'
   and f.user_id is null
   and not exists (select 1 from public.family_members x where x.user_id = e.user_id);

-- Pārējie: ja brīvi ierakstītais vārds sakrīt ar vārdu sarakstā
do $$
declare r record;
begin
  for r in
    select p.id as uid, f.id as fid
    from public.profiles p
    join public.family_members f on lower(btrim(public.nfc(p.real_name))) = lower(f.display_name)
    where f.user_id is null
      and not exists (select 1 from public.family_members x where x.user_id = p.id)
  loop
    update public.family_members set user_id = r.uid
     where id = r.fid and user_id is null
       and not exists (select 1 from public.family_members x where x.user_id = r.uid);
  end loop;
end $$;

-- Realtime ģimenes sarakstam
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'family_members') then
    alter publication supabase_realtime add table public.family_members;
  end if;
end $$;


-- =====================================================================
--  3. KĀRTA: RŪĶA BILDE TIKAI NO GATAVAJIEM AVATĀRIEM (anonimitāte)
--  preset:1 … preset:10, katru var izmantot tikai viens rūķis.
-- =====================================================================

-- Augšupielādēts foto vai dublikāts → pirmais brīvais gatavais avatārs.
-- Feinrūķis paliek ar savu avatāru; pārējie pēc reģistrācijas secības.
-- Nomaiņas redzamas paziņojumos (NOTICE) zem rezultāta.
do $$
declare
  r record;
  used text[] := '{}';
  v text;
  i int;
begin
  for r in
    select e.id, e.elf_name, e.avatar_url,
           coalesce(e.avatar_url ~ '^preset:([1-9]|10)$', false) as ok
      from public.elves e
     where e.avatar_url is not null
     order by (public.normalize_elf_name(e.elf_name) = public.normalize_elf_name('Feinrūķis')) desc, e.created_at
  loop
    if r.ok and not (r.avatar_url = any(used)) then
      used := used || r.avatar_url;
      continue;
    end if;
    v := null;
    for i in 1..10 loop
      if not (('preset:' || i) = any(used))
         and not exists (select 1 from public.elves o where o.id <> r.id and o.avatar_url = 'preset:' || i) then
        v := 'preset:' || i;
        exit;
      end if;
    end loop;
    raise notice 'Rūķim "%" avatārs nomainīts: % → %', r.elf_name, r.avatar_url, coalesce(v, '(nav brīva — jāizvēlas pašam)');
    update public.elves set avatar_url = v where id = r.id;
    if v is not null then used := used || v; end if;
  end loop;
end $$;

alter table public.elves drop constraint if exists elves_avatar_preset;
alter table public.elves add constraint elves_avatar_preset
  check (avatar_url is null or avatar_url ~ '^preset:([1-9]|10)$');
create unique index if not exists elves_avatar_unique
  on public.elves (avatar_url) where avatar_url is not null;

-- Krātuvē: augšupielādēt drīkst tikai dāvanu bildes. Dzēst vecos avatāru
-- foto savā mapē drīkst (lai tos varētu satīrīt).
create or replace function public.can_upload_image(p_name text)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select auth.uid() is not null
     and (storage.foldername(p_name))[1] = 'gifts'
     and (storage.foldername(p_name))[2] = auth.uid()::text;
$$;
drop policy if exists "images_insert_own" on storage.objects;
create policy "images_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'images' and public.can_upload_image(name));
drop policy if exists "images_update_own" on storage.objects;
create policy "images_update_own" on storage.objects for update to authenticated
  using (bucket_id = 'images' and public.can_upload_image(name))
  with check (bucket_id = 'images' and public.can_upload_image(name));
-- Savas bildes drīkst redzēt sarakstā (vajadzīgs, lai tās varētu izdzēst
-- caur Storage API; publiskās saites strādā tāpat kā līdz šim).
drop policy if exists "images_select_own" on storage.objects;
create policy "images_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'images' and public.can_write_image(name));


-- =====================================================================
--  4. KĀRTA: TANYA UN KRIEVU VALODA
-- =====================================================================
-- 9. ģimenes locekle (tikai, ja vēl nav sarakstā)
insert into public.family_members (display_name, display_name_ru, position)
select 'Tanya', 'Таня', coalesce((select max(position) from public.family_members), 0) + 1
where not exists (select 1 from public.family_members where lower(btrim(display_name)) = 'tanya');

-- Krieviskie vārdi (aizpilda tikai tukšos — administratora labojumi paliek)
update public.family_members f set display_name_ru = v.ru
  from (values ('Lāsma', 'Ласма'), ('Gabriela', 'Габриэла'), ('Leonards', 'Леонард'), ('Nadia', 'Надя'),
               ('Aurēlija', 'Аурелия'), ('Krišjānis Kārlis', 'Кришьянис Карлис'),
               ('Dominiks Nikolass', 'Доминик Николас'), ('Teodors Timotejs', 'Теодор Тимотей'),
               ('Tanya', 'Таня')) as v(lv, ru)
 where lower(btrim(f.display_name)) = lower(public.nfc(v.lv)) and f.display_name_ru is null;

-- Administrators: krieviskā vārda labošana (tukšs = rādīt latvisko)
create or replace function public.admin_set_member_ru(p_member uuid, p_name_ru text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  update public.family_members set display_name_ru = nullif(btrim(coalesce(p_name_ru, '')), '') where id = p_member;
  if not found then raise exception 'MEMBER_NOT_FOUND'; end if;
end $$;
revoke execute on function public.admin_set_member_ru(uuid, text) from public, anon;
grant execute on function public.admin_set_member_ru(uuid, text) to authenticated;

-- =====================================================================
--  5. KĀRTA: RŪĶA VĀRDA MAIŅA (vienu reizi)
-- =====================================================================
-- Sintētiskais e-pasts no rūķa vārda — tieši tāpat kā lapā (src/lib/auth.ts):
-- 'r' + pirmās 40 hex zīmes no SHA-256(NFC, atstarpes sakārtotas, mazie burti)
create or replace function public.elf_email(p_name text)
returns text language sql immutable set search_path = ''
as $$
  select 'r' || left(encode(sha256(convert_to(
           lower(regexp_replace(btrim(normalize(coalesce(p_name, ''), NFC)), '\s+', ' ', 'g')), 'UTF8')), 'hex'), 40)
         || '@rukis.kokoteam.app';
$$;
revoke execute on function public.elf_email(text) from public, anon, authenticated;

-- Lietotājs pats vienu reizi nomaina savu rūķa vārdu.
-- Reizē nomaina arī pieslēgšanās e-pastu, lai var ieiet ar jauno vārdu un veco paroli.
create or replace function public.change_my_elf_name(p_new_name text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_elf   public.elves%rowtype;
  v_name  text := public.nfc(regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g'));
  v_old_email text;
  v_new_email text;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select * into v_elf from public.elves where user_id = v_uid for update;
  if not found then raise exception 'NO_ELF'; end if;
  if v_elf.elf_name_changed_at is not null then raise exception 'ELF_NAME_ALREADY_CHANGED'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 20 then raise exception 'ELF_NAME_LENGTH'; end if;
  if public.normalize_elf_name(v_name) = public.normalize_elf_name(v_elf.elf_name) then raise exception 'ELF_NAME_SAME'; end if;
  if exists (select 1 from public.elves e where e.id <> v_elf.id
               and public.normalize_elf_name(e.elf_name) = public.normalize_elf_name(v_name)) then
    raise exception 'ELF_NAME_TAKEN';
  end if;

  -- drošības pārbaude: vecajam vārdam jādod tieši šī lietotāja pašreizējais e-pasts,
  -- citādi (piem., atšķirīga burtu pārveide) neko nemainām
  select u.email into v_old_email from auth.users u where u.id = v_uid;
  if v_old_email is distinct from public.elf_email(v_elf.elf_name) then raise exception 'ELF_EMAIL_MISMATCH'; end if;
  v_new_email := public.elf_email(v_name);
  if exists (select 1 from auth.users u where u.email = v_new_email and u.id <> v_uid) then
    raise exception 'ELF_NAME_TAKEN';
  end if;

  update public.elves set elf_name = v_name, elf_name_changed_at = now() where id = v_elf.id;
  update auth.users set email = v_new_email, updated_at = now() where id = v_uid;
  update auth.identities
     set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(v_new_email)),
         updated_at = now()
   where user_id = v_uid and provider = 'email';
  return v_name;
end;
$$;
revoke execute on function public.change_my_elf_name(text) from public, anon;
grant execute on function public.change_my_elf_name(text) to authenticated;

-- =====================================================================
--  6. KĀRTA: ADMINISTRATORS MAINA RŪĶA VĀRDU (jebkurā brīdī)
-- =====================================================================
-- Ģimenes vārdam "Leonards" piesaistītais konts ir administrators
update public.profiles set is_admin = true
 where id = (select user_id from public.family_members where display_name = 'Leonards')
   and is_admin is distinct from true;

-- Administrators nomaina jebkura lietotāja rūķa vārdu un reizē pieslēgšanās e-pastu
-- (lietotājs turpmāk ieiet ar jauno vārdu un to pašu paroli). Nav skaita ierobežojuma.
create or replace function public.admin_set_elf_name(p_user_id uuid, p_new_name text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_elf   public.elves%rowtype;
  v_name  text := public.nfc(regexp_replace(btrim(coalesce(p_new_name, '')), '\s+', ' ', 'g'));
  v_old_email text;
  v_new_email text;
begin
  if not public.is_admin() then raise exception 'NOT_ADMIN'; end if;
  select * into v_elf from public.elves where user_id = p_user_id for update;
  if not found then raise exception 'NO_ELF'; end if;
  if char_length(v_name) < 1 or char_length(v_name) > 20 then raise exception 'ELF_NAME_LENGTH'; end if;
  if public.normalize_elf_name(v_name) = public.normalize_elf_name(v_elf.elf_name) then
    if v_name = v_elf.elf_name then raise exception 'ELF_NAME_SAME'; end if;
    -- tikai lielie/mazie burti: e-pasts nemainās
    update public.elves set elf_name = v_name where id = v_elf.id;
    return v_name;
  end if;
  if exists (select 1 from public.elves e where e.id <> v_elf.id
               and public.normalize_elf_name(e.elf_name) = public.normalize_elf_name(v_name)) then
    raise exception 'ELF_NAME_TAKEN';
  end if;
  select u.email into v_old_email from auth.users u where u.id = p_user_id;
  if v_old_email is distinct from public.elf_email(v_elf.elf_name) then raise exception 'ELF_EMAIL_MISMATCH'; end if;
  v_new_email := public.elf_email(v_name);
  if exists (select 1 from auth.users u where u.email = v_new_email and u.id <> p_user_id) then
    raise exception 'ELF_NAME_TAKEN';
  end if;
  update public.elves set elf_name = v_name where id = v_elf.id;
  update auth.users set email = v_new_email, updated_at = now() where id = p_user_id;
  update auth.identities
     set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(v_new_email)),
         updated_at = now()
   where user_id = p_user_id and provider = 'email';
  return v_name;
end;
$$;
revoke execute on function public.admin_set_elf_name(uuid, text) from public, anon;
grant execute on function public.admin_set_elf_name(uuid, text) to authenticated;

-- PostgREST uzreiz ielādē jaunās tabulas un funkcijas
notify pgrst, 'reload schema';

-- =====================================================================
--  GATAVS! Lai sevi padarītu par administratoru, pēc reģistrācijas lapā
--  palaid (aizstāj ar SAVU rūķa vārdu):
--
--  update public.profiles set is_admin = true
--  where id = (select user_id from public.elves
--              where public.normalize_elf_name(elf_name) = public.normalize_elf_name('Mans Rūķa Vārds'));
-- =====================================================================
