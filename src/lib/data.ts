import { tr } from '../i18n';
import errors from '../i18n/errors';
import { supabase, MAX_GIFTS } from './supabase';
import { resizeToWebp } from './image';

export interface Profile {
  id: string;
  real_name: string;
  is_admin: boolean;
  created_at: string;
}

export interface Elf {
  id: string;
  elf_name: string;
  avatar_url: string | null;
}

export interface Gift {
  id: string;
  owner_id: string;
  title: string;
  image_url: string | null;
  link_or_tip: string | null;
  position: number;
  created_at: string;
}

export interface Claim {
  gift_id: string;
  elf_id: string;
  created_at: string;
}

export interface Wish {
  id: string;
  elf_id: string;
  text: string;
  kind?: 'wish' | 'astro';
  created_at: string;
}

export interface Account {
  user_id: string;
  real_name: string;
  is_admin: boolean;
  elf_id: string | null;
  elf_name: string | null;
  avatar_url: string | null;
  password_plain: string | null;
  elf_name_changed?: boolean | null;
}

export interface ShoppingItem {
  gift_id: string;
  title: string;
  image_url: string | null;
  link_or_tip: string | null;
  owner_id: string;
  owner_name: string;
  purchased: boolean;
  claimed_at: string;
}

export interface AdminUser {
  user_id: string;
  real_name: string;
  elf_name: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  gift_count: number;
  created_at: string;
  member_id: string | null;
  member_name: string | null;
}

/** Rinda dāvanu redaktorā (reģistrācijā un profilā) */
export interface GiftDraft {
  key: string;
  id?: string;
  title: string;
  link_or_tip: string;
  image_url: string | null; // jau augšupielādēta bilde
  file?: Blob | null; // jauna bilde (vēl nav augšupielādēta)
  preview?: string | null; // object URL priekšskatījumam
}

/** Visu tekstu (arī no datubāzes) normalizējam uz Unicode NFC, lai garumzīmes attēlojas pareizi. */
export function nfc<T>(v: T): T {
  if (typeof v === 'string') return v.normalize('NFC') as T;
  if (Array.isArray(v)) return v.map(nfc) as T;
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) o[k] = nfc(x);
    return o as T;
  }
  return v;
}

export function newDraft(): GiftDraft {
  return { key: Math.random().toString(36).slice(2), title: '', link_or_tip: '', image_url: null };
}

// ----------------------------------------------------------------------
//  Kļūdu paziņojumi (teksti: src/i18n/errors.ts)
// ----------------------------------------------------------------------
export function errorText(err: unknown): string {
  const e = tr(errors);
  const anyErr = err as { message?: string; code?: string; status?: number } | null;
  const msg = anyErr?.message || String(err || '');
  const code = anyErr?.code;
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(msg)) return e.network;
  if (/elves_avatar_unique/.test(msg)) return e.avatarTaken;
  if (/elves_avatar_preset|INVALID_AVATAR/.test(msg)) return e.avatarInvalid;
  if (/family_members_name_unique/.test(msg)) return e.nameExists;
  if (/ELF_NAME_ALREADY_CHANGED/.test(msg)) return e.elfNameChanged;
  if (/ELF_NAME_TAKEN|elves_elf_name_unique/.test(msg)) return e.elfTaken;
  if (/ELF_NAME_SAME/.test(msg)) return e.elfNameSame;
  if (/ELF_NAME_LENGTH/.test(msg)) return e.elfNameLength;
  if (/ELF_EMAIL_MISMATCH|NO_ELF/.test(msg)) return e.elfNameUnavailable;
  if (code === '23505') return e.duplicate;
  if (/GIFT_LIMIT/.test(msg)) return e.giftLimit;
  if (/NOT_ADMIN/.test(msg)) return e.notAdmin;
  if (/MEMBER_TAKEN/.test(msg)) return e.memberTaken;
  if (/ALREADY_BOUND/.test(msg)) return e.alreadyBound;
  if (/NO_SELF_VOTE/.test(msg)) return e.noSelfVote;
  if (/VOTING_CLOSED/.test(msg)) return e.votingClosed;
  if (/NOT_A_FAMILY_MEMBER/.test(msg)) return e.notFamily;
  if (/Invalid login credentials/i.test(msg)) return e.badLogin;
  if (/already registered|already exists|Database error saving new user/i.test(msg)) return e.elfTaken;
  if (/rate limit/i.test(msg)) return e.rateLimit;
  if (/row-level security|permission denied/i.test(msg)) return e.forbidden;
  if (/JWT|session/i.test(msg)) return e.session;
  return e.generic + msg;
}

