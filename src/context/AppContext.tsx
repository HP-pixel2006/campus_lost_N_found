import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshItems = useCallback(async () => {
    try {
      const list = await db.getActiveItems();
      setItems(list);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load items.');
    }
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

    // refresh feed periodically so new posts from other users show up
    const interval = setInterval(refreshItems, 15000);

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      clearInterval(interval);
    };
  }, [refreshItems]);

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
    await refreshItems();
    return item;
  }, [refreshItems]);

  const handleUpdateItem = useCallback(async (id: string, patch: Partial<Item>) => {
    await db.updateItem(id, patch);
    await refreshItems();
  }, [refreshItems]);

  const handleDeleteItem = useCallback(async (id: string) => {
    await db.deleteItem(id);
    await refreshItems();
  }, [refreshItems]);

  const uploadImage = useCallback(async (dataUrl: string) => {
    if (!user) throw new Error('Sign in first.');
    return db.uploadItemImage(user.id, dataUrl);
  }, [user]);

  const value = useMemo<AppContextValue>(
    () => ({
      user, items, loading, error,
      signIn: handleSignIn, signUp: handleSignUp, signOut: handleSignOut,
      addItem: handleAddItem, updateItem: handleUpdateItem,
      deleteItem: handleDeleteItem, uploadImage, refreshItems,
    }),
    [user, items, loading, error, handleSignIn, handleSignUp, handleSignOut, handleAddItem, handleUpdateItem, handleDeleteItem, uploadImage, refreshItems],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
