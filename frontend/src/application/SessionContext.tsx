import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Account } from '@/domain/types';
import type { RegisterInput } from '@/domain/ports';
import { useRepositories } from './RepositoriesContext';

interface SessionState {
  account: Account | null;
  loading: boolean;
  login(email: string, password: string): Promise<Account>;
  register(input: RegisterInput): Promise<Account>;
  logout(): Promise<void>;
  /** Reemplaza la cuenta en memoria tras editar perfil o rol. */
  setAccount(a: Account): void;
}

const Ctx = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { auth } = useRepositories();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    auth.currentAccount().then((a) => { if (alive) { setAccount(a); setLoading(false); } });
    return () => { alive = false; };
  }, [auth]);

  const login = useCallback(async (e: string, p: string) => {
    const a = await auth.login(e, p); setAccount(a); return a;
  }, [auth]);
  const register = useCallback(async (i: RegisterInput) => {
    const a = await auth.register(i); setAccount(a); return a;
  }, [auth]);
  const logout = useCallback(async () => { await auth.logout(); setAccount(null); }, [auth]);

  const value = useMemo(() => ({ account, loading, login, register, logout, setAccount }),
    [account, loading, login, register, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession debe usarse dentro de <SessionProvider>.');
  return s;
}
