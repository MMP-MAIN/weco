import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = f => readFileSync(new URL('../'+f, import.meta.url), 'utf8');
const home = read('index.html');
const routes = {
  'restaurant-renewal-consulting.html': ['restaurant-renewal', '산지쌀국수', '청우해장', '예시'],
  'franchise-brand-development.html': ['franchise-brand-development', '본사 공통 기준', '레스토랑 가식', '가맹 운영이나 매출 성과를 입증하는 사례로 제시하지 않습니다'],
  'clothing-store-interior.html': ['clothing-store', '피팅룸', '편집숍', '완공 프로젝트 사진 아님']
};
const origin = 'https://wecocompany.com/';
for (const [file,[topic,...facts]] of Object.entries(routes)) {
  const html = read(file), url = origin + file;
  assert.equal((html.match(/<h1\b/g)||[]).length,1,file);
  assert.match(html, /name="robots" content="index,follow/);
  assert.ok(html.includes('rel="canonical" href="'+url+'"'));
  assert.match(html, /id="faq"/);
  assert.equal((html.match(/data-conversion="external_inquiry_form"/g)||[]).length,3);
  assert.ok(html.includes('data-inquiry-topic="'+topic+'"'));
  assert.ok(html.includes('inquiry-clicks.js?v=3'));
  for (const fact of facts) assert.ok(html.includes(fact), `${file}: ${fact}`);
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  const article = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(article['@type'], 'Article');
  assert.equal(article.mainEntityOfPage, url);
  assert.equal(article.description, description);
  assert.ok(readFileSync(new URL('../'+article.image.slice(origin.length), import.meta.url)).length > 500);
  const sitemap = read('sitemap.xml');
  assert.equal(sitemap.split('<loc>'+url+'</loc>').length, 2);
  assert.ok(sitemap.includes('<loc>'+url+'</loc><lastmod>'+article.dateModified+'</lastmod>'));
  for (const hub of ['index.html','insights.html','industry-guides.html']) assert.ok(read(hub).includes('href="'+file+'"'), hub);
  assert.equal(read('rss.xml').split('<link>'+url+'</link>').length, 2);
  assert.ok(read('llms.txt').includes(url));
}
const tiles = home.match(/<ul class="studio-venue-grid">[\s\S]*?<\/ul>/)[0];
assert.ok(tiles.indexOf('<strong>미용실</strong>') < tiles.indexOf('<strong>고기집</strong>'));
assert.match(tiles,/href="clothing-store-interior.html"[^\n]+space-clothing\.webp[^\n]+<strong>옷가게<\/strong>/);
assert.ok(read('robots.txt').includes('User-agent: OAI-SearchBot\nAllow: /'));
console.log('PASS: three owner-intent articles, original hair and new fashion pathways, visible examples, direct form, list, feed, crawler and citation links.');
