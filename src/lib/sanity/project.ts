/**
 * Kuroda Autobody's Sanity project. Public id (it ships in the Studio bundle).
 * Tokens stay in env. A different id is a hard failure: this repo must not
 * read or write any other client's project, dataset, or Studio.
 *
 * Keep in sync with studio/lib/project.ts and scripts/lib/sanity-project.ts.
 */
export const KURODA_SANITY_PROJECT_ID = '0ypqz1fe';

export function kurodaSanityProjectId(fromEnv: string | undefined): string {
  const projectId = fromEnv?.trim() ?? '';
  if (projectId && projectId !== KURODA_SANITY_PROJECT_ID) {
    throw new Error(
      `Refusing Sanity project "${projectId}". Kuroda Autobody is locked to ${KURODA_SANITY_PROJECT_ID}. Do not point this repo at another Sanity project or Studio.`
    );
  }
  return KURODA_SANITY_PROJECT_ID;
}
