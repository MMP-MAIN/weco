import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { inquiryPayload, sendInquiry } from '../inquiry-delivery.mjs';
import { INQUIRY_GUIDES, getInquiryContext, applyInquiryContext, inquiryEventParams } from '../inquiry-context.mjs';

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const home = read('index.html');
const main = read('main.js');
for (const [id, guide] of Object.entries(INQUIRY_GUIDES)) {
  const html = read(guide.page);
  const links = [...html.matchAll(/href="(index\.html\?inquiry=[^"]+)"/g)];
  const examplePages = ['brand-consulting-guide.html', 'hair-salon-interior-process-guide.html', 'meat-restaurant-startup-interior.html', 'restaurant-startup-reality.html', 'restaurant-interior-cost.html', 'restaurant-business-conversion-guide.html'];
  const expectedLinks = (guide.page === 'brand-consulting-guide.html' ? 3 : 2) + Number(examplePages.includes(guide.page));
  const primaryGuideLink = html.includes(`class="guide-primary" href="index.html?inquiry=${id}#contact"`);
  assert.equal(links.length, expectedLinks + Number(primaryGuideLink), `${guide.page}: preserve existing and first-screen contextual links`);
  for (const [, href] of links) {
    const url = new URL(href, 'https://wecocompany.com/');
    assert.equal(url.hash, '#contact');
    assert.equal(getInquiryContext(url.search).id, id);
    assert.equal(url.searchParams.has('utm_source'), false, 'internal links must not overwrite acquisition');
  }
  const elements = {
    inquiryContextNote: { textContent: '', hidden: true },
    inquiryMessage: { value: '이미 작성한 고객 문의', placeholder: '' },
    inquiryTopic: { value: '' }, inquiryGuide: { value: '' }
  };
  const doc = { getElementById: key => elements[key] };
  const context = applyInquiryContext(doc, `?inquiry=${id}`);
  assert.equal(elements.inquiryMessage.value, '이미 작성한 고객 문의');
  assert.equal(elements.inquiryMessage.placeholder, guide.placeholder);
  assert.equal(elements.inquiryContextNote.hidden, false);
  assert.equal(elements.inquiryTopic.value, guide.topic);
  assert.equal(elements.inquiryGuide.value, `https://wecocompany.com/${guide.page}`);
  assert.deepEqual(inquiryEventParams(context), { inquiry_topic: id, inquiry_guide: guide.page });
}
for (const search of ['', '?inquiry=unknown', '?inquiry=__proto__', '?inquiry=constructor', '?inquiry=%3Cscript%3E']) {
  assert.equal(getInquiryContext(search), null, search);
  assert.equal(applyInquiryContext({ getElementById: () => null }, search), null);
}
assert.deepEqual(inquiryEventParams(null), {});
assert.match(home, /id="inquiryContextNote" hidden/);
assert.doesNotMatch(home, /name="(?:message|budget|상담주제|상담연결글)"[^>]*required/);
assert.match(home, /rel="canonical" href="https:\/\/wecocompany.com\/"/);
// Keep the short introduction before the form and optional help after it on mobile.
const contact = home.slice(home.indexOf('id="contact"'), home.indexOf('<!-- ===== 푸터'));
assert.ok(contact.indexOf('class="contact-info"') < contact.indexOf('id="inquiryForm"'));
assert.ok(contact.indexOf('</form>') < contact.indexOf('class="contact-help"'));
assert.ok(contact.indexOf('class="contact-help"') < contact.indexOf('class="contact-questions"'));
assert.equal((contact.match(/id="inquiryForm"/g) || []).length, 1);
assert.doesNotMatch(contact.slice(0, contact.indexOf('id="inquiryForm"')), /contact-questions|contact-response-note|contact-next-step/);
assert.match(read('studio-refresh.css'), /grid-template-areas:"intro" "form" "help"/);

