import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compare} from '../quote-compare.mjs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const xml=read('sitemap.xml'), rss=read('rss.xml');
const examples={
  'restaurant-interior-cost':'kitchen-calc',
  'commercial-interior-quote-checklist':'quote-calc',
  'small-office-interior-guide':'office-plan',
  'hair-salon-interior-process-guide':'salon-plan',
  'old-apartment-remodeling-checklist':'before-work',
  'restaurant-hygiene-education':'apply-guide',
  'logo-brand-design-guide':'logo-brief'
};
for (const [slug,id] of Object.entries(examples)) {
  const url='https://wecocompany.com/'+slug+'.html', h=read(slug+'.html');
  assert.equal(h.match(/<h1\b/g)?.length,1,slug);
  assert.ok(h.includes('href="#'+id+'"') && h.includes('id="'+id+'"'),slug);
  assert.ok(h.includes('rel="canonical" href="'+url+'"') && !h.includes('noindex'));
  const schema=[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{let j=JSON.parse(m[1]);return j['@graph']||[j]});
  const a=schema.find(x=>x['@type']==='Article');
  assert.ok(h.includes('<title>'+a.headline+' | 위코컴퍼니</title>'),slug);
  assert.ok(h.includes('name="description" content="'+a.description+'"'));
  assert.ok(xml.includes('<loc>'+url+'</loc><lastmod>'+a.dateModified+'</lastmod>'));
  assert.ok(h.includes('datetime="'+a.dateModified+'"'));
  const item=[...rss.matchAll(/<item>[\s\S]*?<\/item>/g)].filter(m=>m[0].includes('<link>'+url+'</link>'));
  assert.equal(item.length,1);
  assert.ok(item[0][0].includes(a.headline) && !item[0][0].includes('data-quote-pair'));
  if(id.endsWith('-calc')) {
    const values=[...h.matchAll(/<input [^>]+aria-label="견적 [AB] [^>]+value="([0-9]+)"/g)].map(m=>m[1]);
    assert.equal(values.length,6);
    assert.equal(compare(values),id==='quote-calc'?'A 2,200만 원 · B 2,250만 원 — A가 50만 원 낮습니다.':'A 520만 원 · B 500만 원 — B가 20만 원 낮습니다.');
  }
}
assert.match(compare(['0','0','0','0','0','0']),/두 합계가 같습니다/);
assert.match(compare(['0.1','0.3','0.2','0','0','0']),/두 합계가 같습니다/);
for(const v of ['','-1','0.005','문자'])assert.match(compare([v,'1','2','3','4','5']),/빈칸|비워/);
assert.doesNotMatch(read('quote-compare.mjs'),/fetch\(|gtag\(|localStorage|sendBeacon|innerHTML/);
console.log('PASS: 7 guides, metadata, anchors, feed, worked estimates and empty states.');
