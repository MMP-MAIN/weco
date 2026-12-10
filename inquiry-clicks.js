(function () {
  'use strict';

  var FORM_PATH = '/forms/d/e/1FAIpQLScijnr0jC0XspH4Xg7dP2m43a5lP3X05VgXJMin7Mxdsqw6mQ/viewform';
  // This optional, visible field belongs to the existing company-owned Google Form.
  // Never preselect the separate question asking where the customer heard about us.
  var CONTEXT_ENTRY = 'entry.2059105785';
  function token(value) {
    var text = String(value || '');
    return /^[a-zA-Z0-9_.-]{1,80}$/.test(text) && !/0?1[016789][- .]?\d{3,4}[- .]?\d{4}/.test(text) ? text : 'unknown';
  }
  function page(value) {
    return /^\/(?:[a-zA-Z0-9_-]+\.html)?$/.test(value || '') ? value : '/';
  }
  function touch(value) {
    var parts = String(value || '').split(' / ');
    var source = token(parts[0]).toLowerCase();
    var medium = token(parts[1]);
    var label = '외부 사이트';
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(source) || source === 'youtube') label = '유튜브';
    else if (source === 'naver' || /(^|\.)naver\.com$/.test(source)) {
      label = /(^|\.)(blog|cafe)\.naver\.com$/.test(source) ? '네이버 블로그·카페' :
        /(^|\.)(map|place|pcmap|m\.place)\.naver\.com$/.test(source) ? '네이버 지도·플레이스' : '네이버';
    } else if (source === 'google') label = '구글';
    else if (source === 'instagram' || /(^|\.)instagram\.com$/.test(source)) label = '인스타그램';
    else if (source === 'direct') label = '직접 방문 또는 경로 미확인';
    else if (source === 'unknown') label = '경로 미확인';
    return label + ' [' + source + ' / ' + medium + ']';
  }
  function record() {
    var context = {};
    try { context = window.WECO_JOURNEY?.context() || {}; } catch (_) {}
    var mode = new URLSearchParams(location.search).get('weco_test') === '1' ? 'test' : 'customer';
    return [
      '방문 기록 v1 (고객 선택과 별도 참고)',
      '최초 기록: ' + touch(context.first_touch),
      '이번 방문: ' + touch(context.last_touch),
      '확인 근거: ' + token(context.source_evidence),
      '캠페인: ' + token(context.campaign),
      '콘텐츠: ' + token(context.content),
      '첫 방문 페이지: ' + page(context.first_landing),
      '이번 방문 시작: ' + page(context.session_landing),
      '신청 버튼 페이지: ' + page(location.pathname),
      '접수 구분: ' + mode
    ].join('\n');
  }
  function decorate(link) {
    if (!link) return;
    try {
      var url = new URL(link.href, location.href);
      if (url.origin !== 'https://docs.google.com' || url.pathname !== FORM_PATH) return;
      url.searchParams.set('usp', 'pp_url');
      url.searchParams.set(CONTEXT_ENTRY, record());
      link.href = url.href;
    } catch (_) { /* Attribution must never prevent an inquiry. */ }
  }
  function prepare() {
    document.querySelectorAll('a[data-conversion="external_inquiry_form"]').forEach(decorate);
  }
  prepare();
  // A click opens an external form. It never proves that a response was submitted.
  document.addEventListener('click', function (event) {
    var link = event.target.closest?.('a[data-conversion="external_inquiry_form"]');
    decorate(link);
    if (!link || typeof window.gtag !== 'function') return;

    window.gtag('event', 'external_inquiry_form_click', {
      inquiry_channel: 'google_forms',
      inquiry_mode: new URLSearchParams(location.search).get('weco_test') === '1' ? 'test' : 'customer',
      click_page: location.pathname,
      page_language: document.documentElement.lang || 'ko'
    });
  }, true);
})();
