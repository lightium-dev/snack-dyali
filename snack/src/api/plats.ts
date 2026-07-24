import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './axios';
import type { Plat, PlatInput } from '../types/plat';

const CACHE_KEY = 'snack-cache';
const PENDING_KEY = 'snack-pending';

export async function getCachedPlats(): Promise<Plat[]> {
  const raw = await AsyncStorage.getItem(CACHE_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as Plat[];
  } catch {
    return [];
  }
}

export async function saveCachedPlats(plats: Plat[]): Promise<void> {
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(plats));
}

export async function fetchPlats(): Promise<Plat[]> {
  const { data } = await api.get<Plat[]>('/plats');
  await saveCachedPlats(data);
  return data;
}

export async function getPlatById(id: number): Promise<Plat> {
  const { data } = await api.get<Plat>(`/plats/${id}`);
  return data;
}

async function queuePendingChange(change: { type: 'create' | 'update' | 'delete'; payload?: unknown; id?: number }): Promise<void> {
  const current = await getPendingChanges();
  const next = [...current, change];
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(next));
}

async function getPendingChanges(): Promise<Array<{ type: 'create' | 'update' | 'delete'; payload?: unknown; id?: number }>> {
  const raw = await AsyncStorage.getItem(PENDING_KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as Array<{ type: 'create' | 'update' | 'delete'; payload?: unknown; id?: number }>;
  } catch {
    return [];
  }
}

async function clearPendingChanges(): Promise<void> {
  await AsyncStorage.removeItem(PENDING_KEY);
}

export async function createPlat(payload: PlatInput): Promise<Plat> {
  try {
    const { data } = await api.post<Plat>('/plats', payload);
    const cached = await getCachedPlats();
    await saveCachedPlats([data, ...cached.filter((item) => item.id !== data.id)]);
    return data;
  } catch (error) {
    const localItem: Plat = {
      id: Date.now(),
      ...payload,
      created_at: new Date().toISOString(),
    };
    const cached = await getCachedPlats();
    await saveCachedPlats([localItem, ...cached]);
    await queuePendingChange({ type: 'create', payload });
    throw error;
  }
}

export async function updatePlat(id: number, payload: Partial<PlatInput>): Promise<Plat> {
  try {
    const { data } = await api.put<Plat>(`/plats/${id}`, payload);
    const cached = await getCachedPlats();
    await saveCachedPlats(cached.map((item) => (item.id === id ? data : item)));
    return data;
  } catch (error) {
    const cached = await getCachedPlats();
    const current = cached.find((item) => item.id === id);
    if (current) {
      const updated = { ...current, ...payload };
      await saveCachedPlats(cached.map((item) => (item.id === id ? updated : item)));
      await queuePendingChange({ type: 'update', payload, id });
      return updated;
    }
    throw error;
  }
}

export async function deletePlat(id: number): Promise<void> {
  try {
    await api.delete(`/plats/${id}`);
    const cached = await getCachedPlats();
    await saveCachedPlats(cached.filter((item) => item.id !== id));
  } catch (error) {
    const cached = await getCachedPlats();
    await saveCachedPlats(cached.filter((item) => item.id !== id));
    await queuePendingChange({ type: 'delete', id });
    throw error;
  }
}

export async function syncPendingChanges(): Promise<number> {
  const pending = await getPendingChanges();
  if (!pending.length) return 0;

  const cached = await getCachedPlats();

  for (const change of pending) {
    try {
      if (change.type === 'create' && change.payload) {
        await api.post<Plat>('/plats', change.payload as PlatInput);
      }

      if (change.type === 'update' && change.id && change.payload) {
        await api.put<Plat>(`/plats/${change.id}`, change.payload as Partial<PlatInput>);
      }

      if (change.type === 'delete' && change.id) {
        await api.delete(`/plats/${change.id}`);
      }
    } catch {
      // keep the queued change for the next sync pass
      continue;
    }
  }

  await clearPendingChanges();
  const fresh = await fetchPlats();
  if (fresh.length) {
    await saveCachedPlats(fresh);
  } else {
    await saveCachedPlats(cached);
  }

  return pending.length;
}
