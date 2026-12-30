import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compare} from '../quote-compare.mjs';

const read = f => readFileSync(new URL('../'+f,import.meta.url),'utf8');
const origin = 'https://wecocompany.com/';
const home = read('index.html'), sitemap = read('sitemap.xml'), feed = read('rss.xml');
const form = home.match(/href="(https:\/\/docs.google.com\/forms\/[^"]+\/viewform)"/)[1];
const chat = home.match(/href="(https:\/\/open.kakao.com\/o\/[^"]+)"/)[1];
const plans = {
  'small-office-interior-guide':[4,1060,1090], 'restaurant-interior-cost':[3,520,500],
  'bar-startup-interior-guide':[1], 'hair-salon-interior-process-guide':[3,2250,2220],
  'logo-brand-design-guide':[2,125,120], 'brand-renewal-checklist':[2,520,520],
  'branding-agency-guide':[1], '20-pyeong-apartment-interior-guide':[1,530,540],
  '30-pyeong-apartment-interior-guide':[1,3540,3510], '40-pyeong-apartment-interior-guide':[2,910,890],
  'house-remodeling-guide':[1,2400,2420], 'daegu-apartment-interior':[1],
  'daegu-interior-space-branding':[1], 'bathroom-remodeling-guide':[1], 'kitchen-remodeling-guide':[1]
};
for (const [slug,[count,a,b]] of Object.entries(plans)) {
  const file=slug+'.html', page=read(file), url=origin+file;
  const blocks=page.match(/<aside class="quote-help"[^>]*>[\s\S]*?<\/aside>/g)||[];
  assert.equal(blocks.length,count,slug);
  const topic=page.match(/index.html\?inquiry=([a-z-]+)#contact/)?.[1] || slug;
  const placements=new Set();
  for (const block of blocks) {
    const links=block.match(/<a [^>]+>/g);
    assert.equal(links.length,2);
    assert.ok(links[0].includes('href="'+form+'" data-conversion="external_inquiry_form"'));
    assert.ok(links[1].includes('href="'+chat+'" data-consult-kakao'));
    const placement = links[0].match(/data-consult-placement="([a-z-]+)"/)[1];
    assert.ok(!placements.has(placement),file);
    placements.add(placement);
    for (const link of links) {
      assert.ok(link.includes('data-consult-placement="'+placement+'"'));
      assert.ok(link.includes('data-inquiry-topic="'+topic+'"'),file);
      assert.ok(link.includes('target="_blank" rel="noopener noreferrer"'));
    }
  }
  const data=[...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>{
    const x=JSON.parse(m[1]);return x['@graph'] || [x];
  }).find(x=>x['@type']==='Article');
  assert.ok(page.includes('<title>'+data.headline+' | 위코컴퍼니</title>'),file);
  assert.ok(page.includes('name="description" content="'+data.description+'"'),file);
  assert.ok(page.includes('rel="canonical" href="'+url+'"') && !page.includes('noindex'),file);
  assert.ok(data.dateModified>='2026-12-30' && page.includes('datetime="'+data.dateModified+'"'),file);
  assert.ok(sitemap.includes('<loc>'+url+'</loc><lastmod>'+data.dateModified+'</lastmod>'),file);
  const entry=feed.split('<item>').find(s=>s.split('</item>')[0].includes('<link>'+url+'</link>'))?.split('</item>')[0];
  assert.ok(entry?.includes('<content:encoded>') && entry.includes(data.headline),file);
  assert.doesNotMatch(entry,/data-quote-pair|class="quote-help"/);
  if (a) {
    const fields=[...page.matchAll(/<input [^>]+aria-label="견적 [AB] [^>]+value="([0-9]+)"/g)].map(m=>m[1]);
    assert.equal(fields.length,6,file);
    assert.ok(compare(fields).startsWith('A '+a.toLocaleString('ko-KR')+'만 원 · B '+b.toLocaleString('ko-KR')+'만 원'),file);
    assert.ok(page.includes('quote-compare.mjs') && home.includes('href="'+file+'"'),file);
  }
}
console.log('PASS: project quotes, inquiry placement, canonical URLs, metadata and feeds.');
