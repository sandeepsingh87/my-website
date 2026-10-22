(function () {
  const root = document.documentElement;
  const THEME_KEY = 'theme';
  const DEFAULT_THEME = 'light';

  function getStoredTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      // The current page still updates even when storage is unavailable.
    }
  }

  function applyTheme(theme) {
    const nextTheme = theme === 'dark' ? 'dark' : DEFAULT_THEME;
    root.setAttribute('data-theme', nextTheme);
    root.style.colorScheme = nextTheme;
    document.querySelectorAll('[data-theme-toggle]').forEach((button) => setThemeIcon(button, nextTheme));
    syncLinkedInBadge();
    return nextTheme;
  }

  function setThemeIcon(button, theme) {
    if (!button) return;
    button.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
    button.innerHTML = theme === 'dark'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  function syncLinkedInBadge() {
    const badge = document.querySelector('.LI-profile-badge');
    if (!badge) return;
    badge.setAttribute('data-theme', root.getAttribute('data-theme') || 'light');
    if (window.LIRenderAll) window.LIRenderAll();
  }

  function initThemeToggle() {
    let theme = applyTheme(getStoredTheme() || DEFAULT_THEME);
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        theme = theme === 'dark' ? 'light' : 'dark';
        storeTheme(theme);
        applyTheme(theme);
        setTimeout(syncLinkedInBadge, 50);
      });
    });

    window.addEventListener('storage', (event) => {
      if (event.key !== THEME_KEY) return;
      theme = applyTheme(event.newValue || DEFAULT_THEME);
    });
  }

  function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobile-menu');
    if (!hamburger || !menu) return;
    const nav = hamburger.closest('.nav');
    const desktop = window.matchMedia('(min-width: 1024px)');

    function isOpen() {
      return menu.classList.contains('open');
    }

    function setOpen(open, returnFocus) {
      menu.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.body.classList.toggle('nav-open', open);
      if (nav) nav.classList.toggle('nav-open', open);
      if (!open && returnFocus) hamburger.focus({ preventScroll: true });
    }

    hamburger.addEventListener('click', () => setOpen(!isOpen()));

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      setOpen(false, true);
    });

    document.addEventListener('click', (event) => {
      if (!isOpen()) return;
      if (menu.contains(event.target) || hamburger.contains(event.target)) return;
      setOpen(false);
    });

    desktop.addEventListener('change', (event) => {
      if (event.matches && isOpen()) setOpen(false);
    });

    window.closeMobile = function closeMobile() {
      setOpen(false);
    };
  }

  function initNavScroll() {
    const nav = document.querySelector('.nav--home');
    if (!nav) return;
    let ticking = false;

    function update() {
      nav.classList.toggle('is-scrolled', window.scrollY > 12);
      ticking = false;
    }

    update();
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
  }

  function initScrollTop() {
    const button = document.getElementById('scroll-top');
    if (!button) return;

    window.addEventListener('scroll', () => {
      button.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  function initReadingProgress() {
    const bar = document.querySelector('[data-reading-progress-fill], #progFill');
    const label = document.querySelector('[data-reading-progress-label], #progPct');
    if (!bar && !label) return;

    function update() {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const percent = maxScroll > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100))) : 0;
      if (bar) bar.style.width = percent + '%';
      if (label) label.textContent = percent + '%';
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  function initFeaturedPlaybook() {
    const container = document.querySelector('[data-featured-playbook]');
    const bookContainer = document.querySelector('[data-book-playbook]');
    if (!container && !bookContainer) return;

    const catalog = Array.isArray(window.LIBRARY) ? window.LIBRARY : [];
    const byLatest = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));
    const picks = [
      ...catalog.filter((entry) => entry.featured),
      ...catalog.filter((entry) => !entry.featured)
    ].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || byLatest(a, b)).slice(0, 3);

    document.querySelectorAll('[data-featured-count]').forEach((node) => {
      node.textContent = String(catalog.length);
    });
    document.querySelectorAll('[data-library-count]').forEach((node) => {
      node.textContent = String(catalog.length);
    });

    if (container) {
      container.innerHTML = '';

      if (!picks.length) {
        const message = document.createElement('p');
        message.className = 'pb__empty';
        message.textContent = 'New playbook entries are coming soon.';
        container.appendChild(message);
      } else {
        picks.forEach((entry, index) => {
          const link = document.createElement('a');
          link.className = 'pb-item' + (entry.featured ? ' pb-item--featured' : '');
          link.href = entry.file;
          link.setAttribute('aria-label', 'Read ' + entry.title);

          const num = document.createElement('span');
          num.className = 'pb-item__num';
          num.textContent = String(index + 1).padStart(2, '0');

          const body = document.createElement('div');

          const meta = document.createElement('p');
          meta.className = 'pb-item__meta';
          meta.textContent = (entry.featured ? 'Featured · ' : '') + entry.category + ' · ' + entry.duration;

          const title = document.createElement('h3');
          title.className = 'pb-item__title';
          title.textContent = entry.title;

          const desc = document.createElement('p');
          desc.className = 'pb-item__desc';
          desc.textContent = entry.description;

          const arrow = document.createElement('span');
          arrow.className = 'pb-item__arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '↗';

          body.append(meta, title, desc);
          link.append(num, body, arrow);
          container.appendChild(link);
        });
      }
    }

    if (bookContainer) {
      bookContainer.innerHTML = '';
      picks.forEach((entry, index) => {
        const link = document.createElement('a');
        link.className = 'book-entry';
        link.href = entry.file;
        link.setAttribute('aria-label', 'Read ' + entry.title);

        const num = document.createElement('span');
        num.className = 'book-entry__num';
        num.textContent = String(index + 1).padStart(2, '0');

        const body = document.createElement('span');

        const title = document.createElement('span');
        title.className = 'book-entry__title';
        title.textContent = entry.title;

        const meta = document.createElement('span');
        meta.className = 'book-entry__meta';
        meta.textContent = entry.category + ' · ' + entry.duration;

        const arrow = document.createElement('span');
        arrow.className = 'book-entry__arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '↗';

        body.append(title, meta);
        link.append(num, body, arrow);
        bookContainer.appendChild(link);
      });
    }
  }

  function initToc() {
    const headings = document.querySelectorAll('.prose h2[id]');
    const tocLinks = document.querySelectorAll('.toc__list a');
    if (!headings.length || !tocLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((link) => link.classList.remove('active'));
        const active = document.querySelector('.toc__list a[href="#' + entry.target.id + '"]');
        if (active) active.classList.add('active');
      });
    }, { rootMargin: '-20% 0% -70% 0%' });

    headings.forEach((heading) => observer.observe(heading));
  }

  window.copyCode = function copyCode(button) {
    const pre = button.closest('.code-block, .code-wrap')?.querySelector('pre');
    if (!pre) return;
    navigator.clipboard.writeText(pre.innerText).then(() => {
      const original = button.textContent;
      button.textContent = 'Copied!';
      button.classList.add('copied');
      setTimeout(() => {
        button.textContent = original;
        button.classList.remove('copied');
      }, 2000);
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileNav();
    initNavScroll();
    initScrollTop();
    initReadingProgress();
    initFeaturedPlaybook();
    initToc();
  });
})();
