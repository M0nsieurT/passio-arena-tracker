import rawArenaData from '../data/arena-data.json';
import { type ArenaData } from '../types/arena';

export const ARENA_STORAGE_KEY = 'passio_arena_tracker:arena_data:v2';

export function getDefaultArenaData(): ArenaData {
  return structuredClone(rawArenaData as unknown as ArenaData);
}

export function loadArenaData(): ArenaData {
  try {
    const raw = localStorage.getItem(ARENA_STORAGE_KEY);
    if (!raw) return getDefaultArenaData();
    const parsed = JSON.parse(raw) as Partial<ArenaData>;
    if (
      !parsed ||
      !parsed.meta ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.duosCatalog) ||
      !Array.isArray(parsed.strategies)
    ) {
      return getDefaultArenaData();
    }
    return parsed as ArenaData;
  } catch {
    return getDefaultArenaData();
  }
}

export function saveArenaData(data: ArenaData): void {
  try {
    localStorage.setItem(ARENA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetArenaData(): ArenaData {
  localStorage.removeItem(ARENA_STORAGE_KEY);
  return getDefaultArenaData();
}

export function downloadArenaJson(data: ArenaData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const dateSlug = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fc-gueux-arene-${dateSlug}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function parseArenaJsonFile(file: File): Promise<ArenaData> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<ArenaData>;
  if (
    !parsed ||
    !parsed.meta ||
    !Array.isArray(parsed.members) ||
    !Array.isArray(parsed.duosCatalog)
  ) {
    throw new Error(
      'Fichier JSON invalide : structure ArenaData attendue (meta, members, duosCatalog...).'
    );
  }
  return parsed as ArenaData;
}
