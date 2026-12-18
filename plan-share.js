// Share the public guide, never the visitor's query string or form values.
(() => {
  const panel = document.querySelector('.plan-note nav')
  const canonical = document.querySelector('link[rel="canonical"]')
  if (!panel || !canonical) return
  const url = new URL(canonical.href)
  url.hash = 'layout-note'
  const share = document.createElement('button')
  share.type = 'button'
  share.textContent = navigator.share ? '배치도 공유' : '링크 복사'
  const notice = document.createElement('span')
  notice.setAttribute('role', 'status')
  panel.append(share, notice)
  const record = action => window.gtag?.('event', action, {guide_path: url.pathname})
  panel.querySelector('[download]')?.addEventListener('click', () => record('plan_download_click'))
  share.addEventListener('click', async () => {
    notice.replaceChildren()
    if (navigator.share) {
      try {
        await navigator.share({title: document.title, url: url.href})
        record('plan_share')
        return
      } catch (error) { if (error.name === 'AbortError') return }
    }
    try {
      await navigator.clipboard.writeText(url.href)
      notice.textContent = '배치도 링크를 복사했어요.'
      record('plan_link_copy')
    } catch {
      const field = document.createElement('input')
      field.readOnly = true
      field.value = url.href
      field.setAttribute('aria-label', '배치도 링크')
      notice.append('아래 주소를 복사해 주세요.', field)
      field.focus()
      field.select()
    }
  })
})()
