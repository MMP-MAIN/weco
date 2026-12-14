// Regenerate only existing full-text feed entries; publication dates and GUIDs stay unchanged.
import {readFileSync,writeFileSync} from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const origin = 'https://wecocompany.com/';
const files = [
  'branding-agency-guide.html', 'package-design-guide.html', 'academy-interior-guide.html', 'small-shop-interior-guide.html', 'bathroom-remodeling-guide.html', 'kitchen-remodeling-guide.html', 'brand-naming-slogan-guide.html', 'franchise-brand-development.html', 'daegu-cafe-interior.html', '30-pyeong-apartment-interior-guide.html', '20-pyeong-apartment-interior-guide.html', '40-pyeong-apartment-interior-guide.html', 'partial-home-interior-guide.html', 'daegu-apartment-interior.html', 'house-remodeling-guide.html',
  'small-office-interior-guide.html', 'old-apartment-remodeling-checklist.html', 'restaurant-hygiene-education.html', 'daegu-interior-space-branding.html', 'brand-consulting-guide.html', 'spatial-branding-guide.html', 'commercial-interior-quote-checklist.html', 'meat-restaurant-startup-interior.html', 'restaurant-startup-reality.html', 'hair-salon-interior-process-guide.html', 'daegu-commercial-interior.html', 'restaurant-interior-cost.html', 'restaurant-business-conversion-guide.html', 'commercial-remodeling-planning-guide.html', 'logo-brand-design-guide.html', 'menu-board-design-guide.html', 'bar-startup-interior-guide.html', 'brand-renewal-checklist.html', 'startup-consulting-guide.html', 'restaurant-kitchen-equipment-guide.html'];
let feed = read('rss.xml');
for (const file of files) {
  const html = read(file);
  // The page's outer article may contain nested articles. Match until main ends, not first </article>.
  const start = html.indexOf('<article>'), end = html.lastIndexOf('</article>');
  if(start < 0 || end < start) throw new Error(`Missing article: ${file}`);
  const article = html.slice(start, end + '</article>'.length)
    // Keep the worked examples in RSS without nonfunctional input fields.
    .replace(/<div class="pair-quote" data-quote-pair hidden>[\s\S]*?<\/button><\/div>/g, '')
    .replace(/\b(href|src)="([^"]+)"/g, (_, attribute, url) => `${attribute}="${new URL(url, origin + file).href}"`);
  let count = 0;
  feed = feed.replace(/<item>[\s\S]*?<\/item>/g, item => {
    if (!item.includes(`<link>${origin}${file}</link>`)) return item;
    count++;
    const escapeXml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!title || !description) throw new Error(`Missing metadata: ${file}`);
    item = item.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeXml(title)}</title>`)
      .replace(/<description>[\s\S]*?<\/description>/, `<description>${escapeXml(description)}</description>`);
    if(!item.includes('<content:encoded>')) return item; // Keep summary-only entries summary-only.
    return item.replace(/<content:encoded>[\s\S]*?<\/content:encoded>/, `<content:encoded><![CDATA[${article}]]></content:encoded>`);
  });
  if(count !== 1) throw new Error(`Expected one feed item: ${file}`);
}
if(!process.argv.includes('--check')) feed = feed.replace(/<lastBuildDate>[^<]+<\/lastBuildDate>/, `<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`);
if(process.argv.includes('--check')) {
  if(feed !== read('rss.xml')) throw new Error('RSS content is out of sync');
} else {
  writeFileSync(new URL('../rss.xml', import.meta.url), feed);
}
console.log('PASS: existing feed content synchronized, publication dates and GUIDs preserved.');
