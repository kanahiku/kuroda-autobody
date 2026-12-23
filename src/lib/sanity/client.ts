import { createClient } from '@sanity/client';

import { kurodaSanityProjectId } from './project';

const projectId = kurodaSanityProjectId(import.meta.env.SANITY_PROJECT_ID);
const dataset = import.meta.env.SANITY_DATASET || 'production';
const token = import.meta.env.SANITY_API_TOKEN || undefined;

/** The project id is locked in code (see ./project.ts), so Sanity is always configured. */
export const isSanityConfigured = Boolean(projectId);

/** Published reads only, through the API CDN. Query it with `sanityFetch` (./fetch.ts), not directly. */
export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion: '2026-09-15',
  useCdn: true,
  perspective: 'published',
  ...(token ? { token } : {}),
});
