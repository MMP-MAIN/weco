import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const file = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const pages = ['index.html', 'en.html', 'vi.html', 'daegu-commercial-interior.html', 'startup-guide.html', 'wine-bar-interior.html'];
for (const page of pages) {
  const html = file(page);
  assert.match(html, /<script defer src="inquiry-clicks\.js\?v=2"><\/script>/, page);
  assert.match(html, /<a\b[^>]*href="https:\/\/docs\.google\.com\/forms\/d\/e\/[^"/]+\/viewform"[^>]*data-conversion="external_inquiry_form"/, page);
}

for (const [search, expected] of [['', 'customer'], ['?weco_test=1', 'test'], ['?weco_test=0', 'customer']]) {
  let handler;
  const sent = [];
  const document = {
    documentElement: { lang: 'ko' },
    querySelectorAll() { return []; },
    addEventListener(name, listener, capture) {
      assert.equal(name, 'click');
      assert.equal(capture, true);
      handler = listener;
    }
  };
  const window = { gtag: (...args) => sent.push(JSON.parse(JSON.stringify(args))) };
  vm.runInNewContext(file('inquiry-clicks.js'), {
    document, window, URLSearchParams, location: { search, pathname: '/office.html' }
  });
  handler({ target: { closest: () => null } });
  assert.equal(sent.length, 0, 'Other links must not create an inquiry form click');
  handler({ target: { closest(selector) {
    assert.equal(selector, 'a[data-conversion="external_inquiry_form"]');
    return { href: 'https://docs.google.com/forms/example?unrelated=value' };
  } } });
  assert.deepEqual(sent, [['event', 'external_inquiry_form_click', {
    inquiry_channel: 'google_forms', inquiry_mode: expected, click_page: '/office.html', page_language: 'ko'
  }]], 'Clicks must never emit a lead event, full URL, or any form values');
}

console.log('PASS: six pages send a separate GA4 click event without counting a submission, including test mode.');