// ----------------------------------------------------------------------
//  Lasīšana
// ----------------------------------------------------------------------
export async function fetchBoard(loggedIn: boolean) {
  const [profiles, gifts, elves, claims] = await Promise.all([
    supabase.from('profiles').select('id, real_name, is_admin, created_at').order('created_at'),
    supabase
      .from('gifts')
      .select('id, owner_id, title, image_url, link_or_tip, position, created_at')
      .order('position')
      .order('created_at'),
    supabase.from('elves').select('id, elf_name, avatar_url'),
    loggedIn
      ? supabase.from('claims').select('gift_id, elf_id, created_at')
      : Promise.resolve({ data: [] as Claim[], error: null }),
  ]);
  for (const r of [profiles, gifts, elves, claims]) if (r.error) throw r.error;
  return nfc({
    profiles: (profiles.data || []) as Profile[],
    gifts: (gifts.data || []) as Gift[],
    elves: (elves.data || []) as Elf[],
    claims: (claims.data || []) as Claim[],
  });
}

export async function fetchMyAccount(): Promise<Account | null> {
  const { data, error } = await supabase.rpc('get_my_account');
  if (error) throw error;
  const row = (data as Account[] | null)?.[0];
  return row ? nfc(row) : null;
}

/** Administrators maina jebkura lietotāja rūķa vārdu (un pieslēgšanās datus) */
export async function adminSetElfName(userId: string, name: string): Promise<string> {
  const { data, error } = await supabase.rpc('admin_set_elf_name', { p_user_id: userId, p_new_name: name });
  if (error) throw error;
  return String(data);
}

/** Vienreizēja rūķa vārda maiņa (reizē mainās arī pieslēgšanās dati) */
export async function changeMyElfName(name: string): Promise<string> {
  const { data, error } = await supabase.rpc('change_my_elf_name', { p_new_name: name });
  if (error) throw error;
  return String(data);
}

export async function fetchMyGifts(userId: string): Promise<Gift[]> {
  const { data, error } = await supabase
    .from('gifts')
    .select('id, owner_id, title, image_url, link_or_tip, position, created_at')
    .eq('owner_id', userId)
    .order('position')
    .order('created_at');
  if (error) throw error;
  return nfc((data || []) as Gift[]);
}

export async function fetchShoppingList(): Promise<ShoppingItem[]> {
  const { data, error } = await supabase.rpc('my_shopping_list');
  if (error) throw error;
  return nfc((data || []) as ShoppingItem[]);
}

export async function fetchWishes() {
  const [wishes, elves] = await Promise.all([
    supabase.from('wishes').select('id, elf_id, text, kind, created_at').order('created_at', { ascending: false }).limit(300),
    supabase.from('elves').select('id, elf_name, avatar_url'),
  ]);
  if (wishes.error) throw wishes.error;
  if (elves.error) throw elves.error;
  return nfc({ wishes: (wishes.data || []) as Wish[], elves: (elves.data || []) as Elf[] });
}

// ----------------------------------------------------------------------
//  Rakstīšana
// ----------------------------------------------------------------------
export async function claimGift(giftId: string) {
  const { error } = await supabase.from('claims').insert({ gift_id: giftId });
  if (error) throw error;
}

export async function unclaimGift(giftId: string) {
  const { error } = await supabase.from('claims').delete().eq('gift_id', giftId);
  if (error) throw error;
}

