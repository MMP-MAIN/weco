// Only copy the public sample on request. No customer input or submission.
(() => {
  const card = document.querySelector('.decision-case');
  const sample = card?.querySelector('blockquote');
  const links = card?.querySelector('.case-links');
  if (!sample || !links || links.querySelector('button')) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '예시 문장 복사';
  const notice = document.createElement('span');
  notice.setAttribute('role', 'status');
  links.prepend(button);
  links.after(notice);
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(sample.textContent.trim());
      notice.textContent = '복사했어요. 상담할 때 붙여 넣고 내 상황에 맞게 고쳐 주세요.';
    } catch {
      notice.textContent = '위 예시 문장을 직접 선택해서 복사해 주세요.';
      window.getSelection()?.selectAllChildren(sample);
    }
  });
})();
