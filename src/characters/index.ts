import catalog from './catalog.json';
import rig from './rig-contract.json';

export type CharacterPassport = (typeof catalog.characters)[number];
export type CharacterId = string;
export const characterCatalog = catalog;
export const characterRigContract = rig;
export const getCharacter = (id: CharacterId): CharacterPassport => {
  const match = catalog.characters.find((character) => character.id === id);
  if (!match) throw new Error('Unknown character: ' + id);
  return match;
};
export const isAssetReady = (character: CharacterPassport): boolean =>
  character.assetStatus === 'READY' && character.assetRevisions.length > 0;
