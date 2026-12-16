import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Item, User } from '../utils/types';
import { supabase } from '../services/supabaseClient';
import * as db from '../services/supabaseData';

interface AppContextValue {
  user: User | null;
  items: Item[];
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, studentId: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  addItem: (data: Omit<Item, 'id' | 'createdAt' | 'status'>) => Promise<Item>;
  updateItem: (id: string, patch: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  uploadImage: (dataUrl: string) => Promise<string>;
  refreshItems: () => Promise<void>;
  liveEvents: SyncEvent[];
}

const AppContext = createContext<AppContextValue | null>(null);

// Lightweight change log for the live-sync indicator: recent database events
// (from realtime or polling refresh) with timestamps.
export interface SyncEvent {
  id: number;
  table: 'items' | 'chat_messages';
  kind: string;
  at: number;
}

let syncEventCounter = 0;

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liveEvents, setLiveEvents] = useState<SyncEvent[]>([]);
  const lastSyncAt = useRef<number>(Date.now());

  const refreshItems = useCallback(async () => {
    try {
      const list = await db.getActiveItems();
      setItems(list);
      setError(null);
      lastSyncAt.current = Date.now();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load items.');
    }
  }, []);

  const recordEvent = useCallback((table: SyncEvent['table'], kind: string) => {
    setLiveEvents((prev) => [
      { id: ++syncEventCounter, table, kind, at: Date.now() },
      ...prev.slice(0, 9),
    ]);
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ? await db.getSessionUser() : null);
      await refreshItems();
      if (mounted) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        db.getSessionUser().then((u) => setUser(u));
      } else {
        setUser(null);
      }
    });

    // Realtime: instant updates when any user posts or messages.
    const itemsChannel = supabase
      .channel('items-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, (payload) => {
        recordEvent('items', payload.eventType);
        void refreshItems();
      })
      .subscribe();

    const chatChannel = supabase
      .channel('chat-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
        recordEvent('chat_messages', payload.eventType);
      })
      .subscribe();

    // Fallback poll (also catches expiry transitions).
    const interval = setInterval(refreshItems, 15000);

    // Cross-tab fallback via localStorage storage events (realtime covers it,
    // but this keeps tabs in sync even if a realtime socket drops).
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'clf:sync-ping') void refreshItems();
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      void supabase.removeChannel(itemsChannel);
      void supabase.removeChannel(chatChannel);
      clearInterval(interval);
      window.removeEventListener('storage', onStorage);
    };
  }, [refreshItems, recordEvent]);

  const handleSignIn = useCallback(async (email: string, password: string) => {
    const u = await db.signIn(email, password);
    setUser(u);
    await refreshItems();
  }, [refreshItems]);

  const handleSignUp = useCallback(async (name: string, email: string, studentId: string, password: string) => {
    const u = await db.signUp(name, email, studentId, password);
    setUser(u);
    await refreshItems();
  }, [refreshItems]);

  const handleSignOut = useCallback(async () => {
    await db.signOutUser();
    setUser(null);
  }, []);

  const handleAddItem = useCallback(async (data: Omit<Item, 'id' | 'createdAt' | 'status'>) => {
    const item = await db.addItem(data);
    localStorage.setItem('clf:sync-ping', String(Date.now()));
    await refreshItems();
    return item;
  }, [refreshItems]);

  const handleUpdateItem = useCallback(async (id: string, patch: Partial<Item>) => {
    await db.updateItem(id, patch);
    localStorage.setItem('clf:sync-ping', String(Date.now()));
    await refreshItems();
  }, [refreshItems]);

  const handleDeleteItem = useCallback(async (id: string) => {
    await db.deleteItem(id);
    localStorage.setItem('clf:sync-ping', String(Date.now()));
    await refreshItems();
  }, [refreshItems]);

  const uploadImage = useCallback(async (dataUrl: string) => {
    if (!user) throw new Error('Sign in first.');
    return db.uploadItemImage(user.id, dataUrl);
  }, [user]);

  const value = useMemo<AppContextValue>(
    () => ({
      user, items, loading, error, liveEvents,
      signIn: handleSignIn, signUp: handleSignUp, signOut: handleSignOut,
      addItem: handleAddItem, updateItem: handleUpdateItem,
      deleteItem: handleDeleteItem, uploadImage, refreshItems,
    }),
    [user, items, loading, error, liveEvents, handleSignIn, handleSignUp, handleSignOut, handleAddItem, handleUpdateItem, handleDeleteItem, uploadImage, refreshItems],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
