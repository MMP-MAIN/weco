(function () {
  'use strict';

  // A click opens an external form. It never proves that a response was submitted.
  document.addEventListener('click', function (event) {
    var link = event.target.closest?.('a[data-conversion="external_inquiry_form"]');
    if (!link || typeof window.gtag !== 'function') return;

    window.gtag('event', 'external_inquiry_form_click', {
      inquiry_channel: 'google_forms',
      inquiry_mode: new URLSearchParams(location.search).get('weco_test') === '1' ? 'test' : 'customer',
      click_page: location.pathname,
      page_language: document.documentElement.lang || 'ko'
    });
  }, true);
})();
