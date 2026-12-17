import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {budget,portion,toMeters,toPyeong} from '../studio-tools.mjs'
const root=new URL('../',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
for(const n of [0.01,15,24,34,59,84,101,125.6])assert.ok(Math.abs(n-toMeters(toPyeong(n)))<1e-10)
assert.equal(toPyeong(84),25.41)
assert.equal(budget(60,[150,320,850,480,310,190]).total,2300)
assert.deepEqual(portion(20000,1000,80,100,500,10000,30,600), {food:3000,rate:30,suggested:10000,balance:6400})
assert.deepEqual(portion(20000,1000,100,100,500,10000,30,600), {food:2500,rate:25,suggested:8334,balance:6900})
const slugs=['pyeong-calculator','interior-budget-calculator','branding-brief-builder','menu-cost-calculator']
const docs=readdirSync(root).filter(file=>file.endsWith('.html')).map(read)
for(const slug of slugs){
 const file=slug+'.html',url='https://wecocompany.com/'+file,src=read(file)
 for(const page of ['index.html','insights.html','industry-guides.html'])assert.ok(read(page).includes('href="'+file+'"'))
 assert.ok(src.includes('rel="canonical" href="'+url+'"'))
 assert.equal(JSON.parse(src.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]).url,url)
 assert.equal(read('sitemap.xml').split('<loc>'+url+'</loc>').length,2)
 assert.equal(read('rss.xml').split('<link>'+url+'</link>').length,2)
 assert.ok(read('llms.txt').includes(url))
 assert.ok(docs.filter(doc=>doc.includes('href="'+file+'"')).length>=10)
 assert.ok(src.includes('data-consult-kakao')&&src.includes('data-conversion="external_inquiry_form"'))
 assert.ok(src.includes('data-inquiry-topic="'+slug+'"'))
 assert.ok(src.includes('inputmode="decimal"')||src.includes('type="checkbox"'))
 assert.doesNotMatch(src,/<form\b/)
}
assert.doesNotMatch(read('studio-tools.mjs'),/\bfetch\(|localStorage|sessionStorage|innerHTML|generate_lead/)
console.log('PASS: calculator examples, unit conversion, discovery, contact links, sharing and local handling')
