(function () {
  'use strict';

  var FORM_PATH = '/forms/d/e/1FAIpQLScijnr0jC0XspH4Xg7dP2m43a5lP3X05VgXJMin7Mxdsqw6mQ/viewform';
  var FORM_URL = 'https://docs.google.com' + FORM_PATH;
  var CHAT_URL = 'https://open.kakao.com/o/sBasXuKi';
  // This optional, visible field belongs to the existing company-owned Google Form.
  // Never preselect the separate question asking where the customer heard about us.
  var CONTEXT_ENTRY = 'entry.2059105785';
  var upgradedLinks = new WeakSet();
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
    else if (source === 'pickle.com' || source === 'pickle') label = '피클';
    else if (source === 'muse.ai' || source === 'muse') label = '뮤즈';
    else if (source === 'instagram' || /(^|\.)instagram\.com$/.test(source)) label = '인스타그램';
    else if (source === 'direct') label = '직접 방문 또는 경로 미확인';
    else if (source === 'unknown') label = '경로 미확인';
    return label + ' [' + source + ' / ' + medium + ']';
  }
  function record(link) {
    var context = {};
    try { context = window.WECO_JOURNEY?.context() || {}; } catch (_) {}
    var mode = new URLSearchParams(location.search).get('weco_test') === '1' ? 'test' : 'customer';
    var lines = [
      '방문 기록 v1 (고객 선택과 별도 참고)',
      '최초 기록: ' + touch(context.first_touch),
      '이번 방문: ' + touch(context.last_touch),
      '확인 근거: ' + token(context.source_evidence),
      '캠페인: ' + token(context.campaign),
      '콘텐츠: ' + token(context.content),
      '첫 방문 페이지: ' + page(context.first_landing),
      '이번 방문 시작: ' + page(context.session_landing),
      '신청 버튼 페이지: ' + page(location.pathname)
    ];
    var topic = link.getAttribute?.('data-inquiry-topic');
    if (/^[a-z][a-z0-9-]{0,49}$/.test(topic || '')) lines.push('상담 주제: ' + topic);
    lines.push('접수 구분: ' + mode);
    return lines.join('\n');
  }
  function decorate(link) {
    if (!link) return;
    try {
      var url = new URL(link.href, location.href);
      if (url.origin !== 'https://docs.google.com' || url.pathname !== FORM_PATH) return;
      url.searchParams.set('usp', 'pp_url');
      url.searchParams.set(CONTEXT_ENTRY, record(link));
      link.href = url.href;
    } catch (_) { /* Attribution must never prevent an inquiry. */ }
  }
  function prepare() {
    // Keep the original contact anchors as no-script fallbacks. Only upgrade
    // same-site routes whose destination is the homepage contact area.
    document.querySelectorAll('a[href$="#contact"], a[data-direct-consult]').forEach(function (link) {
      if (!link.getAttribute) return;
      try {
        var href = new URL(link.getAttribute('href'), location.href);
        var isHomeContact = href.origin === location.origin && href.hash === '#contact' &&
          /^\/(?:index\.html|en\.html|vi\.html)?$/.test(href.pathname);
        if (!isHomeContact && !link.hasAttribute('data-direct-consult')) return;
        var topic = href.searchParams.get('inquiry');
        if (/^[a-z][a-z0-9-]{0,49}$/.test(topic || '')) link.setAttribute('data-inquiry-topic', topic);
        link.href = FORM_URL;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('data-conversion', 'external_inquiry_form');
        if (isHomeContact) upgradedLinks.add(link);
      } catch (_) { /* The original CTA remains available. */ }
    });
    document.querySelectorAll('a[data-conversion="external_inquiry_form"]').forEach(decorate);
    if (document.documentElement.lang !== 'ko') return;
    // Extend guide endings, without adding another fixed bar or changing their copy.
    document.querySelectorAll('.next-card').forEach(function (card) {
      var form = card.querySelector?.('a[data-conversion="external_inquiry_form"]');
      if (!form || card.querySelector('a[href^="https://open.kakao.com/"]')) return;
      var chat = document.createElement('a');
      chat.href = CHAT_URL;
      chat.target = '_blank';
      chat.rel = 'noopener noreferrer';
      chat.className = 'guide-kakao-action';
      chat.textContent = '카카오 상담 ↗';
      chat.setAttribute('data-consult-kakao', '');
      chat.setAttribute('data-consult-placement', 'guide-end');
      form.setAttribute('data-consult-placement', 'guide-end');
      var topic = form.getAttribute('data-inquiry-topic');
      if (topic) chat.setAttribute('data-inquiry-topic', topic);
      form.after(chat);
    });
  }
  prepare();
  // A click opens an external form. It never proves that a response was submitted.
  document.addEventListener('click', function (event) {
    var link = event.target.closest?.('a[data-conversion="external_inquiry_form"]');
    decorate(link);
    var chat = link ? null : event.target.closest?.('a[data-consult-kakao]');
    if (typeof window.gtag !== 'function' || (!link && chat?.href !== CHAT_URL)) return;

    var mode = new URLSearchParams(location.search).get('weco_test') === '1' ? 'test' : 'customer';
    var action = link || chat;
    var params = {
      inquiry_channel: link ? 'google_forms' : 'kakao_openchat',
      inquiry_mode: mode,
      click_page: location.pathname,
      page_language: document.documentElement.lang || 'ko'
    };
    var topic = action.getAttribute?.('data-inquiry-topic');
    var placement = action.getAttribute?.('data-consult-placement');
    if (placement && /^[a-z][a-z0-9-]{0,49}$/.test(placement)) params.cta_placement = placement;
    if (placement && /^[a-z][a-z0-9-]{0,49}$/.test(topic || '')) params.inquiry_topic = topic;
    window.gtag('event', link ? 'external_inquiry_form_click' : 'kakao_consult_click', params);
    // The insight tracker used the old #contact href to count an intent click.
    // Keep the legacy signal without sending the decorated URL or recording a lead.
    if (mode === 'customer' && upgradedLinks.has(link) && window.__wecoPerformanceTrackingRequested) {
      var signal = { content_type: 'insight', landing_path: location.pathname, link_url: '#contact' };
      window.gtag('event', 'contact_cta_click', signal);
      if (typeof window.fbq === 'function') window.fbq('trackCustom', 'contact_cta_click', signal);
    }
  }, true);
})();
