import { compileTrack } from '@/content/compile';
import { DSA_CONTENT } from '@/content/tracks/dsa';
import { TrackRuntime } from './types';

export const DSA_TRACK: TrackRuntime = compileTrack(DSA_CONTENT);
