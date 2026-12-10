import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isConfigured } from './supabase';
import { Account, fetchMyAccount } from './data';

interface AuthState {
  session: Session | null;
  account: Account | null;
  ready: boolean;
  refreshAccount: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [ready, setReady] = useState(!isConfigured);

  const refreshAccount = useCallback(async () => {
    try {
      setAccount(await fetchMyAccount());
    } catch {
      /* klusi — mēģinās vēlreiz */
    }
  }, []);

  useEffect(() => {
    if (!isConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const uid = session?.user?.id;
  useEffect(() => {
    if (uid) void refreshAccount();
    else setAccount(null);
  }, [uid, refreshAccount]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setAccount(null);
  }, []);

  return <Ctx.Provider value={{ session, account, ready, refreshAccount, signOut }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
