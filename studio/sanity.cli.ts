import { defineCliConfig } from 'sanity/cli';

import { kurodaSanityProjectId } from './lib/project';

export default defineCliConfig({
  api: {
    projectId: kurodaSanityProjectId(process.env.SANITY_STUDIO_PROJECT_ID),
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
  studioHost: process.env.SANITY_STUDIO_HOSTNAME ?? 'kuroda-autobody',
});
