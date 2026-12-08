(() => {
  'use strict';

  const isEnglish = document.documentElement.lang.toLowerCase().startsWith('en');
  const ui = isEnglish
    ? {openMenu: 'Open menu', closeMenu: 'Close menu', linkCopied: 'Portfolio link copied.', linkFallback: 'Copy this link: '}
    : {openMenu: '打开导航', closeMenu: '关闭导航', linkCopied: '作品集链接已复制。', linkFallback: '请复制链接：'};

  const expandTarget = () => {
    const section = document.getElementById(location.hash.slice(1));
    const details = section?.querySelector(':scope > details');
    if (details) details.open = true;
  };
  window.addEventListener('hashchange', expandTarget);
  expandTarget();

  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  const setMenu = open => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? ui.closeMenu : ui.openMenu);
    mobileNav.hidden = !open;
  };
  menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
  mobileNav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      setMenu(false);
      menuButton.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header') && !mobileNav.hidden) setMenu(false);
  });
  window.matchMedia('(min-width: 651px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });

  document.querySelector('#copy-link').addEventListener('click', async () => {
    const url = document.querySelector('link[rel="canonical"]').href;
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = ui.linkCopied;
    } catch {
      status.textContent = ui.linkFallback + url;
    }
  });
  document.querySelector('#year').textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window) {
    const navLinks = [...document.querySelectorAll('.desktop-nav a')];
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-18% 0px -65% 0px' });
    document.querySelectorAll('#home, #services, #about, #architecture, #projects, #stack, #delivery, #experience, #contact').forEach(section => sectionObserver.observe(section));
  }
})();
