// All values stay on this page. A missing amount is different from zero.
export function compare(values) {
  const amounts = values.map(v => /^\d{1,7}(?:\.\d{1,2})?$/.test(v.trim()) ? Math.round(Number(v)*100) : null);
  if (amounts.includes(null)) return '모르는 금액은 비워 두세요. 모든 칸을 채우면 두 견적의 차이가 표시됩니다.';
  const money = n => (n/100).toLocaleString('ko-KR')+'만 원';
  const [a,b] = [0,1].map(i => amounts[i]+amounts[i+2]+amounts[i+4]);
  return 'A '+money(a)+' · B '+money(b)+' — '+(a===b?'두 합계가 같습니다.':(a<b?'A':'B')+'가 '+money(Math.abs(a-b))+' 낮습니다.');
}
if (typeof document !== 'undefined') {
  const box = document.querySelector('[data-quote-pair]');
  if (box) {
    const fields = [...box.querySelectorAll('input')];
    const update = () => {
      for (const f of fields) f.setAttribute('aria-invalid', String(!f.validity.valid));
      box.querySelector('output').textContent = fields.some(f => !f.validity.valid) ?
        '만원 단위로 양수 또는 0을 입력하세요. 소수점은 두 자리까지 가능합니다.' : compare(fields.map(f=>f.value));
    };
    box.addEventListener('input', update);
    box.querySelector('button').addEventListener('click', () => {fields.forEach(f=>f.value='');update();fields[0].focus()});
    box.hidden = false;
    update();
  }
}
