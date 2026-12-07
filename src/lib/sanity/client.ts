import { createClient } from '@sanity/client';

import { kurodaSanityProjectId } from './project';

const projectId = kurodaSanityProjectId(import.meta.env.SANITY_PROJECT_ID);
const dataset = import.meta.env.SANITY_DATASET || 'production';
const token = import.meta.env.SANITY_API_TOKEN || undefined;

/** The project id is locked in code (see ./project.ts), so Sanity is always configured. */
export const isSanityConfigured = Boolean(projectId);

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion: '2026-09-15',
  useCdn: false,
  perspective: 'published',
  ...(token ? { token } : {}),
});