export async function setPurchased(giftId: string, value: boolean) {
  const { error } = await supabase.rpc('set_purchased', { p_gift: giftId, p_value: value });
  if (error) throw error;
}

export async function addWish(text: string, kind: 'wish' | 'astro' = 'wish') {
  const { error } = await supabase.from('wishes').insert({ text: text.normalize('NFC'), kind });
  if (error) throw error;
}

export async function deleteWish(id: string) {
  const { error } = await supabase.from('wishes').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteGift(id: string) {
  const { error } = await supabase.from('gifts').delete().eq('id', id);
  if (error) throw error;
}

function rid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function publicUrl(path: string) {
  return supabase.storage.from('images').getPublicUrl(path).data.publicUrl;
}

export async function uploadGiftImage(userId: string, file: Blob): Promise<string> {
  const webp = await resizeToWebp(file, 1200, 0.82);
  const path = `gifts/${userId}/${rid()}.webp`;
  const { error } = await supabase.storage.from('images').upload(path, webp, {
    contentType: 'image/webp',
    cacheControl: '31536000',
  });
  if (error) throw error;
  return publicUrl(path);
}

/** Avatārs: tikai gatavais "preset:N" (rūķi ir anonīmi). */
export async function saveAvatar(elfId: string, avatar: string): Promise<string> {
  if (!/^preset:([1-9]|10)$/.test(avatar)) throw new Error('INVALID_AVATAR');
  const { error } = await supabase.from('elves').update({ avatar_url: avatar }).eq('id', elfId);
  if (error) throw error;
  return avatar;
}
/** Gatavie avatāri, kurus jau izmanto kāds rūķis. */
export async function fetchTakenAvatars(): Promise<string[]> {
  const { data, error } = await supabase.from('elves').select('avatar_url').not('avatar_url', 'is', null);
  if (error) throw error;
  return (data || []).map((r: { avatar_url: string }) => r.avatar_url);
}

/** Mēģina izdzēst vecu bildi no krātuves (kļūdas ignorē). */
export async function removeStoredImage(url: string | null | undefined) {
  if (!url || !url.includes('/storage/v1/object/public/images/')) return;
  const path = url.split('/storage/v1/object/public/images/')[1];
  if (path) await supabase.storage.from('images').remove([decodeURIComponent(path)]).catch(() => {});
}

/**
 * Saglabā dāvanu sarakstu: augšupielādē jaunās bildes, atjaunina esošās,
 * pievieno jaunās, dzēš izņemtās. `drafts` tiek mainīti uz vietas (id, image_url),
 * lai atkārtots mēģinājums pēc kļūdas neko nedublētu.
 */
export async function saveGiftList(userId: string, drafts: GiftDraft[], existing: Gift[]) {
  const rows = drafts.filter((d) => d.title.trim() !== '');
  if (rows.length > MAX_GIFTS) throw new Error('GIFT_LIMIT');

  // 1) Bildes
  for (const d of rows) {
    if (d.file) {
      const old = d.image_url;
      d.image_url = await uploadGiftImage(userId, d.file);
      d.file = null;
      if (old) void removeStoredImage(old);
    }
  }

  // 2) Dzēšam izņemtās (vispirms, lai neaizķertos 15 limits)
  const keep = new Set(rows.filter((d) => d.id).map((d) => d.id));
  const removed = existing.filter((g) => !keep.has(g.id));
  if (removed.length) {
    const { error } = await supabase.from('gifts').delete().in('id', removed.map((g) => g.id));
    if (error) throw error;
    removed.forEach((g) => void removeStoredImage(g.image_url));
  }

  // 3) Atjauninām / pievienojam
  for (let i = 0; i < rows.length; i++) {
    const d = rows[i];
    const payload = {
      title: d.title.trim().normalize('NFC'),
      link_or_tip: d.link_or_tip.trim().normalize('NFC') || null,
      image_url: d.image_url,
      position: i,
    };
    if (d.id) {
      const before = existing.find((g) => g.id === d.id);
      if (
        before &&
        before.title === payload.title &&
        (before.link_or_tip || null) === payload.link_or_tip &&
        before.image_url === payload.image_url &&
        before.position === payload.position
      )
        continue;
      const { error } = await supabase.from('gifts').update(payload).eq('id', d.id);
      if (error) throw error;
    } else {
      // id ģenerējam paši, lai pēc tīkla kļūdas varētu droši atkārtot
      const id = crypto.randomUUID();
      const { error } = await supabase.from('gifts').insert({ id, ...payload });
      if (error && error.code !== '23505') throw error;
      d.id = id;
    }
  }
}

// Administrators
export async function adminListUsers(): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw error;
  return nfc((data || []) as AdminUser[]);
}
export async function adminResetPassword(userId: string, password: string) {
  const { error } = await supabase.rpc('admin_reset_password', { p_user_id: userId, p_new_password: password });
  if (error) throw error;
}
export async function adminDeleteUser(userId: string) {
  const { error } = await supabase.rpc('admin_delete_user', { p_user_id: userId });
  if (error) throw error;
}

