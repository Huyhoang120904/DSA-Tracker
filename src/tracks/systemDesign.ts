import { compileTrack } from '@/content/compile';
import { SYSTEM_DESIGN_CONTENT } from '@/content/tracks/sysdesign';
import { TrackRuntime } from './types';

export const SYSTEM_DESIGN_TRACK: TrackRuntime = compileTrack(SYSTEM_DESIGN_CONTENT);
