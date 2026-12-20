import { CONTENT_SCHEMA_VERSION, defineTrack, type DsaLesson } from '@/content/schema';
import { DSA_FOUNDATIONS } from './foundations';
import { DSA_QUICK_REF, DSA_TOOLKIT } from './toolkit';
import { DSA_RESOURCES } from './resources';
import { DSA_TRACK_META } from './track';
import { week01 } from './weeks/week-01';
import { week02 } from './weeks/week-02';
import { week03 } from './weeks/week-03';
import { week04 } from './weeks/week-04';
import { week05 } from './weeks/week-05';
import { week06 } from './weeks/week-06';
import { week07 } from './weeks/week-07';
import { week08 } from './weeks/week-08';
import { week09 } from './weeks/week-09';
import { week10 } from './weeks/week-10';
import { week11 } from './weeks/week-11';
import { week12 } from './weeks/week-12';
import { week13 } from './weeks/week-13';
import { week14 } from './weeks/week-14';
import { week15 } from './weeks/week-15';

export const DSA_CONTENT = defineTrack<DsaLesson>({
  schemaVersion: CONTENT_SCHEMA_VERSION,
  ...DSA_TRACK_META,
  foundations: DSA_FOUNDATIONS,
  resources: DSA_RESOURCES,
  toolkit: DSA_TOOLKIT,
  quickRef: DSA_QUICK_REF,
  weeks: [
    week01,
    week02,
    week03,
    week04,
    week05,
    week06,
    week07,
    week08,
    week09,
    week10,
    week11,
    week12,
    week13,
    week14,
    week15,
  ],
});
