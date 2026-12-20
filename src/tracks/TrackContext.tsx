import * as React from 'react';
import { DSA_TRACK } from './dsa';
import { TrackRuntime } from './types';

const TrackContext = React.createContext<TrackRuntime>(DSA_TRACK);

export interface TrackProviderProps {
  track: TrackRuntime;
  children: React.ReactNode;
}

export function TrackProvider({ track, children }: TrackProviderProps) {
  return <TrackContext.Provider value={track}>{children}</TrackContext.Provider>;
}

export function useTrack(): TrackRuntime {
  return React.useContext(TrackContext);
}
