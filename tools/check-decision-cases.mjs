import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const urls = read('sitemap.xml'), feed = read('rss.xml');
const questions = new Set(), requests = new Set();
let pairs = 0;
for (const file of readdirSync(root).filter(f => f.endsWith('.html'))) {
  const html = read(file);
  if (!html.includes('decision-case.js')) continue;
  const url = 'https://wecocompany.com/'+file;
  const cards = [...html.matchAll(/<div class="decision-case" id="decision-case">([\s\S]*?)<div class="case-links">([\s\S]*?)<\/div>/g)];
  assert.equal(cards.length,1,file);
  const [,card,actions] = cards[0];
  const question = card.match(/<h3>([^<]+)<\/h3>/)?.[1];
  const request = card.match(/<blockquote>([^<]+)<\/blockquote>/)?.[1];
  assert.ok(question && !questions.has(question) && request && !requests.has(request), file);
  questions.add(question); requests.add(request);
  const [,target,hash] = card.match(/class="case-more" href="([a-z0-9-]+\.html)(?:#([a-z0-9-]+))?"/) || [];
  assert.ok(target && target !== file && read(target).includes('<main') && (!hash || read(target).includes('id="'+hash+'"')),file);
  assert.ok(html.includes('decision-case.css') && html.includes('inquiry-clicks.js'),file);
  const reviewed = html.match(/<time datetime="([0-9-]+)"/)?.[1];
  assert.ok(reviewed >= '2026-12-30' && urls.includes('<loc>'+url+'</loc><lastmod>'+reviewed+'</lastmod>'),file);
  const item = feed.split('<item>').find(s=>s.split('</item>')[0].includes('<link>'+url+'</link>'))?.split('</item>')[0];
  if (item?.includes('<content:encoded>')) {
    assert.ok(item.includes(question) && item.includes(request) && !item.includes('class="case-links"'),file);
  }
  if (actions) {
    pairs++;
    assert.equal(actions.match(/data-consult-placement="case-example"/g)?.length,2,file);
    assert.ok(actions.includes('data-consult-kakao') && actions.includes('data-conversion="external_inquiry_form"'),file);
    assert.equal(actions.match(/target="_blank" rel="noopener noreferrer"/g)?.length,2,file);
  } else assert.ok(html.includes('data-conversion="external_inquiry_form"'),file);
}
assert.ok(questions.size>=35 && pairs>=30);
const code = read('decision-case.js');
assert.doesNotMatch(code,/fetch\(|gtag\(|fbq\(|innerHTML|location\.|localStorage|readText\(/);
for(const success of [true,false]){
  let copied, current, callback, fallback;
  const links={prepend(el){callback=()=>el.click()},after(el){current=el}};
  const sample={textContent:'  상담 예시만 복사  '};
  const card={querySelector:s=>s==='blockquote'?sample:links};
  links.querySelector=()=>null;
  const document={querySelector:()=>card,createElement:()=>({setAttribute(){},addEventListener(type,cb){this[type]=cb}})};
  const navigator={clipboard:{writeText:async text=>{if(!success)throw Error();copied=text}}};
  const window={getSelection:()=>({selectAllChildren(el){fallback=el}})};
  runInNewContext(code,{document,navigator,window});
  assert.equal(copied,undefined);
  await callback();
  if(success) assert.equal(copied,'상담 예시만 복사');
  else assert.equal(fallback,sample);
  assert.ok(current.textContent);
}
console.log('PASS:',questions.size,'unique decisions and briefs,',pairs,'contact pairs, static links, feed and copy fallback.');
