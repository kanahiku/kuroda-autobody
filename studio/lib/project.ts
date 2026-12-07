/**
 * Keep in sync with src/lib/sanity/project.ts.
 * Studio cannot import from the Astro app, so the lock lives in both places.
 */
export const KURODA_SANITY_PROJECT_ID = '0ypqz1fe';

export function kurodaSanityProjectId(fromEnv: string | undefined): string {
  const projectId = fromEnv?.trim() ?? '';
  if (projectId && projectId !== KURODA_SANITY_PROJECT_ID) {
    throw new Error(
      `Refusing Sanity project "${projectId}". Kuroda Autobody Studio is locked to ${KURODA_SANITY_PROJECT_ID}. Do not deploy or log this Studio into another project.`
    );
  }
  return KURODA_SANITY_PROJECT_ID;
}