// Execute the actual submit handler with mocked transport: never send a test lead.
const submitCode = main.slice(main.indexOf("form.addEventListener('submit'"), main.indexOf('// Keep mobile keyboard'));
assert.ok(submitCode.length > 1000);
for (const mode of ['customer', 'test']) for (const outcome of ['success', 'success-tracking-failure', 'failure', 'failure-tracking-failure', 'network', 'timeout', 'whitespace', 'busy']) {
  let handler, payload, resetCount = 0;
  const events = [];
  const statuses = [];
  const accepted = outcome.startsWith('success');
  const form = {
    name: { value: outcome === 'whitespace' ? '   ' : '테스트 이름' }, phone: { value: '01000000000' },
    message: { value: '고객이 직접 쓴 문의' }, budget: { value: '' },
    addEventListener: (_, fn) => { handler = fn; }, setAttribute() {}, removeAttribute() {},
    reset() { resetCount++; }
  };
  const label = { textContent: '문의 보내기' };
  const submitBtn = { disabled: outcome === 'busy', classList: { add() {}, remove() {} }, querySelector: () => label };
  const context = getInquiryContext('?inquiry=cafe-startup');
  const sandbox = {
    submissionGuard: undefined, form, submitBtn, inquiryContext: context, inquiryEventParams, selectedType: '', typeCards: null,
    inquiryTracking: { attempt() {}, validationError() {}, params: () => ({ attempt_number: 1, inquiry_mode: mode }) },
    FORM_MSG: { need: 'need', ok: 'ok', err: 'err' }, inquiryPayload,
    sendInquiry: (data, signal) => sendInquiry(data, signal, sandbox.fetch),
    getLeadContext: () => ({ first_touch: 'naver / organic' }),
    fetch: async (_, opts) => {
      payload = JSON.parse(opts.body);
      if (outcome === 'network') throw new TypeError('network unavailable');
      if (outcome === 'timeout') throw Object.assign(new Error('timeout'), { name: 'AbortError' });
      return { ok: accepted, json: async () => ({ success: accepted }) };
    },
    trackEvent: (name, params) => {
      if (outcome.endsWith('tracking-failure')) throw new Error('Analytics unavailable');
      events.push({ name, params });
    },
    setStatus(message, ok) { statuses.push({ message, ok }); },
    applyInquiryContext() {}, document: { documentElement: { lang: 'ko' } }, location: { search: '' },
    AbortController, setTimeout, clearTimeout, console: { error() {} }
  };
  vm.runInNewContext(submitCode, sandbox);
  await handler({ preventDefault() {} });
  if (outcome === 'whitespace' || outcome === 'busy') {
    assert.equal(payload, undefined, `${outcome}: no request sent`);
    assert.equal(resetCount, 0);
    assert.equal(events.some(e => e.name === 'generate_lead'), false);
    continue;
  }
  assert.equal(payload.문의내용, '고객이 직접 쓴 문의');
  assert.equal(payload.접수구분.startsWith('테스트'), mode === 'test');
  assert.equal(payload.상담주제, context.topic);
  assert.equal(payload.상담연결글, 'https://wecocompany.com/cafe-startup-interior.html');
  assert.equal(payload.최초유입, 'naver / organic');
  assert.equal(submitBtn.disabled, false);
  assert.equal(label.textContent, '문의 보내기');
  assert.equal(resetCount, accepted ? 1 : 0);
  assert.equal(statuses.at(-1).message, accepted ? 'ok' : 'err');
  assert.equal(statuses.at(-1).ok, accepted);
  assert.equal(events.some(e => e.name === 'generate_lead'), mode === 'customer' && accepted && !outcome.endsWith('tracking-failure'));
  assert.equal(events.some(e => e.name === 'test_inquiry'), mode === 'test' && accepted && !outcome.endsWith('tracking-failure'));
  for (const event of events) assert.equal(event.params.inquiry_mode, mode);
  if (accepted) {
    if (events.length) assert.equal(events[0].params.inquiry_topic, 'cafe-startup');
  } else if (!outcome.endsWith('tracking-failure')) {
    assert.equal(events[0].name, 'form_submit_error');
    assert.equal(events[0].params.error_type, outcome === 'timeout' ? 'timeout' : outcome === 'network' ? 'network_error' : 'response_error');
    assert.equal(form.message.value, '고객이 직접 쓴 문의', 'retain message on failed submission');
  }
  assert.ok(!JSON.stringify(events).includes('01000000000'), 'no phone in analytics');
  assert.ok(!JSON.stringify(events).includes('고객이 직접 쓴 문의'), 'no message in analytics');
}
// Both inquiry entry points must separate tests without changing delivery or customer conversions.
const quickCode = read('quick-consult.mjs');
// The common quick form keeps the guide topic when a visitor arrives from an apartment or shop page.
const quickInit = quickCode.slice(quickCode.indexOf("const bar ="), quickCode.indexOf('\nfunction showStatus'));
for (const [fixedId, search, expected] of [
  [undefined, '?inquiry=daegu-apartment', 'daegu-apartment'],
  [undefined, '?inquiry=apartment', 'apartment'],
  [undefined, '?inquiry=daegu-commercial', 'daegu-commercial'],
  ['daegu-bbq', '?inquiry=apartment', 'daegu-bbq'],
  [undefined, '?inquiry=unknown', null], [undefined, '', null]
]) {
  let trackedContext;
  const quickForm = {dataset: {inquiry:fixedId}, querySelector() {return {};}, elements:{namedItem() {return {};}}};
  const quickBar = {querySelector: () => quickForm};
  vm.runInNewContext(quickInit, {
    window: {}, document:{getElementById:()=>quickBar,documentElement:{lang:'ko'}}, location:{search},
    getInquiryContext, inquiryEventParams,
    createInquiryTracking: (_,emit,params) => {trackedContext=params; return {};}
  });
  assert.equal(trackedContext.inquiry_topic || null, expected);
}
const quickSubmit = quickCode.slice(quickCode.indexOf("form.addEventListener('submit'"), quickCode.indexOf("\nif (!form.hasAttribute"));
for (const contextId of [null, 'daegu-apartment', 'daegu-commercial']) for (const mode of ['customer', 'test']) for (const accepted of [true, false]) {
  let handler, payload;
  const events = [];
  const status = [];
  const submit = { disabled: false, textContent: '보내기' };
  const form = { addEventListener: (_, fn) => { handler = fn; }, setAttribute() {}, removeAttribute() {}, reset() {} };
  const sandbox = {
    submissionGuard: undefined, form, submit, tracking: { attempt() {}, validationError() {}, params: () => ({ inquiry_mode: mode, form_name: 'quick_consult' }) },
    nameInput: { value: 'Fixture' }, phoneInput: { value: '01000000000' }, consent: { checked: true }, fields: [], context: getInquiryContext(`?inquiry=${contextId}`),
    getLeadContext: () => ({}), inquiryPayload,
    sendInquiry: async data => { payload = data; if (!accepted) throw new TypeError('offline'); },
    emit: (event, params) => events.push({event, params}), showStatus: (...args) => status.push(args), syncSpace() {},
    AbortController, setTimeout, clearTimeout
  };
  vm.runInNewContext(quickSubmit, sandbox);
  await handler({ preventDefault() {} });
  assert.equal(payload.접수구분.startsWith('테스트'), mode === 'test');
  assert.equal(payload.상담주제, contextId ? INQUIRY_GUIDES[contextId].topic : undefined);
  assert.equal(payload.상담연결글, contextId ? `https://wecocompany.com/${INQUIRY_GUIDES[contextId].page}` : undefined);
  assert.equal(events[0].event, accepted ? (mode === 'test' ? 'test_inquiry' : 'generate_lead') : 'form_submit_error');
  assert.equal(events[0].params.inquiry_mode, mode);
  assert.equal(status.at(-1)[1], accepted ? 'success' : 'error');
  assert.equal(submit.disabled, false);
  assert.doesNotMatch(JSON.stringify(events), /01000000000|Fixture/);
}
console.log(`PASS: ${Object.keys(INQUIRY_GUIDES).length} contextual guide routes, safe URL allowlist, preserved input/attribution, submit success/failure and analytics privacy (mocked, no email sent).`);
