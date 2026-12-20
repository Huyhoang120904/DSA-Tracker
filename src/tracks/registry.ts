import { TrackId } from '@/data/types';
import { DSA_TRACK } from './dsa';
import { TrackRuntime } from './types';

export const TRACK_IDS: readonly TrackId[] = ['dsa', 'sysdesign'] as const;

export async function loadTrack(id: TrackId): Promise<TrackRuntime> {
  if (id === 'sysdesign') {
    const mod = await import('./systemDesign');
    return mod.SYSTEM_DESIGN_TRACK;
  }
  return DSA_TRACK;
}
