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

export function newDraft(): GiftDraft {
  return { key: Math.random().toString(36).slice(2), title: '', link_or_tip: '', image_url: null };
}

// ----------------------------------------------------------------------
//  Kļūdu paziņojumi latviski
// ----------------------------------------------------------------------
export function errorText(err: unknown): string {
  const anyErr = err as { message?: string; code?: string; status?: number } | null;
  const msg = anyErr?.message || String(err || '');
  const code = anyErr?.code;
  if (/Failed to fetch|NetworkError|Load failed|network/i.test(msg))
    return 'Neizdevās sazināties ar serveri. Pārbaudi interneta savienojumu un mēģini vēlreiz.';
  if (code === '23505') return 'Kāds rūķis bija ātrāks!';
  if (/GIFT_LIMIT/.test(msg)) return '15 vēlmes ir maksimums, pat rūķiem ir robežas!';
  if (/NOT_ADMIN/.test(msg)) return 'Šo var darīt tikai administrators.';
  if (/Invalid login credentials/i.test(msg))
    return 'Rūķa vārds vai parole nav pareizi. Ja esi aizmirsis, prasi administratoram.';
  if (/already registered|already exists/i.test(msg)) return 'Šāds rūķa vārds jau ir aizņemts. Izdomā citu!';
  if (/Database error saving new user/i.test(msg)) return 'Šāds rūķa vārds jau ir aizņemts. Izdomā citu!';
  if (/rate limit/i.test(msg)) return 'Pārāk daudz mēģinājumu. Pagaidi minūti un mēģini vēlreiz.';
  if (/row-level security|permission denied/i.test(msg)) return 'Tev nav atļaujas to darīt.';
  if (/JWT|session/i.test(msg)) return 'Sesija beigusies. Lūdzu, pieslēdzies vēlreiz.';
  return 'Kaut kas nogāja greizi: ' + msg;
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
  return {
    profiles: (profiles.data || []) as Profile[],
    gifts: (gifts.data || []) as Gift[],
    elves: (elves.data || []) as Elf[],
    claims: (claims.data || []) as Claim[],
  };
}

export async function fetchMyAccount(): Promise<Account | null> {
  const { data, error } = await supabase.rpc('get_my_account');
  if (error) throw error;
  const row = (data as Account[] | null)?.[0];
  return row || null;
}

export async function fetchMyGifts(userId: string): Promise<Gift[]> {
  const { data, error } = await supabase
    .from('gifts')
    .select('id, owner_id, title, image_url, link_or_tip, position, created_at')
    .eq('owner_id', userId)
    .order('position')
    .order('created_at');
  if (error) throw error;
  return (data || []) as Gift[];
}

export async function fetchShoppingList(): Promise<ShoppingItem[]> {
  const { data, error } = await supabase.rpc('my_shopping_list');
  if (error) throw error;
  return (data || []) as ShoppingItem[];
}

export async function fetchWishes() {
  const [wishes, elves] = await Promise.all([
    supabase.from('wishes').select('id, elf_id, text, created_at').order('created_at', { ascending: false }).limit(300),
    supabase.from('elves').select('id, elf_name, avatar_url'),
  ]);
  if (wishes.error) throw wishes.error;
  if (elves.error) throw elves.error;
  return { wishes: (wishes.data || []) as Wish[], elves: (elves.data || []) as Elf[] };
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

export async function addWish(text: string) {
  const { error } = await supabase.from('wishes').insert({ text });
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

/** Avatārs: jau apgriezts 400×400 WebP vai "preset:N" */
export async function saveAvatar(elfId: string, avatar: Blob | string): Promise<string> {
  let url: string;
  if (typeof avatar === 'string') {
    url = avatar;
  } else {
    const path = `avatars/${elfId}/${rid()}.webp`;
    const { error } = await supabase.storage.from('images').upload(path, avatar, {
      contentType: 'image/webp',
      cacheControl: '31536000',
    });
    if (error) throw error;
    url = publicUrl(path);
  }
  const { error } = await supabase.from('elves').update({ avatar_url: url }).eq('id', elfId);
  if (error) throw error;
  return url;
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
      title: d.title.trim(),
      link_or_tip: d.link_or_tip.trim() || null,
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

export async function updateRealName(userId: string, realName: string) {
  const { error } = await supabase.from('profiles').update({ real_name: realName.trim() }).eq('id', userId);
  if (error) throw error;
}

// Administrators
export async function adminListUsers(): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw error;
  return (data || []) as AdminUser[];
}
export async function adminResetPassword(userId: string, password: string) {
  const { error } = await supabase.rpc('admin_reset_password', { p_user_id: userId, p_new_password: password });
  if (error) throw error;
}
export async function adminDeleteUser(userId: string) {
  const { error } = await supabase.rpc('admin_delete_user', { p_user_id: userId });
  if (error) throw error;
}
