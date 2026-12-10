import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && key);

export const supabase: SupabaseClient = createClient(
  url || 'https://not-configured.supabase.co',
  key || 'not-configured',
  {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: 'kokoteam-auth' },
    realtime: { params: { eventsPerSecond: 5 } },
  },
);

export const PASSWORD_SUFFIX = '::koko2027';
export const EMAIL_DOMAIN = 'rukis.kokoteam.app';
export const MAX_GIFTS = 15;
export const MAX_ELF_NAME = 20;
export const MAX_WISH = 300;
