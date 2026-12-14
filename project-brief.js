// Build a draft locally. No answers are stored, logged, or sent to a form.
for (const block of document.querySelectorAll('[data-brief]')) {
  const fields = [...block.querySelectorAll('input[type=checkbox]')];
  const intro = block.querySelector('[data-intro]').textContent;
  const memo = block.querySelector('textarea');
  const status = block.querySelector('[role=status]');
  const copy = block.querySelector('button');
  const render = () => {
    const lines = fields.filter(f=>f.checked).map(f=>'• '+f.value);
    memo.value = [intro, ...lines, lines.length ? '위 항목별 예상 비용과 일정, 견적에 빠진 항목을 알려주세요.' : '어떤 범위부터 정하면 좋을지 상담하고 싶습니다.'].join('\n');
    status.textContent = '';
  };
  block.addEventListener('change', render);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(memo.value);
      status.textContent='복사했어요. 대괄호 부분을 바꿔 문의폼이나 카카오톡에 붙여넣으세요.';
    } catch {
      memo.focus(); memo.select();
      status.textContent='선택한 문장을 직접 복사해 주세요.';
    }
  });
  render();
  block.querySelector('fieldset').hidden=false;
  block.querySelector('[data-output]').hidden=false;
}
