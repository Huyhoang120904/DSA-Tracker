import { TrackId } from '@/data/types';
import { TrackRuntime } from './types';

export const TRACK_IDS: readonly TrackId[] = ['dsa', 'sysdesign'] as const;

const trackPromiseCache = new Map<TrackId, Promise<TrackRuntime>>();

export function loadTrack(id: TrackId): Promise<TrackRuntime> {
  const cached = trackPromiseCache.get(id);
  if (cached) return cached;

  const promise =
    id === 'sysdesign'
      ? import('./systemDesign').then((mod) => mod.SYSTEM_DESIGN_TRACK)
      : import('./dsa').then((mod) => mod.DSA_TRACK);

  trackPromiseCache.set(id, promise);
  promise.catch(() => {
    trackPromiseCache.delete(id);
  });
  return promise;
}
