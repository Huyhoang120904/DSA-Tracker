import * as React from 'react';
import { TrackRuntime } from './types';

const TrackContext = React.createContext<TrackRuntime | null>(null);

export interface TrackProviderProps {
  track: TrackRuntime;
  children: React.ReactNode;
}

export function TrackProvider({ track, children }: TrackProviderProps) {
  return <TrackContext.Provider value={track}>{children}</TrackContext.Provider>;
}

export function useTrack(): TrackRuntime {
  const track = React.useContext(TrackContext);
  if (!track) {
    throw new Error('useTrack() must be called inside <TrackProvider track={...}>.');
  }
  return track;
}
