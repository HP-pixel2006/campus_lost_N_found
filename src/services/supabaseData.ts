import { supabase } from './supabaseClient';
import type { ChatMessage, Item, ItemType, User } from '../utils/types';
import { RETENTION_DAYS } from '../utils/types';

export class AuthError extends Error {}

const DAY_MS = 24 * 60 * 60 * 1000;

// ---- Row mapping ----

interface ItemRow {
  id: string;
  type: ItemType;
  title: string;
  category: string;
  description: string;
  location: string;
  date: string;
  image_url: string;
  status: 'active' | 'resolved';
  user_id: string;
  user_name: string;
  created_at: string;
}

function rowToItem(row: ItemRow): Item {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    category: row.category,
    description: row.description,
    location: row.location,
    date: row.date,
    imageUrl: row.image_url,
    status: row.status,
    userId: row.user_id,
    userName: row.user_name,
    createdAt: new Date(row.created_at).getTime(),
  };
}

// ---- 15-day retention ----

export function isExpired(item: Item, now = Date.now()): boolean {
  return now - item.createdAt > RETENTION_DAYS * DAY_MS;
}

export function daysLeft(item: Item, now = Date.now()): number {
  const ms = item.createdAt + RETENTION_DAYS * DAY_MS - now;
  return Math.max(0, Math.ceil(ms / DAY_MS));
}

// ---- Auth ----

export async function getSessionUser(): Promise<User | null> {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.user) return null;
  return mapAuthUser(data.session.user);
}

export async function signUp(name: string, email: string, studentId: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { name: name.trim(), student_id: studentId.trim() } },
  });
  if (error) throw new AuthError(error.message);
  if (!data.user) throw new AuthError('Sign up failed. Please try again.');

  // Wait for the session, then create the public profile row.
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({ id: data.user.id, name: name.trim(), student_id: studentId.trim() });
  if (profileError) throw new AuthError(profileError.message);

  return mapAuthUser(data.user);
}

export async function signIn(email: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw new AuthError(error.message === 'Invalid login credentials'
    ? 'Invalid email or password.'
    : error.message);
  return mapAuthUser(data.user);
}

export async function signOutUser(): Promise<void> {
  await supabase.auth.signOut();
}

function mapAuthUser(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): User {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    name: typeof meta.name === 'string' ? meta.name : 'Student',
    email: user.email ?? '',
    studentId: typeof meta.student_id === 'string' ? meta.student_id : '',
    password: '',
    createdAt: Date.now(),
  };
}

// ---- Items ----

export async function getActiveItems(): Promise<Item[]> {
  const since = new Date(Date.now() - RETENTION_DAYS * DAY_MS).toISOString();
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('status', 'active')
    .gte('created_at', since)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ItemRow[]).map(rowToItem);
}

export async function uploadItemImage(userId: string, dataUrl: string): Promise<string> {
  // data URL -> binary
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type.split('/')[1] || 'jpg';
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from('item-photos')
    .upload(path, blob, { contentType: blob.type, upsert: false });
  if (error) throw new Error(error.message);
  const { data: urlData } = supabase.storage.from('item-photos').getPublicUrl(path);
  return urlData.publicUrl;
}

export async function addItem(
  data: Omit<Item, 'id' | 'createdAt' | 'status'>,
): Promise<Item> {
  const { data: row, error } = await supabase
    .from('items')
    .insert({
      type: data.type,
      title: data.title,
      category: data.category,
      description: data.description,
      location: data.location,
      date: data.date,
      image_url: data.imageUrl,
      user_name: data.userName,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToItem(row as ItemRow);
}

export async function updateItem(id: string, patch: Partial<Item>): Promise<void> {
  const dbPatch: Record<string, unknown> = {};
  if (patch.type !== undefined) dbPatch.type = patch.type;
  if (patch.title !== undefined) dbPatch.title = patch.title;
  if (patch.category !== undefined) dbPatch.category = patch.category;
  if (patch.description !== undefined) dbPatch.description = patch.description;
  if (patch.location !== undefined) dbPatch.location = patch.location;
  if (patch.date !== undefined) dbPatch.date = patch.date;
  if (patch.imageUrl !== undefined) dbPatch.image_url = patch.imageUrl;
  if (patch.status !== undefined) dbPatch.status = patch.status;
  if (patch.userName !== undefined) dbPatch.user_name = patch.userName;
  const { error } = await supabase.from('items').update(dbPatch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// ---- Chat ----

interface ChatRow {
  id: string;
  item_id: string;
  from_user_id: string;
  from_user_name: string;
  body: string;
  created_at: string;
}

function rowToMessage(row: ChatRow): ChatMessage {
  return {
    id: row.id,
    itemId: row.item_id,
    fromUserId: row.from_user_id,
    fromUserName: row.from_user_name,
    body: row.body,
    createdAt: new Date(row.created_at).getTime(),
  };
}

export async function getMessages(itemId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('item_id', itemId)
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as ChatRow[]).map(rowToMessage);
}

export async function addMessage(msg: Omit<ChatMessage, 'id' | 'createdAt'>): Promise<ChatMessage> {
  const { data: row, error } = await supabase
    .from('chat_messages')
    .insert({
      item_id: msg.itemId,
      from_user_id: msg.fromUserId,
      from_user_name: msg.fromUserName,
      body: msg.body,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return rowToMessage(row as ChatRow);
}

export async function getThreads(userId: string, items: Item[]): Promise<Array<{ itemId: string; messages: ChatMessage[] }>> {
  // Threads the user participates in: messages on their own items (received)
  // plus messages they sent on anyone's items.
  const myItemIds = items.filter((i) => i.userId === userId).map((i) => i.id);
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .or(
      myItemIds.length
        ? `from_user_id.eq.${userId},item_id.in.(${myItemIds.join(',')})`
        : `from_user_id.eq.${userId}`,
    )
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  const byItem = new Map<string, ChatMessage[]>();
  for (const r of data as ChatRow[]) {
    const list = byItem.get(r.item_id) ?? [];
    list.push(rowToMessage(r));
    byItem.set(r.item_id, list);
  }
  return [...byItem.entries()].map(([itemId, messages]) => ({ itemId, messages }));
}
