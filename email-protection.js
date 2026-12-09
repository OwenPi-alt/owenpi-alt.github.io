(() => {
  'use strict';
  const address = () => atob('Y2h1YW5nemFveGluZ2Z1dmlwQGdtYWlsLmNvbQ==');
  const reveal = link => {
    const email = address();
    link.textContent = email;
    link.href = 'mailto:' + email;
    link.dataset.emailAction = 'send';
  };
  // Offer direct composition only when this script can resolve the address.
  document.querySelectorAll('[data-compose-email]').forEach(link => { link.hidden = false; });
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-email-action]');
    if (!link || event.defaultPrevented) return;
    if (link.dataset.emailAction === 'reveal') {
      event.preventDefault();
      reveal(link);
      return;
    }
    const subject = link.dataset.emailSubject;
    link.href = 'mailto:' + address() + (subject ? '?subject=' + encodeURIComponent(subject) : '');
  });
  window.addEventListener('beforeprint', () => document.querySelectorAll('[data-email-action="reveal"]').forEach(reveal));
})();
