const memoryFallback = new Map<string, string>();

export interface SavedStats {
  clears: number;
  bestTurn: number | null;
  muted: boolean;
}

const DEFAULT_STATS: SavedStats = {
  clears: 0,
  bestTurn: null,
  muted: false,
};

export async function loadSavedStats(): Promise<SavedStats> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const data = await Promise.race([
        pfStorage.get<Partial<SavedStats>>('neon_invasion_stats', DEFAULT_STATS),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (data) {
        return { ...DEFAULT_STATS, ...data };
      }
    }
  } catch {
    // Fallback below
  }

  try {
    const raw = window.localStorage.getItem('neon_invasion_stats');
    if (raw) {
      return { ...DEFAULT_STATS, ...JSON.parse(raw) };
    }
  } catch {
    const rawMem = memoryFallback.get('neon_invasion_stats');
    if (rawMem) {
      try {
        return { ...DEFAULT_STATS, ...JSON.parse(rawMem) };
      } catch {
        // ignore
      }
    }
  }
  return { ...DEFAULT_STATS };
}

export async function saveStats(stats: SavedStats): Promise<void> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.set('neon_invasion_stats', stats);
      return;
    }
  } catch {
    // Fallback below
  }

  const serialized = JSON.stringify(stats);
  try {
    window.localStorage.setItem('neon_invasion_stats', serialized);
  } catch {
    memoryFallback.set('neon_invasion_stats', serialized);
  }
}
