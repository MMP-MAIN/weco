import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const form = 'https://docs.google.com/forms/d/e/1FAIpQLScijnr0jC0XspH4Xg7dP2m43a5lP3X05VgXJMin7Mxdsqw6mQ/viewform';
const entry = 'entry.2059105785';
function memory() { const values = new Map(); return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)}; }
function visit(path, referrer = '', stores = {}, journey = true) {
  const location = new URL('https://wecocompany.com' + path);
  const link = {href:form}; const events=[]; const handlers={};
  const window = {sessionStorage:stores.sessionStorage ||= memory(),localStorage:stores.localStorage ||= memory(),addEventListener(){},gtag:(...args)=>events.push(args)};
  const document={referrer,documentElement:{lang:'ko'},querySelectorAll:()=>[link],addEventListener:(name,fn)=>handlers[name]=fn};
  const env={window,document,location,URL,URLSearchParams};
  if(journey) vm.runInNewContext(code('lead-attribution.js'),env);
  vm.runInNewContext(code('inquiry-clicks.js'),env);
  return {link,window,events,handlers,record:()=>new URL(link.href).searchParams.get(entry)};
}
for (const [domain, label] of [['pickle.com', '피클'], ['muse.ai', '뮤즈']]) {
  const session = {};
  const first = visit('/branding-agency-guide.html', 'https://www.'+domain+'/private-chat?query=sensitive',session);
  const next = visit('/', 'https://wecocompany.com/branding-agency-guide.html',session);
  assert.equal(first.window.WECO_JOURNEY.analytics().traffic_source, domain);
  assert.equal(first.window.WECO_JOURNEY.analytics().traffic_medium, 'ai-assistant');
  assert.doesNotMatch(JSON.stringify(first.window.WECO_JOURNEY.context()),/private-chat|sensitive/);
  assert.ok(next.record().includes('이번 방문: '+label+' ['+domain+' / ai-assistant]'));
  assert.ok(!visit('/','https://'+domain+'.example/').record().includes(label));
  assert.ok(!visit('/','https://fake'+domain+'/').record().includes(label));
  assert.ok(!visit('/','').record().includes(label));
  assert.ok(visit('/?utm_source=naver&utm_medium=organic','https://'+domain+'/').record().includes('네이버 [naver / organic]'));
}
const stores={};
let y=visit('/?utm_source=youtube&utm_medium=organic_social&utm_campaign=jangsa_space&utm_content=profile_consult', '', stores);
assert.match(y.record(),/이번 방문: 유튜브 \[youtube \/ organic_social\]/);
assert.match(y.record(),/콘텐츠: profile_consult/);
assert.equal([...new URL(y.link.href).searchParams.keys()].filter(k=>k.startsWith('entry.')).length,1,'Never prefill the customer-selected source');
let guide=visit('/daegu-commercial-interior.html','https://wecocompany.com/',stores);
assert.match(guide.record(),/이번 방문: 유튜브/,'Internal navigation retains acquisition');
assert.match(guide.record(),/신청 버튼 페이지: \/daegu-commercial-interior.html/);
let n=visit('/', 'https://search.naver.com/search.naver?query=private-search-word');
assert.match(n.record(),/이번 방문: 네이버 \[naver \/ organic\]/);
assert.doesNotMatch(n.record(),/private-search-word|search.naver.com/,'Do not pass raw referrer URLs or search terms');
assert.match(visit('/','https://blog.naver.com/example').record(),/이번 방문: 네이버 블로그·카페/);
assert.match(visit('/','https://m.place.naver.com/place/123').record(),/이번 방문: 네이버 지도·플레이스/);
assert.match(visit('/','https://www.youtube.com/').record(),/이번 방문: 유튜브/);
assert.match(visit('/').record(),/이번 방문: 직접 방문 또는 경로 미확인/);
assert.match(visit('/?weco_test=1').record(),/접수 구분: test/);
assert.match(visit('/', '', {}, false).record(),/경로 미확인/,'Tracking unavailability cannot prevent the form from opening');
const bad=visit('/?utm_source=youtube&utm_campaign=user@example.com&utm_content=01012345678&gclid=SECRET-CLICK-ID');
assert.doesNotMatch(bad.record(),/user@example.com|01012345678|SECRET-CLICK-ID/);
assert.match(bad.record(),/캠페인: unknown/);
// Form decoration must still work when analytics is disabled or throws.
delete guide.window.gtag;
guide.handlers.click({target:{closest:()=>guide.link}});
assert.match(guide.record(),/유튜브/);
const other={href:'https://docs.google.com/forms/d/e/another-owner/viewform'};
guide.handlers.click({target:{closest:()=>other}});
assert.equal(other.href,'https://docs.google.com/forms/d/e/another-owner/viewform');
y.handlers.click({target:{closest:()=>y.link}});
assert.equal(y.events.length,1);
assert.equal(y.events[0][1],'external_inquiry_form_click');
assert.doesNotMatch(JSON.stringify(y.events),/entry\.2059105785|최초 기록|first_touch|generate_lead/,'GA receives click counts, not form context or a fabricated submission');

function anchor(raw, extras = {}) {
  const attrs = {...extras, href:raw};
  return {href:raw, getAttribute:k=>attrs[k], hasAttribute:k=>k in attrs, setAttribute:(k,v)=>attrs[k]=v};
}
for (const test of [false,true]) {
  const topic=anchor('index.html?inquiry=daegu-bbq#contact');
  const wrong=anchor('https://other.example/index.html#contact');
  const info=anchor('#prepare');
  const wine=anchor('#consult',{'data-direct-consult':'','data-inquiry-topic':'bar-startup'});
  const links=[topic,wrong,info,wine];
  const events=[]; let click;
  vm.runInNewContext(code('inquiry-clicks.js'),{
    document:{documentElement:{lang:'ko'},querySelectorAll:sel=>sel.includes('[href$=')?links:links.filter(a=>a.getAttribute('data-conversion')),addEventListener:(_,fn)=>click=fn},
    window:{gtag:(...a)=>events.push(a),fbq:(...a)=>events.push(a),__wecoPerformanceTrackingRequested:true},
    location:new URL('https://wecocompany.com/daegu-bbq-restaurant-interior.html'+(test?'?weco_test=1':'')),URL,URLSearchParams
  });
  assert.equal(topic.target,'_blank');
  assert.equal(topic.rel,'noopener noreferrer');
  assert.equal(topic.getAttribute('data-conversion'),'external_inquiry_form');
  assert.match(new URL(topic.href).searchParams.get(entry),/상담 주제: daegu-bbq/);
  assert.match(new URL(wine.href).searchParams.get(entry),/상담 주제: bar-startup/);
  assert.equal(wrong.href,'https://other.example/index.html#contact');
  assert.equal(info.href,'#prepare');
  click({target:{closest:()=>topic}});
  assert.deepEqual(events.map(e=>e[1]),test?['external_inquiry_form_click']:['external_inquiry_form_click','contact_cta_click','contact_cta_click']);
  assert.doesNotMatch(JSON.stringify(events),/entry\.2059105785|최초 기록|generate_lead/);
}
console.log('PASS: YouTube/Google Form handoff, Naver search/blog/place, internal navigation, unknown/test mode, private-data exclusion, isolated form destination and click-only analytics.');
