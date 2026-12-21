import { compileTrack } from '@/content/compile';
import { DEVOPS_CONTENT } from '@/content/tracks/devops';
import { TrackRuntime } from './types';

export const DEVOPS_TRACK: TrackRuntime = compileTrack(DEVOPS_CONTENT);
