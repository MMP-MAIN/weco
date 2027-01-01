// Publish project briefs and refresh existing full-text entries without changing GUIDs or publication dates.
import {readFileSync,writeFileSync} from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const origin = 'https://wecocompany.com/';
const files = [
  'gumi-apartment-remodeling.html',
  'yeongnam-interior-service-area.html',
  'gumi-interior-space-branding.html', 'gyeongsan-hayang-interior.html',
  'fnb-consulting-guide.html',
  'commercial-space-brand-consulting.html', 'cafe-lease-interior-checklist.html', 'cafe-startup-interior.html', 'bbq-restaurant-duct-interior-guide.html', 'cafeteria-interior-planning-guide.html', 'fnb-startup-budget.html', 'clinic-interior-planning-checklist.html', 'clothing-store-interior.html', 'apartment-interior-planning-checklist.html', 'menu-consulting.html', 'restaurant-menu-cost-guide.html', 'project-direction-guide.html', 'fnb-location-analysis.html', 'franchise-startup-cost-reality.html', 'water-damage-restoration-interior.html',
  'gyeongju-interior-space-branding.html',
  'restaurant-marketing-guide.html', 'fnb-branding-vs-interior.html',
  'branding-agency-guide.html', 'package-design-guide.html', 'academy-interior-guide.html', 'small-shop-interior-guide.html', 'bathroom-remodeling-guide.html', 'kitchen-remodeling-guide.html', 'brand-naming-slogan-guide.html', 'franchise-brand-development.html', 'daegu-cafe-interior.html', '30-pyeong-apartment-interior-guide.html', '20-pyeong-apartment-interior-guide.html', '40-pyeong-apartment-interior-guide.html', 'partial-home-interior-guide.html', 'daegu-apartment-interior.html', 'house-remodeling-guide.html',
  'small-office-interior-guide.html', 'old-apartment-remodeling-checklist.html', 'restaurant-hygiene-education.html', 'daegu-interior-space-branding.html', 'brand-consulting-guide.html', 'spatial-branding-guide.html', 'commercial-interior-quote-checklist.html', 'meat-restaurant-startup-interior.html', 'restaurant-startup-reality.html', 'hair-salon-interior-process-guide.html', 'daegu-commercial-interior.html', 'restaurant-interior-cost.html', 'restaurant-business-conversion-guide.html', 'commercial-remodeling-planning-guide.html', 'logo-brand-design-guide.html', 'menu-board-design-guide.html', 'bar-startup-interior-guide.html', 'brand-renewal-checklist.html', 'startup-consulting-guide.html', 'restaurant-kitchen-equipment-guide.html'];
let feed = read('rss.xml');
for (const file of files) {
  const html = read(file);
  // The page's outer article may contain nested articles. Match until main ends, not first </article>.
  const start = html.indexOf('<article>'), end = html.lastIndexOf('</article>');
  if(start < 0 || end < start) throw new Error(`Missing article: ${file}`);
  const hasBrief = html.includes('class="brief-box" data-brief');
  let article = html.slice(start, end + '</article>'.length)
    .replace(/ srcset="images\/residential-design\/apartment-[^"]*" sizes="[^"]*"/g, "")
    // Interactive district search lives on the site. Keep its source and examples in the feed.
    .replace(/<div class="gh-finder" data-complexes hidden>[\s\S]*?<\/button>\s*<\/div>\s*<p class="gh-source">/g,
      '<p><a href="'+origin+file+'#complex">단지명으로 준공연도 찾기</a></p><p class="gh-source">')
    // Keep readers on the matching guide when they request the example actions.
    .replace(/<div class="case-links">([\s\S]*?)<\/div>/g, (_, links) =>
      links ? '<a href="#decision-case">'+links.replace(/<[^>]+>/g, ' ').trim()+'</a>' : '')
    // Keep actionable links on the website, outside third-party feed readers.
    .replace(/<aside class="quote-help"[^>]*>[\s\S]*?<\/aside>/g, '')
    // Keep the worked examples in RSS without nonfunctional input fields.
    .replace(/<div class="pair-quote" data-quote-pair hidden>[\s\S]*?<\/button><\/div>/g, '')
    .replace(/\b(href|src)="([^"]+)"/g, (_, attribute, url) => `${attribute}="${new URL(url, origin + file).href}"`);
  if (hasBrief) {
    // RSS readers can't run the brief builder. Keep the static checklist and link to the live form.
    article = article
      .replace(/<div class="menu-consult-actions"[^>]*>[\s\S]*?<\/div>/g, '')
      .replace(/<nav class="(?:hero-shortcuts|toc)"[^>]*>[\s\S]*?<\/nav>/g, '')
      .replace(/(<section id="brief"><h2>.*?<\/h2>)\s*<p>.*?<\/p>/,
        '$1<p><a href="' + origin + file + '#brief">홈페이지에서 항목을 골라 견적 요청서 만들기</a></p>')
      .replace(/<fieldset hidden>[\s\S]*?<\/fieldset>\s*<div data-output hidden>[\s\S]*?<\/div>\s*<noscript>([\s\S]*?)<\/noscript>/, '$1')
      .replace(/<\/?details>/g, '').replace(/<(\/?)summary>/g, '<$1h3>')
      .replace(/<br>/g, ' ').replace(/\n{2,}/g, '\n');
    if (/<(?:input|button|textarea|noscript|fieldset)\b/.test(article) || !article.includes('<ul>'))
      throw new Error('Invalid static checklist: ' + file);
  }
  let count = 0;
  feed = feed.replace(/<item>[\s\S]*?<\/item>/g, item => {
    if (!item.includes(`<link>${origin}${file}</link>`)) return item;
    count++;
    const escapeXml = text => text.replaceAll('&amp;', '&').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    if (!title || !description) throw new Error(`Missing metadata: ${file}`);
    item = item.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeXml(title)}</title>`)
      .replace(/<description>[\s\S]*?<\/description>/, `<description>${escapeXml(description)}</description>`);
    if(!item.includes('<content:encoded>')) {
      if (!hasBrief && !html.includes('class="quote-help"')) return item;
      item = item.replace('</item>', '<content:encoded></content:encoded>\n</item>');
    }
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
