import {batchEntries} from './CharacterBatchSheet';
import dima from './dima-manifest.json';
import petrovich from './petrovich-manifest.json';

export const reviewCast = [
  {id: 'dima', name: 'Дима', manifest: dima},
  {id: 'petrovich', name: 'Петрович', manifest: petrovich},
  ...batchEntries,
] as const;
