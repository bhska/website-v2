// The one door content scripts use to reach the local content data (docs/adr/0003 keeps the
// rest of the code away from it). Only what the seed script needs is exported.
import { pageCopy } from './local-data/site';

export { usesItems as usesSeedItems } from './local-data/uses';

export const aboutHeroDescription = pageCopy.about.heroDescription;
