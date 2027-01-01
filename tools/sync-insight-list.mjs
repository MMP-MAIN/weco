// Keep the machine-readable collection in the same order as the public guide cards.
import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const path = new URL('../insights.html', import.meta.url);
const source = readFileSync(path, 'utf8');
const schema = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g;
const items = [...source.matchAll(/<a class="insight-card"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([,href,card],index)=>{
  const name = card.match(/<h2>([\s\S]*?)<\/h2>/)[1].replace(/<[^>]+>/g,' ').replaceAll('&amp;', '&').replace(/\s+/g,' ').trim();
  assert.ok(name && !name.includes('<') && /^[\w-]+\.html$/.test(href),href);
  return {'@type':'ListItem', position:index+1, url:new URL(href,'https://wecocompany.com/').href, name};
});
assert.ok(items.length && items.length===source.split('class="insight-card"').length-1);
assert.equal(new Set(items.map(item=>item.url)).size,items.length);
let changed = 0;
const updated = source.replace(schema,(block,start,json,end)=>{
  const data=JSON.parse(json);
  if(data['@type']!=='CollectionPage')return block;
  changed++;
  data.mainEntity.itemListElement=items;
  return start+JSON.stringify(data)+end;
});
assert.equal(changed,1);
if(process.argv.includes('--check')) {
  if(updated!==source)throw Error('Run node tools/sync-insight-list.mjs to update the guide list');
} else if(updated!==source) writeFileSync(path,updated);
console.log('Guide cards matched:',items.length);
