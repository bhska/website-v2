// The one door content scripts use to reach the local content data (docs/adr/0003 keeps the
// rest of the code away from it). Only what the seed scripts need is exported.
import { person } from './local-data/site';

export { usesItems as usesSeedItems } from './local-data/uses';
export { experiences as experienceSeeds } from './local-data/experiences';
export { works as workSeeds } from './local-data/works';
export { pageCopy as pageCopySeed, siteSeo as siteSeoSeed } from './local-data/site';

export const bioSeed = person.bio;