// ----------------------------------------------------------------------
//  Ģimenes saraksts
// ----------------------------------------------------------------------
export interface FamilyMember {
  id: string;
  display_name: string;
  display_name_ru: string | null;
  position: number;
  user_id: string | null;
}

export async function fetchFamily(): Promise<FamilyMember[]> {
  const { data, error } = await supabase
    .from('family_members')
    .select('id, display_name, display_name_ru, position, user_id')
    .order('position')
    .order('created_at');
  if (error) throw error;
  return nfc((data || []) as FamilyMember[]);
}
export async function claimFamilyMember(memberId: string) {
  const { error } = await supabase.rpc('claim_family_member', { p_member: memberId });
  if (error) throw error;
}
export async function adminAddMember(name: string) {
  const { error } = await supabase.rpc('admin_add_member', { p_name: name.trim().normalize('NFC') });
  if (error) throw error;
}
export async function adminRenameMember(id: string, name: string) {
  const { error } = await supabase.rpc('admin_rename_member', { p_member: id, p_name: name.trim().normalize('NFC') });
  if (error) throw error;
}
export async function adminSetMemberRu(id: string, nameRu: string) {
  const { error } = await supabase.rpc('admin_set_member_ru', { p_member: id, p_name_ru: nameRu.trim().normalize('NFC') });
  if (error) throw error;
}
export async function adminUnbindMember(id: string) {
  const { error } = await supabase.rpc('admin_unbind_member', { p_member: id });
  if (error) throw error;
}
export async function adminBindMember(id: string, userId: string) {
  const { error } = await supabase.rpc('admin_bind_member', { p_member: id, p_user: userId });
  if (error) throw error;
}

// ----------------------------------------------------------------------
//  Gada balvas
// ----------------------------------------------------------------------
export interface Vote {
  nomination_id: number;
  candidate_member_id: string;
}
export interface AwardResult {
  nomination_id: number;
  candidate_member_id: string;
  display_name: string;
  display_name_ru: string | null;
  votes: number;
}
export async function fetchMyVotes(): Promise<Vote[]> {
  const { data, error } = await supabase.from('votes').select('nomination_id, candidate_member_id');
  if (error) throw error;
  return (data || []) as Vote[];
}
export async function castVote(nomination: number, candidate: string) {
  const { error } = await supabase.rpc('cast_vote', { p_nomination: nomination, p_candidate: candidate });
  if (error) throw error;
}
export async function fetchAwardProgress(): Promise<{ voted: number; total: number }> {
  const { data, error } = await supabase.rpc('award_progress');
  if (error) throw error;
  const row = (data as { voted: number; total: number }[] | null)?.[0];
  return row || { voted: 0, total: 0 };
}
export async function fetchAwardResults(): Promise<AwardResult[]> {
  const { data, error } = await supabase.rpc('award_results');
  if (error) throw error;
  return nfc((data || []) as AwardResult[]);
}
