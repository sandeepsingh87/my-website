/* Home page book experience — a fixed, tactile monograph.
   Loaded only by index.html. The classic view remains the no-JavaScript fallback. */
(function () {
  'use strict';

  var LAST_SPREAD = 9;
  var HUD_COUNT = 9;
  var PAGE_NAMES = ['Cover', 'Title', 'About', 'Playbook', 'Expertise', 'Career', 'Skills', 'Community', 'Contact'];
  var ANNOUNCE_NAMES = PAGE_NAMES.concat(['Back cover']);
  var HASH_SPREAD = {
    about: 2,
    playbook: 3,
    expertise: 4,
    experience: 5,
    skills: 6,
    community: 7,
    contact: 8
  };
  var SPREAD_HASH = ['', '', '#about', '#playbook', '#expertise', '#experience', '#skills', '#community', '#contact', '#contact'];
  var SPREAD_SECTION = ['', '', 'about', 'playbook', 'expertise', 'experience', 'skills', 'community', 'contact', 'contact'];

  var root = document.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var finePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function isReduced() {
    return !!(reduceMotion && reduceMotion.matches);
  }

  function isCompact() {
    return window.matchMedia ? window.matchMedia('(max-height: 559px)').matches : false;
  }

  function spreadFromHash(hash) {
    var id = String(hash || '').replace(/^#/, '').toLowerCase();
    return Object.prototype.hasOwnProperty.call(HASH_SPREAD, id) ? HASH_SPREAD[id] : null;
  }

  function viewFromDOM() {
    return root.getAttribute('data-view') === 'classic' ? 'classic' : 'book';
  }

  function storeView(view) {
    try {
      window.localStorage.setItem('homeView', view);
    } catch (error) {
      // The switch still works for the current page when storage is unavailable.
    }
  }

  function replacePath(hash) {
    try {
      var path = window.location.pathname + window.location.search + (hash || '');
      window.history.replaceState(null, '', path);
    } catch (error) {
      // Embedded browsers can block history updates; navigation still works.
    }
  }

  function focusWithoutScroll(element) {
    if (!element) return;
    try {
      element.focus({ preventScroll: true });
    } catch (error) {
      element.focus();
    }
  }

  function stampQuickButton(button, view) {
    if (!button) return;
    var next = view === 'book' ? 'classic' : 'book';
    button.setAttribute('aria-label', 'Switch to ' + (next === 'classic' ? 'Classic' : 'Book') + ' view');
    button.innerHTML = next === 'classic'
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/></svg>';
  }

  function syncViewControls(view) {
    document.querySelectorAll('[data-view-set]').forEach(function (button) {
      var active = button.getAttribute('data-view-set') === view;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    stampQuickButton(document.querySelector('[data-view-quick]'), view);
  }

  function scrollClassicTo(section) {
    var nav = document.querySelector('.nav');
    var navHeight = nav ? nav.offsetHeight : 0;
    var target = section ? document.getElementById(section) : null;
    var top = target ? target.getBoundingClientRect().top + window.scrollY - navHeight - 12 : 0;
    window.scrollTo({ top: Math.max(0, top), behavior: isReduced() ? 'auto' : 'smooth' });
  }

  function initViewSwitch(onChange) {
    syncViewControls(viewFromDOM());

    document.querySelectorAll('[data-view-set]').forEach(function (button) {
      button.addEventListener('click', function () {
        onChange(button.getAttribute('data-view-set'));
      });
    });

    var quick = document.querySelector('[data-view-quick]');
    if (quick) {
      quick.addEventListener('click', function () {
        onChange(viewFromDOM() === 'book' ? 'classic' : 'book');
      });
    }

    window.addEventListener('storage', function (event) {
      if (event.key !== 'homeView') return;
      onChange(event.newValue === 'classic' ? 'classic' : 'book', true);
    });
  }

  function initBook(view) {
    var stage = view.querySelector('[data-book-stage]');
    var scene = view.querySelector('[data-book-scene]');
    var camera = view.querySelector('[data-book-camera]');
    var book = view.querySelector('[data-book-book]');
    var backCover = view.querySelector('[data-book-backcover]');
    var hint = view.querySelector('[data-book-hint]');
    var live = view.querySelector('[data-book-live]');
    var openButton = view.querySelector('[data-book-open]');
    var prevButton = view.querySelector('[data-book-prev]');
    var nextButton = view.querySelector('[data-book-next]');
    var pageLabel = view.querySelector('[data-book-page-label]');
    var pageName = view.querySelector('[data-book-page-name]');
    var dots = Array.prototype.slice.call(view.querySelectorAll('[data-book-dot]'));
    var leaves = Array.prototype.slice.call(view.querySelectorAll('[data-leaf]'));

    if (!stage || !scene || !camera || !book || !leaves.length) {
      initViewSwitch(function (next, fromStorage) {
        if (!fromStorage) storeView(next);
        root.setAttribute('data-view', next);
        syncViewControls(next);
      });
      return;
    }

    var END_CAMERA = { y: 0, z: 0, s: 1, rx: 0 };
    var cam = { y: 0, z: -900, s: 0.65, rx: 7 };
    var approach = null;
    var timers = [];
    var suppressClickUntil = 0;
    var parallaxRaf = 0;
    var parallaxTarget = { x: 0, y: 0 };
    var parallaxCurrent = { x: 0, y: 0 };
    var drag = null;
    var pageScroll = { raf: 0, page: null, target: 0 };

    var state = {
      phase: 'arrival',
      spread: 0,
      busy: false,
      lastSpread: 0,
      wheelAccum: 0,
      lastWheelAt: 0,
      wheelLockedUntil: 0,
      wheelNeedsQuiet: false
    };

    function arrivalCamera() {
      return { y: window.innerHeight * 0.04, z: -900, s: 0.65, rx: 7 };
    }

    function later(fn, delay) {
      var id = window.setTimeout(function () {
        timers = timers.filter(function (timer) { return timer !== id; });
        fn();
      }, delay);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach(function (timer) { window.clearTimeout(timer); });
      timers = [];
    }

    function paintCamera() {
      camera.style.transform =
        'translate3d(' + parallaxCurrent.x.toFixed(2) + 'px, ' +
        (cam.y + parallaxCurrent.y).toFixed(2) + 'px, ' + cam.z.toFixed(2) + 'px) ' +
        'rotateX(' + cam.rx.toFixed(2) + 'deg) scale(' + cam.s.toFixed(4) + ')';
    }

    function setCamera(next) {
      cam = next;
      paintCamera();
    }

    function cancelApproach() {
      if (!approach) return null;
      var done = approach.done;
      window.cancelAnimationFrame(approach.raf);
      approach = null;
      return done;
    }

    function animateCamera(to, duration, done) {
      if (duration <= 0 || isReduced()) {
        setCamera(to);
        if (done) done();
        return;
      }
      var doneBefore = cancelApproach();
      if (doneBefore) doneBefore();
      var from = { y: cam.y, z: cam.z, s: cam.s, rx: cam.rx };
      var started = window.performance.now();
      view.classList.remove('is-settled');
      var record = { raf: 0, done: done || null };
      approach = record;

      function tick(now) {
        if (approach !== record) return;
        var progress = clamp((now - started) / duration, 0, 1);
        var eased = 1 - Math.pow(1 - progress, 4);
        setCamera({
          y: from.y + (to.y - from.y) * eased,
          z: from.z + (to.z - from.z) * eased,
          s: from.s + (to.s - from.s) * eased,
          rx: from.rx + (to.rx - from.rx) * eased
        });
        if (progress < 1) {
          record.raf = window.requestAnimationFrame(tick);
          return;
        }
        approach = null;
        if (record.done) record.done();
      }

      record.raf = window.requestAnimationFrame(tick);
    }

    function setPhase(phase) {
      state.phase = phase;
      view.setAttribute('data-phase', phase);
      if (hint) {
        var label = hint.querySelector('span');
        if (label) label.textContent = phase === 'reading' ? 'Drag a page · Scroll · ← →' : 'Scroll to open the briefing';
      }
    }

    function setInert(element, hidden) {
      if (!element) return;
      if (hidden) {
        element.setAttribute('aria-hidden', 'true');
        if ('inert' in element) {
          element.inert = true;
        } else {
          element.setAttribute('inert', '');
        }
        return;
      }
      element.removeAttribute('aria-hidden');
      if ('inert' in element) {
        element.inert = false;
      } else {
        element.removeAttribute('inert');
      }
    }

    function setLeafRotation(leaf, degrees) {
      leaf.style.transform = 'rotateY(' + Number(degrees).toFixed(2) + 'deg)';
    }

    function setLeafShade(leaf, opacity) {
      leaf.querySelectorAll('.leaf__shade').forEach(function (node) {
        node.style.opacity = String(opacity);
      });
    }

    function prepareShades() {
      leaves.forEach(function (leaf) {
        leaf.querySelectorAll('.leaf__face').forEach(function (face) {
          if (face.querySelector('.leaf__shade')) return;
          var shade = document.createElement('span');
          shade.className = 'leaf__shade';
          shade.setAttribute('aria-hidden', 'true');
          face.appendChild(shade);
        });
      });
    }

    function stack() {
      leaves.forEach(function (leaf, index) {
        var turned = index < state.spread;
        setLeafRotation(leaf, turned ? -180 : 0);
        leaf.style.setProperty('--leaf-z', String(turned ? 100 + index : 100 + (leaves.length - index)));
      });
    }

    function updateFaces() {
      var active = document.activeElement;
      var focusHidden = false;

      leaves.forEach(function (leaf, index) {
        var front = leaf.querySelector('[data-face="front"]');
        var back = leaf.querySelector('[data-face="back"]');
        var frontVisible = state.spread === 0 ? index === 0 : index === state.spread;
        var backVisible = state.spread > 0 && index === state.spread - 1;

        if ((!frontVisible && front && front.contains(active)) || (!backVisible && back && back.contains(active))) {
          focusHidden = true;
        }
        setInert(front, !frontVisible);
        setInert(back, !backVisible);
      });

      if (backCover && backCover.contains(active) && state.spread !== LAST_SPREAD) focusHidden = true;
      setInert(backCover, state.spread !== LAST_SPREAD);

      if (focusHidden) focusWithoutScroll(book);
    }

    function updateUI() {
      var hudIndex = Math.min(state.spread, HUD_COUNT - 1);
      if (pageLabel) pageLabel.textContent = pad(hudIndex + 1) + ' / ' + pad(HUD_COUNT);
      if (pageName) pageName.textContent = PAGE_NAMES[hudIndex] || '';
      dots.forEach(function (dot, index) {
        var active = index === hudIndex;
        dot.classList.toggle('is-active', active);
        if (active) {
          dot.setAttribute('aria-current', 'page');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
      if (prevButton) prevButton.disabled = state.spread <= 0;
      if (nextButton) nextButton.disabled = state.spread >= LAST_SPREAD;
    }

    function syncHash() {
      var hash = SPREAD_HASH[state.spread] || '';
      if (hash === window.location.hash) return;
      replacePath(hash);
    }

    function announce() {
      if (!live) return;
      if (state.spread === 0) {
        live.textContent = 'Cover closed. The book is closed.';
        return;
      }
      live.textContent = 'Spread ' + (state.spread + 1) + ' of ' + (LAST_SPREAD + 1) + ': ' + ANNOUNCE_NAMES[state.spread] + '.';
    }

    function beginTurn(leaf, duration, z) {
      leaf.classList.remove('is-dragging');
      setLeafShade(leaf, 0);
      leaf.style.setProperty('--leaf-dur', duration + 'ms');
      leaf.style.setProperty('--leaf-z', String(z || 900));
      leaf.classList.add('is-turning');
      void leaf.offsetWidth;
    }

    function endTurn(leaf) {
      leaf.classList.remove('is-turning');
      leaf.style.removeProperty('--leaf-dur');
      setLeafShade(leaf, 0);
    }

    function beginCast(duration) {
      book.style.setProperty('--leaf-dur', duration + 'ms');
      book.classList.add('is-turning-page');
    }

    function endCast() {
      book.classList.remove('is-turning-page');
      book.style.removeProperty('--leaf-dur');
    }

    var fittedWidth = 0;
    var fittedHeight = 0;

    function fit() {
      if (stage.offsetParent === null && stage.getClientRects().length === 0) return;
      var rect = scene.getBoundingClientRect();
      if (rect.width < 80 || rect.height < 80) return;
      var singlePage = window.matchMedia('(max-width: 899px)').matches;
      var width;
      var height;

      if (singlePage) {
        width = Math.min(rect.width - 2, 520);
        height = Math.min(rect.height - 2, width / 0.62);
        if (height < width / 0.62) width = height * 0.62;
      } else {
        var ratio = rect.height < 620 ? 0.78 : 0.72;
        height = Math.min(rect.height - 4, 920);
        width = height * ratio;
        if (width > 560) {
          width = 560;
          height = width / ratio;
        }
        var widthLimit = (rect.width - 12) / 2;
        if (width > widthLimit) {
          width = widthLimit;
          height = width / ratio;
        }
      }

      width = Math.max(260, Math.round(width));
      height = Math.max(400, Math.round(height));
      if (width === fittedWidth && height === fittedHeight) return;
      fittedWidth = width;
      fittedHeight = height;
      view.style.setProperty('--page-w', width + 'px');
      view.style.setProperty('--page-h', height + 'px');
    }

    function applyCameraForPhase() {
      if (state.spread === 0) {
        setCamera(arrivalCamera());
      } else {
        setCamera(END_CAMERA);
      }
    }

    function jumpInstant(target) {
      var next = clamp(Number(target) || 0, 0, LAST_SPREAD);
      cancelApproach();
      clearTimers();
      stopPageScroll();
      state.busy = false;
      state.drag = null;
      drag = null;
      view.classList.remove('is-dragging');
      state.spread = next;
      state.lastSpread = next;
      view.classList.add('is-instant');
      view.style.setProperty('--shift', next === 0 ? '0.5' : '0');
      book.classList.toggle('is-open', next > 0);
      book.classList.remove('is-turning-page');
      book.style.removeProperty('--leaf-dur');
      leaves.forEach(function (leaf, index) {
        leaf.classList.remove('is-turning', 'is-dragging');
        setLeafShade(leaf, 0);
        leaf.style.setProperty('--leaf-dur', '0ms');
        setLeafRotation(leaf, index < next ? -180 : 0);
        leaf.style.setProperty('--leaf-z', String(index < next ? 100 + index : 100 + (leaves.length - index)));
      });
      setPhase(next === 0 ? 'arrival' : 'reading');
      applyCameraForPhase();
      view.classList.add('is-settled');
      updateUI();
      updateFaces();
      syncHash();
      announce();
      resetParallax();

      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          view.classList.remove('is-instant');
          leaves.forEach(function (leaf) {
            leaf.style.removeProperty('--leaf-dur');
          });
          stack();
        });
      });
    }

    function finaliseTurn() {
      state.busy = false;
      endCast();
      stack();
    }

    function openSequence() {
      if (state.phase === 'opening' || state.phase === 'reading' || state.phase === 'closing') return true;
      if (isCompact()) return false;

      if (isReduced()) {
        jumpInstant(1);
        return true;
      }

      clearTimers();
      resetParallax();
      state.busy = true;
      state.spread = 1;
      state.lastSpread = 1;
      setPhase('opening');
      view.classList.remove('is-settled');
      view.style.setProperty('--shift', '0');
      animateCamera(END_CAMERA, 760, null);
      leaf0Opening();
      updateUI();
      updateFaces();
      syncHash();
      announce();

      later(function () {
        endTurn(leaves[0]);
        endCast();
        book.classList.add('is-open');
        state.busy = false;
        setPhase('reading');
        view.classList.add('is-settled');
        updateUI();
        updateFaces();
        announce();
        if (openButton && openButton.contains(document.activeElement)) focusWithoutScroll(book);
      }, 800);
      return true;
    }

    function leaf0Opening() {
      var cover = leaves[0];
      beginTurn(cover, 620, 900);
      beginCast(620);
      setLeafRotation(cover, -180);
      later(function () {
        book.classList.add('is-open');
      }, 120);
    }

    function nextSpread() {
      if (state.phase !== 'reading' || state.busy || drag) return false;
      if (state.spread >= LAST_SPREAD) return false;
      if (isReduced()) {
        jumpInstant(state.spread + 1);
        return true;
      }

      var leaf = leaves[state.spread];
      var target = state.spread + 1;
      if (!leaf) {
        jumpInstant(target);
        return true;
      }

      stopPageScroll();
      state.busy = true;
      state.spread = target;
      state.lastSpread = target;
      beginTurn(leaf, 480, 900);
      beginCast(480);
      setLeafRotation(leaf, -180);
      updateUI();
      updateFaces();
      syncHash();
      announce();

      later(function () {
        endTurn(leaf);
        finaliseTurn();
      }, 500);
      return true;
    }

    function prevSpread() {
      if (state.phase !== 'reading' || state.busy || drag) return false;
      if (state.spread <= 0) return false;
      if (state.spread === 1) {
        closeToCover();
        return true;
      }
      if (isReduced()) {
        jumpInstant(state.spread - 1);
        return true;
      }

      var target = state.spread - 1;
      var leaf = leaves[target];
      if (!leaf) {
        jumpInstant(target);
        return true;
      }

      stopPageScroll();
      state.busy = true;
      state.spread = target;
      state.lastSpread = target;
      beginTurn(leaf, 460, 900);
      beginCast(460);
      setLeafRotation(leaf, 0);
      updateUI();
      updateFaces();
      syncHash();
      announce();

      later(function () {
        endTurn(leaf);
        finaliseTurn();
      }, 480);
      return true;
    }

    function goTo(target) {
      var next = clamp(Number(target) || 0, 0, LAST_SPREAD);
      if (drag) return;

      if (state.phase === 'arrival' || state.phase === 'approach') {
        if (next === 0) return;
        jumpInstant(next);
        return;
      }
      if (state.phase === 'opening' || state.phase === 'closing' || state.busy) return;
      if (next === state.spread) return;
      if (next === 0) {
        closeToCover();
        return;
      }
      if (isReduced()) {
        jumpInstant(next);
        return;
      }
      if (next === state.spread + 1) {
        nextSpread();
        return;
      }
      if (next === state.spread - 1) {
        prevSpread();
        return;
      }

      var from = state.spread;
      var forward = next > from;
      var order = [];
      var index;

      if (forward) {
        for (index = from; index < next; index += 1) order.push({ leaf: index, turned: true });
      } else {
        for (index = from - 1; index >= next; index -= 1) order.push({ leaf: index, turned: false });
      }

      stopPageScroll();
      var stepDuration = 300;
      var stagger = 36;
      var total = (order.length - 1) * stagger + stepDuration;
      state.busy = true;
      state.spread = next;
      state.lastSpread = next;
      beginCast(total + 40);
      updateUI();
      updateFaces();
      syncHash();
      announce();

      order.forEach(function (item, step) {
        later(function () {
          var leaf = leaves[item.leaf];
          if (!leaf) return;
          beginTurn(leaf, stepDuration, 900 + step);
          setLeafRotation(leaf, item.turned ? -180 : 0);
          later(function () { endTurn(leaf); }, stepDuration + 20);
        }, step * stagger);
      });

      later(function () {
        state.busy = false;
        endCast();
        stack();
      }, total + 60);
    }

    function closeToCover() {
      if (state.phase === 'arrival' || state.phase === 'closing' || state.phase === 'opening') return;
      if (state.busy) return;
      if (state.spread <= 0) return;
      if (isReduced()) {
        jumpInstant(0);
        return;
      }

      var from = state.spread;
      var hadFocus = view.contains(document.activeElement);
      clearTimers();
      stopPageScroll();
      state.busy = true;
      setPhase('closing');
      resetParallax();
      var order = 0;

      for (var index = from - 1; index >= 1; index -= 1) {
        (function (leafIndex, delay) {
          later(function () {
            var leaf = leaves[leafIndex];
            if (!leaf) return;
            beginTurn(leaf, 220, 900 + order);
            order += 1;
            setLeafRotation(leaf, 0);
            later(function () { endTurn(leaf); }, 240);
          }, delay);
        })(index, (from - 1 - index) * 20);
      }

      later(function () {
        var cover = leaves[0];
        if (!cover) return;
        beginTurn(cover, 620, 900);
        book.classList.remove('is-turning-page');
        void book.offsetWidth;
        beginCast(620);
        setLeafRotation(cover, 0);
        view.style.setProperty('--shift', '0.5');
        animateCamera(arrivalCamera(), 700);

        later(function () {
          endTurn(cover);
          endCast();
          book.classList.remove('is-open');
          state.spread = 0;
          state.lastSpread = 0;
          state.busy = false;
          stack();
          setPhase('arrival');
          view.classList.add('is-settled');
          updateUI();
          updateFaces();
          syncHash();
          announce();
          if (hadFocus) focusWithoutScroll(openButton || book);
        }, 720);
      }, 200);
    }

    function scrollablePage(target) {
      var page = target && target.closest ? target.closest('.page__main') : null;
      if (!page) return null;
      return page.scrollHeight > page.clientHeight + 1 ? page : null;
    }

    function pageScrollMax(page) {
      return Math.max(0, page.scrollHeight - page.clientHeight);
    }

    function stopPageScroll() {
      if (pageScroll.raf) window.cancelAnimationFrame(pageScroll.raf);
      pageScroll.raf = 0;
      pageScroll.page = null;
      pageScroll.target = 0;
    }

    function pageScrollTick() {
      pageScroll.raf = 0;
      var page = pageScroll.page;
      if (!page || !page.isConnected) return;
      var max = pageScrollMax(page);
      pageScroll.target = clamp(pageScroll.target, 0, max);
      var diff = pageScroll.target - page.scrollTop;
      if (Math.abs(diff) < 0.6) {
        page.scrollTop = pageScroll.target;
        return;
      }
      page.scrollTop += diff * 0.42;
      pageScroll.raf = window.requestAnimationFrame(pageScrollTick);
    }

    function scrollPageBy(page, delta) {
      if (pageScroll.page !== page) {
        pageScroll.page = page;
        pageScroll.target = page.scrollTop;
      }
      pageScroll.target = clamp(pageScroll.target + delta, 0, pageScrollMax(page));
      if (!pageScroll.raf) pageScroll.raf = window.requestAnimationFrame(pageScrollTick);
    }

    function canScrollPage(page, delta) {
      if (!page) return false;
      var target = pageScroll.page === page ? pageScroll.target : page.scrollTop;
      if (delta > 0) return target < pageScrollMax(page) - 1;
      return target > 0.5;
    }

    function normalisedWheel(event) {
      var delta = event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      else if (event.deltaMode === 2) delta *= window.innerHeight;
      return delta;
    }

    function onWheel(event) {
      if (viewFromDOM() !== 'book' || isCompact()) return;
      var delta = normalisedWheel(event);
      if (!delta) return;

      if (state.phase === 'arrival') {
        if (delta > 0) {
          event.preventDefault();
          openSequence();
        }
        return;
      }
      if (state.phase !== 'reading' || drag) return;

      var now = window.performance.now();
      var page = scrollablePage(event.target);
      if (canScrollPage(page, delta)) {
        event.preventDefault();
        scrollPageBy(page, delta);
        state.wheelAccum = 0;
        state.lastWheelAt = now;
        state.wheelLockedUntil = now + 360;
        state.wheelNeedsQuiet = true;
        return;
      }

      event.preventDefault();

      if (now < state.wheelLockedUntil) {
        state.wheelAccum = 0;
        state.lastWheelAt = now;
        return;
      }
      if (state.wheelNeedsQuiet) {
        if (now - state.lastWheelAt < 300) {
          state.wheelAccum = 0;
          state.lastWheelAt = now;
          return;
        }
        state.wheelNeedsQuiet = false;
      }

      state.lastWheelAt = now;
      if ((state.wheelAccum > 0 && delta < 0) || (state.wheelAccum < 0 && delta > 0)) state.wheelAccum = 0;
      state.wheelAccum += delta;

      if (Math.abs(state.wheelAccum) < 40) return;
      var direction = state.wheelAccum > 0 ? 1 : -1;
      state.wheelAccum = 0;
      state.wheelLockedUntil = now + 420;
      state.wheelNeedsQuiet = true;
      if (direction > 0) nextSpread();
      else prevSpread();
    }

    function resetParallax() {
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      if (parallaxRaf) window.cancelAnimationFrame(parallaxRaf);
      parallaxRaf = 0;
      if (!parallaxCurrent.x && !parallaxCurrent.y) return;
      parallaxCurrent.x = 0;
      parallaxCurrent.y = 0;
      paintCamera();
    }

    function parallaxTick() {
      parallaxRaf = 0;
      parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * 0.12;
      parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * 0.12;
      paintCamera();
      var busy = Math.abs(parallaxTarget.x - parallaxCurrent.x) > 0.08 || Math.abs(parallaxTarget.y - parallaxCurrent.y) > 0.08;
      if (busy) parallaxRaf = window.requestAnimationFrame(parallaxTick);
    }

    function onParallaxMove(event) {
      if (event.pointerType !== 'mouse' || drag || state.phase !== 'reading' || isReduced()) return;
      if (finePointer && !finePointer.matches) return;
      var rect = scene.getBoundingClientRect();
      var x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      var y = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
      parallaxTarget.x = clamp(x, -5, 5);
      parallaxTarget.y = clamp(y, -4, 4);
      if (!parallaxRaf) parallaxRaf = window.requestAnimationFrame(parallaxTick);
    }

    function onSceneLeave() {
      parallaxTarget.x = 0;
      parallaxTarget.y = 0;
      if (!parallaxRaf) parallaxRaf = window.requestAnimationFrame(parallaxTick);
    }

    function preventNativeSelection(event) {
      if (event.target && event.target.closest && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
    }

    function dragEligibleTarget(event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return false;
      var target = event.target;
      return !(target && target.closest && target.closest('a, button, input, textarea, select, [contenteditable="true"]'));
    }

    function onPointerDown(event) {
      if (state.phase !== 'reading' || state.busy || isReduced() || isCompact()) return;
      if (drag) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      stopPageScroll();
      drag = {
        id: event.pointerId,
        x0: event.clientX,
        y0: event.clientY,
        t0: window.performance.now(),
        mode: 'pending',
        leaf: null,
        forward: false,
        p: 0,
        captured: false,
        samples: [],
        interactive: !dragEligibleTarget(event),
        scrollPage: scrollablePage(event.target),
        scrollStart: 0,
        pointerType: event.pointerType || 'mouse'
      };
    }

    function onPointerMove(event) {
      if (!drag || event.pointerId !== drag.id) {
        if (!drag) onParallaxMove(event);
        return;
      }

      var now = window.performance.now();
      var dx = event.clientX - drag.x0;
      var dy = event.clientY - drag.y0;

      if (drag.mode === 'pending') {
        if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
        if (Math.abs(dx) <= Math.abs(dy) * 1.15) {
          if (drag.scrollPage && drag.pointerType !== 'mouse') {
            drag.mode = 'scroll';
            drag.scrollStart = drag.scrollPage.scrollTop;
            drag.samples = [{ x: event.clientX, y: event.clientY, t: now }];
          } else {
            drag.mode = 'vertical';
            return;
          }
        } else {
          if (drag.interactive && drag.pointerType === 'mouse') {
            drag.mode = 'blocked';
            return;
          }
          var forward = dx < 0;
          if (forward ? state.spread >= LAST_SPREAD : state.spread <= 1) {
            drag.mode = 'blocked';
            return;
          }
          drag.forward = forward;
          drag.leaf = forward ? leaves[state.spread] : leaves[state.spread - 1];
          if (!drag.leaf) {
            drag.mode = 'blocked';
            return;
          }
          drag.mode = 'horizontal';
          stopPageScroll();
          drag.samples.push({ x: event.clientX, y: event.clientY, t: now });
          view.classList.add('is-dragging');
          drag.leaf.classList.add('is-dragging');
          drag.leaf.style.setProperty('--leaf-z', '900');
          setLeafShade(drag.leaf, 0);
          suppressClickUntil = now + 500;
          try {
            scene.setPointerCapture(event.pointerId);
            drag.captured = true;
          } catch (error) {
            // Dragging still works when pointer capture is unavailable.
          }
        }
      }

      if (drag.mode === 'scroll') {
        if (event.cancelable) event.preventDefault();
        drag.scrollPage.scrollTop = drag.scrollStart - dy;
        drag.samples.push({ x: event.clientX, y: event.clientY, t: now });
        while (drag.samples.length > 6) drag.samples.shift();
        suppressClickUntil = now + 500;
        return;
      }

      if (drag.mode !== 'horizontal') return;
      if (event.cancelable) event.preventDefault();
      drag.samples.push({ x: event.clientX, y: event.clientY, t: now });
      while (drag.samples.length > 6) drag.samples.shift();

      var width = leaves[0].offsetWidth || 400;
      drag.p = clamp(Math.abs(dx) / width, 0, 1);
      var rotation = drag.forward ? -180 * drag.p : -180 + 180 * drag.p;
      setLeafRotation(drag.leaf, rotation);
      setLeafShade(drag.leaf, +(Math.sin(Math.PI * drag.p) * 0.4).toFixed(3));
      suppressClickUntil = now + 500;
    }

    function recentVelocity(samples) {
      if (samples.length < 2) return 0;
      var last = samples[samples.length - 1];
      for (var index = samples.length - 2; index >= 0; index -= 1) {
        if (last.t - samples[index].t <= 130) {
          return Math.abs(last.x - samples[index].x) / Math.max(1, last.t - samples[index].t);
        }
      }
      return 0;
    }

    function recentVerticalVelocity(samples) {
      if (!samples || samples.length < 2) return 0;
      var last = samples[samples.length - 1];
      for (var index = samples.length - 2; index >= 0; index -= 1) {
        if (last.t - samples[index].t <= 120) {
          return (last.y - samples[index].y) / Math.max(1, last.t - samples[index].t);
        }
      }
      return 0;
    }

    function onPointerUp(event) {
      if (!drag || event.pointerId !== drag.id) return;
      var current = drag;
      drag = null;
      view.classList.remove('is-dragging');
      if (current.leaf) current.leaf.classList.remove('is-dragging');
      if (current.captured) {
        try { scene.releasePointerCapture(event.pointerId); } catch (error) { /* already released */ }
      }

      if (current.mode === 'scroll') {
        suppressClickUntil = window.performance.now() + 400;
        var page = current.scrollPage;
        var scrollVelocity = recentVerticalVelocity(current.samples);
        if (page && Math.abs(scrollVelocity) > 0.08) {
          pageScroll.page = page;
          pageScroll.target = clamp(page.scrollTop - scrollVelocity * 150, 0, pageScrollMax(page));
          if (!pageScroll.raf) pageScroll.raf = window.requestAnimationFrame(pageScrollTick);
        }
        return;
      }

      if (current.mode !== 'horizontal' || !current.leaf) return;

      var velocity = recentVelocity(current.samples);
      var complete = current.p >= 0.12 || velocity >= 0.35;
      suppressClickUntil = window.performance.now() + 400;

      if (!complete) {
        var leaf = current.leaf;
        setLeafShade(leaf, 0);
        leaf.style.setProperty('--leaf-dur', '300ms');
        leaf.style.setProperty('--leaf-z', '900');
        void leaf.offsetWidth;
        setLeafRotation(leaf, current.forward ? 0 : -180);
        later(function () {
          endTurn(leaf);
          stack();
        }, 320);
        return;
      }

      state.busy = true;
      state.spread += current.forward ? 1 : -1;
      state.lastSpread = state.spread;
      updateUI();
      updateFaces();
      syncHash();
      announce();
      beginTurn(current.leaf, 420, 900);
      beginCast(420);
      setLeafShade(current.leaf, 0);
      setLeafRotation(current.leaf, current.forward ? -180 : 0);

      later(function () {
        endTurn(current.leaf);
        finaliseTurn();
      }, 440);
    }

    function onPointerCancel(event) {
      if (!drag || event.pointerId !== drag.id) return;
      onPointerUp(event);
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (viewFromDOM() !== 'book' || isCompact()) return;
      var target = event.target;
      if (target && target.closest && target.closest('input, textarea, select, [contenteditable="true"]')) return;

      var key = event.key;
      var handled = false;

      if (key === 'ArrowRight' || key === 'PageDown') {
        if (state.phase === 'arrival' || state.phase === 'approach') {
          openSequence();
          handled = true;
        } else if (state.phase === 'reading') {
          handled = nextSpread();
        }
      } else if (key === ' ' || key === 'Spacebar') {
        if (target && target.closest && target.closest('button, a[href], [role="button"]')) return;
        if (state.phase === 'arrival' || state.phase === 'approach') {
          openSequence();
          handled = true;
        } else if (state.phase === 'reading') {
          handled = nextSpread();
        }
      } else if (key === 'ArrowLeft' || key === 'PageUp') {
        if (state.phase === 'reading') handled = prevSpread();
      } else if (key === 'Home') {
        if (state.phase === 'reading') {
          goTo(0);
          handled = true;
        }
      } else if (key === 'End') {
        if (state.phase === 'reading') {
          goTo(LAST_SPREAD);
          handled = true;
        }
      }

      if (handled) event.preventDefault();
    }

    function onHashChange() {
      if (viewFromDOM() !== 'book' || isCompact()) return;
      var target = spreadFromHash(window.location.hash);
      if (target === null) {
        if (!window.location.hash && state.phase === 'reading') goTo(0);
        return;
      }
      if (target === state.spread) return;
      goTo(target);
    }

    function onDelegatedClick(event) {
      if (window.performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      var target = event.target;
      if (!target || !target.closest) return;

      var open = target.closest('[data-book-open]');
      if (open) {
        openSequence();
        return;
      }

      var next = target.closest('[data-book-next]');
      if (next) {
        if (state.phase === 'reading') nextSpread();
        else if (state.phase === 'arrival' || state.phase === 'approach') openSequence();
        return;
      }

      var previous = target.closest('[data-book-prev]');
      if (previous) {
        prevSpread();
        return;
      }

      var dot = target.closest('[data-book-dot]');
      if (dot) {
        goTo(Number(dot.getAttribute('data-book-dot')));
        return;
      }

      var top = target.closest('[data-book-top]');
      if (top) {
        closeToCover();
        return;
      }

      if (state.phase === 'arrival' || state.phase === 'approach') {
        var bookTarget = target.closest('[data-book-book]');
        if (bookTarget) {
          if (target.closest('a[href], button')) return;
          openSequence();
        }
      }
    }

    function onDocumentClick(event) {
      if (viewFromDOM() !== 'book') return;
      var target = event.target;
      var link = target && target.closest ? target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href === '#' || href === '#main') return;
      var targetSpread = spreadFromHash(href);
      if (targetSpread === null) return;
      event.preventDefault();
      if (typeof window.closeMobile === 'function') window.closeMobile();
      goTo(targetSpread);
    }

    function setView(next, fromStorage) {
      var target = next === 'classic' ? 'classic' : 'book';
      if (!fromStorage) storeView(target);
      var current = viewFromDOM();
      if (current === target) {
        syncViewControls(target);
        if (target === 'book') fit();
        return;
      }

      if (target === 'classic') {
        if (state.phase === 'opening' || state.phase === 'closing' || state.busy) {
          jumpInstant(state.spread);
        }
        state.lastSpread = state.spread;
        root.setAttribute('data-view', 'classic');
        syncViewControls('classic');
        resetParallax();
        var section = SPREAD_SECTION[state.lastSpread] || '';
        replacePath(section ? '#' + section : '');
        window.requestAnimationFrame(function () { scrollClassicTo(section); });
        if (typeof window.closeMobile === 'function') window.closeMobile();
        return;
      }

      root.setAttribute('data-view', 'book');
      syncViewControls('book');
      if (typeof window.closeMobile === 'function') window.closeMobile();
      window.scrollTo(0, 0);
      window.requestAnimationFrame(function () {
        fit();
        var hashSpread = spreadFromHash(window.location.hash);
        var targetSpread = hashSpread !== null ? hashSpread : state.lastSpread;
        jumpInstant(targetSpread);
      });
    }

    function refit() {
      fit();
      if (state.phase === 'arrival') {
        setCamera(arrivalCamera());
      } else if (state.phase === 'reading') {
        setCamera(END_CAMERA);
      }
      if (isCompact()) resetParallax();
    }

    function onMotionPreferenceChange() {
      if (!isReduced()) return;
      if (state.phase === 'opening') {
        jumpInstant(1);
      } else if (state.phase === 'closing') {
        jumpInstant(state.spread);
      }
      if (drag) {
        view.classList.remove('is-dragging');
        if (drag.leaf) drag.leaf.classList.remove('is-dragging');
        drag = null;
      }
      resetParallax();
    }

    initViewSwitch(setView);

    var initialHash = spreadFromHash(window.location.hash);
    if (initialHash === null && viewFromDOM() === 'classic') state.lastSpread = 0;
    state.lastSpread = initialHash !== null ? initialHash : state.lastSpread;

    prepareShades();
    setPhase('arrival');
    view.style.setProperty('--shift', '0.5');
    book.classList.remove('is-open');
    setCamera(arrivalCamera());
    stack();
    updateUI();
    updateFaces();

    window.addEventListener('wheel', onWheel, { passive: false });
    scene.addEventListener('pointerdown', onPointerDown);
    scene.addEventListener('pointermove', onPointerMove);
    scene.addEventListener('pointerup', onPointerUp);
    scene.addEventListener('pointercancel', onPointerCancel);
    scene.addEventListener('pointerleave', onSceneLeave);
    scene.addEventListener('selectstart', preventNativeSelection, true);
    scene.addEventListener('dragstart', preventNativeSelection, true);
    document.addEventListener('selectstart', function (event) {
      if (viewFromDOM() !== 'book') return;
      preventNativeSelection(event);
    }, true);
    view.addEventListener('click', onDelegatedClick, true);
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('resize', refit);

    if ('ResizeObserver' in window) {
      var fitFrame = 0;
      var observer = new ResizeObserver(function () {
        if (fitFrame) return;
        fitFrame = window.requestAnimationFrame(function () {
          fitFrame = 0;
          fit();
        });
      });
      observer.observe(scene);
    }
    if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
    if (reduceMotion && reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionPreferenceChange);

    window.requestAnimationFrame(function () {
      fit();
      if (viewFromDOM() !== 'book') return;
      if (initialHash !== null && initialHash > 0) jumpInstant(initialHash);
      else setCamera(arrivalCamera());
    });
  }

  function start() {
    var view = document.querySelector('[data-book]');
    if (view) {
      initBook(view);
      return;
    }
    initViewSwitch(function (next, fromStorage) {
      if (!fromStorage) storeView(next);
      root.setAttribute('data-view', next);
      syncViewControls(next);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
