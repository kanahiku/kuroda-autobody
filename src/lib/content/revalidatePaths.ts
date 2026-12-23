import { contentPages } from '../../data/contentPages';
import { contentPageId } from './contentPageDoc';
import { getBlogPermalink, getPublicContentPaths } from './index';

/** What the Sanity webhook sends. `slug` is a string with the documented projection, an object without one. */
export interface ChangedDocument {
  _id?: string;
  _type?: string;
  slug?: string | { current?: string } | null;
  /** Slug before the change, so a renamed article's old URL is refreshed too. */
  previousSlug?: string | null;
}

/** Pages with a Sanity document of their own; they never read `pagePhotos`. */
const OWN_DOCUMENT_PATHS: Record<string, string> = {
  homePage: '/',
  locationPage: '/location/',
  contactPage: '/contact/',
  onlineEstimatePage: '/online-estimate/',
};

const FEEDS = ['/rss.xml', '/sitemap.xml'];

const isArticle = (path: string) => /^\/blog\/.+/.test(path);

function articlePaths(doc: ChangedDocument): string[] {
  const slug = typeof doc.slug === 'string' ? doc.slug : doc.slug?.current;
  return [slug, doc.previousSlug]
    .filter((s): s is string => typeof s === 'string' && s.trim() !== '')
    .map(getBlogPermalink);
}

/**
 * Drafts / release versions are not public; `sanity.*` / `system.*` are uploads and internals. An uploaded
 * photo only shows once the page document that uses it is published, which sends its own webhook.
 */
export function isPublicChange({ _id = '', _type = '' }: ChangedDocument): boolean {
  return !/^(drafts|versions)\./.test(_id) && !/^(sanity|system)\./.test(_type);
}

/**
 * Cached URLs that show the changed document. Keep in sync with where each type is read (src/lib/content/).
 * An unknown type, or a webhook without a usable body, refreshes everything: slower, but never stale.
 */
export async function getAffectedPaths(doc: ChangedDocument): Promise<string[]> {
  const id = doc._id ?? '';
  const type = doc._type ?? '';

  if (OWN_DOCUMENT_PATHS[type]) return [OWN_DOCUMENT_PATHS[type]];

  switch (type) {
    case 'contentPage':
      return contentPages.map((page) => page.path).filter((path) => contentPageId(path) === id);
    case 'ratingsBar':
      return ['/'];
    case 'siteVideos':
      return ['/', ...contentPages.filter((page) => page.film).map((page) => page.path)];
    case 'testimonial':
      return [
        '/',
        ...contentPages
          .filter((page) => page.sections.some((s) => s.type === 'reviews' && s.source === 'sanity'))
          .map((page) => page.path),
      ];
    case 'jobOpening':
      return ['/careers/'];
    case 'blogPost': {
      // Every article lists the newest others under "More articles", so the other articles are affected too.
      const articles = (await getPublicContentPaths()).filter(isArticle);
      return [...new Set(['/blog/', ...articlePaths(doc), ...articles, ...FEEDS])];
    }
    case 'pagePhotos': {
      const own = new Set(Object.values(OWN_DOCUMENT_PATHS));
      return (await getPublicContentPaths()).filter((path) => !own.has(path));
    }
    case 'siteNavigation':
    case 'siteNotice':
      return getPublicContentPaths();
    default:
      return [...(await getPublicContentPaths()), ...FEEDS];
  }
}
