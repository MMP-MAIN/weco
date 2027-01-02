import records from './gumi-complexes.mjs';
const panel = document.querySelector('[data-complexes]');
const input = panel.querySelector('input');
const list = panel.querySelector('ul');
const result = panel.querySelector('[role=status]');
const more = panel.querySelector('[data-more]');
const clean = s => s.normalize('NFKC').toLowerCase()
  .replace(/산동[면읍]/g,'산동').replace(/(공단|형곡|신평)\d동/g,'$1동')
  .replace(/아파트|구미시|경상북도|경북|[.·\s-]/g,'').replace(/(\d+)(단지|차)/g,'$1');
const rows = records.map(([area,name,year])=>({
  title:name, year, area, key:clean(area+' '+name)
}));
let limit = 6;
function render(append=false) {
  const inputText = input.value.trim().replace(/^(?:(?:경상북도|경북)\s*)?구미(?:시)?\s+(?=\S)/, '');
  const tokens = inputText.split(/\s+/).map(clean).filter(Boolean);
  const matches = tokens.length ? rows.filter(row=>tokens.every(t=>row.key.includes(t))) : [];
  if(!append) {list.replaceChildren();limit=6}
  result.textContent = !tokens.length ? '예시를 누르거나 지역 이름을 입력하세요.' :
    matches.length ? matches.length+'건 중 '+Math.min(limit,matches.length)+'건 표시' :
    '일치하는 단지가 없습니다. 동 이름이나 단지 이름 일부로 다시 찾아보세요.';
  for (const item of matches.slice(list.childElementCount,limit)) {
    const row=document.createElement('li'), name=document.createElement('span'), date=document.createElement('b');
    name.textContent=item.title+' · '+(item.area==='산동면'?'산동읍':item.area);
    date.textContent=item.year+'년';
    row.append(name,date);list.append(row);
  }
  more.hidden=limit>=matches.length;
}
input.addEventListener('input',()=>render());
for (const example of panel.querySelectorAll('[data-area]')) {
  example.addEventListener('click',()=>{input.value=example.textContent;render()});
}
more.addEventListener('click',()=>{limit+=6;render(true)});
render();
panel.hidden=false;
