import { useSyncExternalStore } from 'react';
import { readStore, writeStore } from '@/lib/storage';

export type KitId = 'home' | 'away' | 'third';

export const KITS: Record<KitId, { label: string; fill: string; ink: string; bright: string; on: string; swatch: string }> = {
  home: { label: 'Home', fill: '#c8102e', ink: '#c8102e', bright: '#e8384f', on: '#ffffff', swatch: '#c8102e' },
  away: { label: 'Away', fill: '#12372a', ink: '#12372a', bright: '#3a9a74', on: '#ffffff', swatch: '#12372a' },
  third: { label: 'Third', fill: '#8fd1b3', ink: '#1d6b4e', bright: '#a8e6cc', on: '#0a0a0a', swatch: '#cfeee0' },
};

const KEY = 'kopend.kit';
const EVENT = 'kopend:kit';
let current: KitId | null = null;

export function getKit(): KitId {
  if (current) return current;
  const v = readStore(KEY);
  current = v === 'away' || v === 'third' ? v : 'home';
  return current;
}

export function setKit(id: KitId) {
  current = id;
  writeStore(KEY, id);
  window.dispatchEvent(new Event(EVENT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

export const useKit = () => useSyncExternalStore(subscribe, getKit, () => 'home' as KitId);
