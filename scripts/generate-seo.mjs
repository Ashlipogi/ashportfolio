import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const distDirectory = join(process.cwd(), 'dist');
const indexPath = join(distDirectory, 'index.html');
const robotsPath = join(distDirectory, 'robots.txt');
const sitemapPath = join(distDirectory, 'sitemap.xml');
const configuredSite = process.env.VITE_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'https://ash-portfolio-five.vercel.app';

let siteUrl = '';
if (configuredSite.trim()) {
  const candidate = /^https?:\/\//i.test(configuredSite) ? configuredSite : `https://${configuredSite}`;
  const parsed = new URL(candidate);
  if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost') {
    throw new Error('VITE_SITE_URL must use HTTPS.');
  }
  parsed.pathname = parsed.pathname.replace(/\/+$/, '');
  parsed.search = '';
  parsed.hash = '';
  siteUrl = parsed.toString().replace(/\/+$/, '');
}

let html = await readFile(indexPath, 'utf8');
let robots = await readFile(robotsPath, 'utf8');
const imagePath = '/imgs/Ashley-White-Color.webp';

if (siteUrl) {
  const canonicalUrl = `${siteUrl}/`;
  const absoluteImage = `${siteUrl}${imagePath}`;
  html = html.replace('</head>', [
    `    <link rel="canonical" href="${canonicalUrl}" />`,
    `    <meta property="og:url" content="${canonicalUrl}" />`,
    '</head>',
  ].join('\n'));
  html = html.replaceAll('content="/imgs/Ashley-White-Color.webp"', `content="${absoluteImage}"`);

  const schemaPattern = /(<script id="person-schema" type="application\/ld\+json">)(.*?)(<\/script>)/s;
  const schemaMatch = html.match(schemaPattern);
  if (schemaMatch) {
    const schema = JSON.parse(schemaMatch[2]);
    schema.url = canonicalUrl;
    schema.image = absoluteImage;
    html = html.replace(schemaPattern, `$1${JSON.stringify(schema).replaceAll('$', '$$')}$3`);
  }

  robots = `${robots.trimEnd()}\nSitemap: ${siteUrl}/sitemap.xml\n`;
  await writeFile(sitemapPath, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${canonicalUrl}</loc></url>\n</urlset>\n`, 'utf8');
} else {
  await writeFile(sitemapPath, '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" />\n', 'utf8');
  console.warn('No production URL configured. Set VITE_SITE_URL (or Vercel VERCEL_PROJECT_PRODUCTION_URL) to generate canonical and absolute sitemap URLs.');
}

await Promise.all([
  writeFile(indexPath, html, 'utf8'),
  writeFile(robotsPath, `${robots.trimEnd()}\n`, 'utf8'),
]);
