import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const urls = ["branding-agency-guide","package-design-guide","academy-interior-guide","small-shop-interior-guide","bathroom-remodeling-guide","kitchen-remodeling-guide"];
for (const slug of urls) {
  const file=slug+'.html', url='https://wecocompany.com/'+file, h=read(file);
  const [a,b]=[...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.equal(a.mainEntityOfPage,url);
  assert.equal(a.author['@id'],'https://wecocompany.com/#organization');
  assert.equal(a.publisher['@id'],a.author['@id']);
  assert.equal(a.isPartOf['@id'],'https://wecocompany.com/#website');
  assert.ok(read('daegu-interior-space-branding.html').includes('href="'+file+'"'));
  assert.equal(b.itemListElement.at(-1).item,url);
  assert.ok(h.includes('<title>'+a.headline+' | 위코컴퍼니</title>'));
  assert.ok(h.includes('name="description" content="'+a.description+'"'));
  assert.ok(h.includes('rel="canonical" href="'+url+'"')&&!h.includes('noindex'));
  assert.equal(h.match(/<h1>/g)?.length,1);
  assert.equal(h.match(/<input type="checkbox"/g)?.length,4);
  for (const page of ['index.html','insights.html','industry-guides.html'])assert.ok(read(page).includes('href="'+file+'"'));
  for (const set of ['rss.xml','sitemap.xml','llms.txt'])assert.ok(read(set).includes(url));
  assert.equal(read('sitemap.xml').split('<loc>'+url+'</loc>').length,2);
  assert.equal(read('rss.xml').split('<link>'+url+'</link>').length,2);
  const item = read('rss.xml').match(/<item>[\s\S]*?<\/item>/g).find(entry => entry.includes('<link>'+url+'</link>'));
  const body = item.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1];
  assert.ok(body && body.includes('href="'+url+'#brief"'), file+' RSS brief link');
  assert.doesNotMatch(body, /<(?:input|button|textarea|noscript|script|fieldset)\b/);
  for (const id of ['plan','compare','example','brief','faq']) assert.ok(body.includes('id="'+id+'"'), file+' RSS '+id);
  for (const [,value] of h.matchAll(/<input type="checkbox" value="([^"]+)"/g))
    assert.ok(body.includes('<li>'+value+'</li>'), file+' RSS checklist');
  for (const [,href] of body.matchAll(/\b(?:href|src)="([^"]+)"/g))
    assert.equal(new URL(href).origin, new URL(url).origin, file+' RSS link');
  for(const location of ['service-hero','guide-brief','service-end']){
    const links=h.match(/<a [^>]*>/g).filter(s=>s.includes('data-consult-placement="'+location+'"'));
    assert.equal(links.length,2);
    assert.ok(links.every(s=>s.includes('data-inquiry-topic="'+slug+'"')));
    assert.ok(links[0].includes('data-conversion="external_inquiry_form"') && links[0].includes('docs.google.com/forms/'));
    assert.ok(links[1].includes('data-consult-kakao') && links[1].includes('open.kakao.com/o/sBasXuKi'));
  }
}
const script=read('project-brief.js');
assert.doesNotMatch(script,/fetch\(|localStorage|sessionStorage|gtag\(|fbq\(|innerHTML/);
let copied,change,click,selected=false;
const fields=[{checked:true,value:'가구'},{checked:false,value:'조명'}];
const textarea={focus(){},select(){selected=true}};
const els={'[data-intro]':{textContent:'의뢰'},textarea,'[role=status]':{},button:{addEventListener:(k,fn)=>click=fn},fieldset:{},'[data-output]':{}};
const block={querySelectorAll:()=>fields,querySelector:k=>els[k],addEventListener:(k,fn)=>change=fn};
const navigator={clipboard:{writeText:async t=>copied=t}};
vm.runInNewContext(script,{document:{querySelectorAll:()=>[block]},navigator});
await click();assert.match(copied,/가구/);assert.doesNotMatch(copied,/조명/);
fields[0].checked=false;change();assert.match(textarea.value,/상담하고/);
navigator.clipboard=null;await click();assert.ok(selected);
console.log('PASS: six project briefs, search metadata, links, form, Kakao, editing, clipboard fallback.');
