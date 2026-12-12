import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = f => readFileSync(new URL('../'+f,import.meta.url),'utf8');
const origin = 'https://wecocompany.com/';
const service='menu-consulting.html', cost='restaurant-menu-cost-guide.html';
const kakao='https://open.kakao.com/o/sBasXuKi';
const form='https://docs.google.com/forms/d/e/1FAIpQLScijnr0jC0XspH4Xg7dP2m43a5lP3X05VgXJMin7Mxdsqw6mQ/viewform';
for (const [file, type, topic] of [[service,'Service','menu-consulting'],[cost,'Article','menu-cost-pricing']]) {
  const h=read(file);
  const schema=JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(schema['@type'],type);
  assert.ok(h.includes('href="'+origin+file+'"'));
  assert.ok(h.includes('inquiry-clicks.js?v=4'));
  for (const placement of ['service-hero','service-end']) {
    for (const url of [form,kakao]) {
      const link=h.match(/<a\b[^>]*>/g).find(s=>s.includes('href="'+url+'"')&&s.includes('data-consult-placement="'+placement+'"'));
      assert.ok(link?.includes('data-inquiry-topic="'+topic+'"'));
      assert.ok(link.includes('rel="noopener noreferrer"'));
    }
  }
  for(const [f,prefix] of [['sitemap.xml','<loc>'],['rss.xml','<link>']]) assert.ok(read(f).includes(prefix+origin+file+'<'));
  assert.ok(read('insights.html').includes('href="'+file+'"'));
  assert.ok(read('industry-guides.html').includes('href="'+file+'"'));
  assert.ok(read('llms.txt').includes(origin+file));
}
const serviceText=read(service);
for(const term of ['메뉴 컨설팅','산지쌀국수','청우해장','라마앤바바나','신메뉴 개발','판매가','레시피 표준화','카페','이자카야','고기집','가맹점']) assert.ok(serviceText.includes(term),term);
for(const file of ['daegu-cafe-interior.html','bar-startup-interior-guide.html','franchise-brand-development.html','restaurant-renewal-consulting.html','commercial-recipe-guide.html','fnb-consulting-guide.html','recipe-transfer-startup-guide.html','restaurant-menu-development-guide.html']) assert.ok(read(file).includes('href="'+service));
assert.match(read('index.html'), /studio-menu-service[\s\S]+?menu-consulting.html[\s\S]+?data-consult-kakao/);
const mockAnchor=(href='')=>({href,attrs:new Map(),getAttribute(k){return this.attrs.get(k)},setAttribute(k,v){this.attrs.set(k,v)}});
for(const search of ['', '?weco_test=1']){
 const links=[],events=[];
 const a=mockAnchor(form); a.setAttribute('data-inquiry-topic','bar-startup'); a.after=b=>links.push(b);
 let click;
 const card={querySelector:s=>s.includes('open.kakao')?links[0]:a};
 vm.runInNewContext(read('inquiry-clicks.js'),{
  window:{gtag:(...args)=>events.push(args)},
  location:new URL(origin+'bar-startup-interior-guide.html'+search),
  URL,URLSearchParams,WeakSet,
  document:{documentElement:{lang:'ko'},querySelectorAll:s=>s==='.next-card'?[card]:s.includes('href$')?[]:[a],createElement:()=>mockAnchor(),addEventListener:(_,f)=>click=f}
 });
 assert.equal(links.length,1);
 const chat=links[0];
 assert.equal(chat.href,kakao);
 click({target:{closest:s=>s.includes('external_inquiry_form')?null:chat}});
 click({target:{closest:()=>a}});
 assert.deepEqual(events.map(e=>e[1]),['kakao_consult_click','external_inquiry_form_click']);
 for(const [, ,params] of events){
  assert.equal(params.inquiry_mode,search?'test':'customer');
  assert.equal(params.inquiry_topic,'bar-startup');
  assert.equal(params.cta_placement,'guide-end');
  assert.equal(params.click_page,'/bar-startup-interior-guide.html');
 }
 assert.doesNotMatch(JSON.stringify(events),/entry\.|https:|generate_lead/);
}
console.log('PASS: two menu routes, service evidence, search discovery, direct form and Kakao, guide enhancement, and click-only analytics.');
