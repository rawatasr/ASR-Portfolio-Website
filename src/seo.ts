// Facts for search engines, as schema.org data. Visitors don't see them. Everything here is also on the site.
import { site, url } from './site';

const home = new URL(url(), import.meta.env.SITE).href;
const person = {
  '@type': 'Person',
  '@id': `${home}#person`,
  name: site.name,
  url: home,
  image: new URL(url('share.jpg'), import.meta.env.SITE).href,
  jobTitle: 'UI/UX Designer & Creative Developer',
  description: site.description,
  address: { '@type': 'PostalAddress', addressLocality: 'Chandigarh', addressCountry: 'IN' },
  worksFor: { '@type': 'Organization', name: 'Sunfocus Solution' },
  knowsAbout: ['UI/UX Design', 'Product Design', 'Web Design', 'Frontend Development', 'Branding'],
  sameAs: [site.linkedin, site.behance],
};

/** The home page says who the site is about. The other pages say where they are in the site. */
export function structuredData(page: URL, name: string, description: string, breadcrumbs?: { label: string; path?: string }[]) {
  const graph: object[] = [person, { '@type': 'WebSite', '@id': `${home}#website`, name: site.name, url: home, publisher: { '@id': person['@id'] } }];
  graph.push({
    '@type': breadcrumbs ? 'WebPage' : 'ProfilePage',
    url: page.href, name, description, inLanguage: 'en',
    isPartOf: { '@id': `${home}#website` },
    ...(!breadcrumbs && { mainEntity: { '@id': person['@id'] } }),
  });
  if (breadcrumbs) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [{ label: 'Home', path: '' }, ...breadcrumbs].map(({ label, path }, i) => ({
      '@type': 'ListItem', position: i + 1, name: label,
      item: path === undefined ? page.href : new URL(url(path), import.meta.env.SITE).href,
    })),
  });
  // "<" is written as a code, so no text can end the script early.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
