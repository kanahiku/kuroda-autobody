/**
 * Kuroda Autobody's Sanity project. The id is public; tokens stay in env.
 * Scripts refuse any other id so a copied .env cannot export or write another client's project.
 */
export const KURODA_SANITY_PROJECT_ID = '0ypqz1fe';
export const KURODA_SITE_FOLDER = 'kuroda-autobody';

export function kurodaSanityProjectId(fromEnv: string | undefined): string {
  const projectId = fromEnv?.trim() ?? '';
  if (projectId && projectId !== KURODA_SANITY_PROJECT_ID) {
    throw new Error(
      `Refusing Sanity project "${projectId}". Kuroda Autobody is locked to ${KURODA_SANITY_PROJECT_ID}.`
    );
  }
  return KURODA_SANITY_PROJECT_ID;
}
