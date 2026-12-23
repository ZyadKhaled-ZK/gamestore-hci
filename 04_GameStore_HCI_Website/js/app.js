/* ============================================================================
   GameStore — HCI web presentation · behaviour
   Plain vanilla JS, no dependencies. Everything runs from file:// too.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Shared data — mirrors the written package (02 / 03) and _build/data.py
     --------------------------------------------------------------------- */
  var TASKS = [
    { id: 'T1', name: 'Featured deal check',           short: 'deal',     z: 7.5,  y: 8.2,  seqZ: 7, seqY: 6, outcome: 'S / S' },
    { id: 'T2', name: 'Popular-now lookup',            short: 'lookup',   z: 11.0, y: 9.4,  seqZ: 7, seqY: 6, outcome: 'S / S' },
    { id: 'T3', name: 'Highest-priced wishlist item',  short: 'wishlist', z: 10.5, y: 12.0, seqZ: 7, seqY: 7, outcome: 'S / S' },
    { id: 'T4', name: 'Installed games & continue',    short: 'library',  z: 9.8,  y: 11.6, seqZ: 7, seqY: 6, outcome: 'S / S' },
    { id: 'T5', name: 'Review order before paying',    short: 'checkout', z: 16.5, y: 21.4, seqZ: 6, seqY: 5, outcome: 'S / S' },
    { id: 'T6', name: 'Pay with saved card',           short: 'pay',      z: 6.4,  y: 7.8,  seqZ: 7, seqY: 6, outcome: 'S / S' },
    { id: 'T7', name: 'Check the payment confirmation', short: 'confirm', z: 5.4,  y: 6.8,  seqZ: 6, seqY: 6, outcome: 'S / S' }
  ];
  TASKS.forEach(function (t) {
    t.mean = Math.round(((t.z + t.y) / 2) * 10) / 10;
    t.seq = (t.seqZ + t.seqY) / 2;
  });

  /* ---------------------------------------------------------------------
     1 · Stagger helpers + reveal on scroll
     --------------------------------------------------------------------- */
  $$('[data-stagger]').forEach(function (group) {
    var items = $$('[data-reveal]', group);
    items.forEach(function (el, i) {
      el.style.setProperty('--d', Math.min(i * 60, 480) + 'ms');
    });
  });

  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        if (el.classList.contains('chart-card')) {
          var host = $('.chart-host', el);
          if (host) host.classList.add('in');
        }
        revealIO.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('in');
      var host = $('.chart-host', el);
      if (host) host.classList.add('in');
    });
  }

  /* ---------------------------------------------------------------------
     2 · Count-up numbers
     --------------------------------------------------------------------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target.toFixed(dec); return; }
    var dur = 1150, t0 = null;
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = (target * ease(p)).toFixed(dec);
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = target.toFixed(dec);
    }
    window.requestAnimationFrame(step);
  }
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        animateCount(en.target);
        countIO.unobserve(en.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countIO.observe(el); });
  } else {
    counters.forEach(function (el) {
      var t = parseFloat(el.getAttribute('data-count'));
      var d = parseInt(el.getAttribute('data-dec') || '0', 10);
      if (!isNaN(t)) el.textContent = t.toFixed(d);
    });
  }

  /* ---------------------------------------------------------------------
     3 · Top bar, progress line, active chapter, rail + counter
     --------------------------------------------------------------------- */
  var sections = $$('[data-section]');
  var railLinks = $$('[data-rail]');
  var curNo = document.getElementById('curNo');
  var pageNowEl = document.getElementById('pageNow');
  var pagePrev = document.getElementById('pagePrev');
  var pageNext = document.getElementById('pageNext');
  var fsToggle = document.getElementById('fsToggle');
  var fsLabel = document.getElementById('fsLabel');
  var topbar = document.getElementById('topbar');
  var progressBar = document.getElementById('progressBar');
  var activeIdx = 0;
  var ticking = false;

  function setActive(i) {
    if (i === activeIdx && railLinks[i] && railLinks[i].classList.contains('is-active')) return;
    activeIdx = i;
    var no = sections[i].getAttribute('data-no') || String(i + 1).padStart(2, '0');
    if (curNo) curNo.textContent = no;
    if (pageNowEl) pageNowEl.textContent = no;
    railLinks.forEach(function (a, k) {
      var on = k === i;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }

  function updateScrollUI() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (topbar) topbar.classList.toggle('is-scrolled', y > 24);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (sections.length && max > 0) {
      if (y >= max - 4) setActive(sections.length - 1);
      else if (y <= 4) setActive(0);
    }
    if (!isPresent) {
      if (pagePrev) pagePrev.disabled = y <= 2;
      if (pageNext) pageNext.disabled = y >= max - 2;
    }
    // fallback active detection when no IntersectionObserver
    if (!('IntersectionObserver' in window)) {
      var mid = y + window.innerHeight * 0.45;
      var idx = 0;
      sections.forEach(function (s, k) { if (s.offsetTop <= mid) idx = k; });
      setActive(idx);
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateScrollUI); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  updateScrollUI();

  if ('IntersectionObserver' in window) {
    var activeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var idx = sections.indexOf(en.target);
          if (idx >= 0) setActive(idx);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { activeIO.observe(s); });
  }
  setActive(0);

  /* ---------------------------------------------------------------------
     4 · Chapter navigation (keys) + index overlay
     --------------------------------------------------------------------- */
  var isPresent = false;
  var savedScroll = 0;

  function goTo(i) {
    i = Math.max(0, Math.min(sections.length - 1, i));
    if (isPresent) { showSlide(i); return; }
    sections[i].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* fit one chapter into the screen without cutting it */
  function fitSlide(sec) {
    var wrap = sec.querySelector('.wrap');
    if (!wrap) return;
    wrap.style.transform = '';
    sec.classList.remove('is-overflow');
    var cs = window.getComputedStyle(sec);
    var availH = window.innerHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    var h = wrap.offsetHeight;
    if (!h || availH <= 0) return;
    var s = Math.min(1, availH / h);
    if (s < 0.6) { s = 0.6; sec.classList.add('is-overflow'); }
    var ty = Math.max(0, (availH - h * s) / 2);
    wrap.style.transform = 'translateY(' + ty.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    sec.setAttribute('data-fit', s.toFixed(2));
  }

  function showSlide(i) {
    i = Math.max(0, Math.min(sections.length - 1, i));
    sections.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('is-slide', on);
      if (!on) {
        s.classList.remove('is-overflow');
        var w = s.querySelector('.wrap');
        if (w) w.style.transform = '';
      }
    });
    setActive(i);
    if (pagePrev) pagePrev.disabled = i <= 0;
    if (pageNext) pageNext.disabled = i >= sections.length - 1;
    var sec = sections[i];
    $$('[data-reveal]', sec).forEach(function (el) { el.classList.add('in'); });
    $$('.chart-host', sec).forEach(function (el) { el.classList.add('in'); });
    fitSlide(sec);
  }

  function fsActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function requestFs() {
    var root = document.documentElement;
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req) return;
    var p = req.call(root);
    if (p && p.catch) p.catch(function () {});
  }
  function exitFs() {
    var exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (!exit) return;
    var q = exit.call(document);
    if (q && q.catch) q.catch(function () {});
  }

  function syncPresentBtn() {
    if (fsToggle) {
      fsToggle.setAttribute('aria-pressed', isPresent ? 'true' : 'false');
      fsToggle.setAttribute('aria-label', isPresent ? 'Exit presentation' : 'Present');
    }
    if (fsLabel) fsLabel.textContent = isPresent ? 'Exit' : 'Present';
  }

  function enterPresent() {
    if (isPresent) return;
    isPresent = true;
    savedScroll = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add('is-present');
    document.body.classList.add('is-present');
    syncPresentBtn();
    showSlide(activeIdx);
    requestFs();
  }

  function exitPresent(alsoExitFs) {
    if (!isPresent) return;
    if (viewerOpen()) closeViewer();
    isPresent = false;
    document.documentElement.classList.remove('is-present');
    document.body.classList.remove('is-present');
    sections.forEach(function (s) {
      s.classList.remove('is-slide', 'is-overflow');
      var w = s.querySelector('.wrap');
      if (w) w.style.transform = '';
      s.removeAttribute('data-fit');
    });
    syncPresentBtn();
    if (alsoExitFs && fsActive()) exitFs();
    window.scrollTo(0, savedScroll);
    onScroll();
  }

  function togglePresent() { isPresent ? exitPresent(true) : enterPresent(); }

  var startPresent = document.getElementById('startPresent');
  if (startPresent) startPresent.addEventListener('click', enterPresent);

  if (fsToggle) fsToggle.addEventListener('click', togglePresent);
  document.addEventListener('fullscreenchange', function () {
    if (!fsActive() && isPresent) exitPresent(false);
  });
  document.addEventListener('webkitfullscreenchange', function () {
    if (!fsActive() && isPresent) exitPresent(false);
  });
  window.addEventListener('resize', function () {
    if (isPresent) fitSlide(sections[activeIdx]);
  });

  /* page flipper: screen by screen outside present mode, chapter by chapter inside */
  function pageStep(dir) {
    if (isPresent) { goTo(activeIdx + dir); return; }
    var h = window.innerHeight || 800;
    var max = document.documentElement.scrollHeight - h;
    var y = window.scrollY || window.pageYOffset || 0;
    var step = h * 0.92;
    var target = dir > 0 ? Math.min(max, y + step) : Math.max(0, y - step);
    window.scrollTo({ top: target, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  if (pagePrev) pagePrev.addEventListener('click', function () { pageStep(-1); });
  if (pageNext) pageNext.addEventListener('click', function () { pageStep(1); });

  var overlay = document.getElementById('indexOverlay');
  var indexToggle = document.getElementById('indexToggle');
  var indexClose = document.getElementById('indexClose');
  var lastFocus = null;

  function isIndexOpen() { return overlay && overlay.classList.contains('is-open'); }

  function openIndex() {
    if (!overlay) return;
    lastFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.removeAttribute('inert');
    overlay.setAttribute('aria-hidden', 'false');
    if (indexToggle) indexToggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('index-open');
    window.setTimeout(function () {
      var first = overlay.querySelector('.index-close') || overlay.querySelector('a, button');
      if (first) first.focus();
    }, 60);
  }
  function closeIndex() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('inert', '');
    overlay.setAttribute('aria-hidden', 'true');
    if (indexToggle) indexToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('index-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  if (indexToggle) indexToggle.addEventListener('click', function () { isIndexOpen() ? closeIndex() : openIndex(); });
  if (indexClose) indexClose.addEventListener('click', closeIndex);
  $$('[data-open-index]').forEach(function (b) { b.addEventListener('click', openIndex); });
  if (overlay) {
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeIndex(); });
    overlay.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', overlay).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  $$('[data-index-link]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var id = a.getAttribute('href');
      var target = id ? $(id) : null;
      closeIndex();
      if (target) {
        var idx = sections.indexOf(target);
        if (idx >= 0) goTo(idx);
        else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* in present mode every in-page link becomes a slide change */
  document.addEventListener('click', function (e) {
    if (!isPresent || !e.target.closest) return;
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    var target = document.getElementById(id.slice(1));
    var idx = target ? sections.indexOf(target) : -1;
    if (idx < 0) return;
    e.preventDefault();
    if (isIndexOpen()) closeIndex();
    goTo(idx);
  });

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    var isForm = t && t.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    var inOverlay = overlay && overlay.contains(t);

    if (viewerOpen()) {
      if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); viewerRender(viewerIdx + 1); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); viewerRender(viewerIdx - 1); return; }
      if (e.key === 'Tab') {
        var vf = $$('button:not([disabled])', viewer);
        if (vf.length) {
          var vFirst = vf[0], vLast = vf[vf.length - 1];
          if (e.shiftKey && document.activeElement === vFirst) { e.preventDefault(); vLast.focus(); }
          else if (!e.shiftKey && document.activeElement === vLast) { e.preventDefault(); vFirst.focus(); }
        }
      }
      return;
    }

    if (isIndexOpen()) {
      if (e.key === 'Escape') { e.preventDefault(); closeIndex(); }
      return;
    }
    if (e.key === 'Escape' && isPresent) { e.preventDefault(); exitPresent(true); return; }
    if (isForm || (t && t.isContentEditable)) return;

    switch (e.key) {
      case 'ArrowDown': case 'ArrowRight': case 'PageDown':
        e.preventDefault(); goTo(activeIdx + 1); break;
      case 'ArrowUp': case 'ArrowLeft': case 'PageUp':
        e.preventDefault(); goTo(activeIdx - 1); break;
      case ' ':
        if (t && t.closest && t.closest('a, button, summary, input, textarea, select, [tabindex]')) return;
        e.preventDefault(); goTo(activeIdx + (e.shiftKey ? -1 : 1)); break;
      case 'Home':
        e.preventDefault(); goTo(0); break;
      case 'End':
        e.preventDefault(); goTo(sections.length - 1); break;
      case 'g': case 'G':
        if (!inOverlay) { e.preventDefault(); openIndex(); }
        break;
      case 'f': case 'F':
        e.preventDefault(); togglePresent();
        break;
      default:
        break;
    }
  });

  /* ---------------------------------------------------------------------
     5 · Five-frame explorer (accessible tabs)
     --------------------------------------------------------------------- */
  var frameTabs = $$('.frame-card');
  var framePanels = $$('.frame-panel');
  var frameBig = document.getElementById('frameBig');
  var frameBigCap = document.getElementById('frameBigCap');
  function selectFrame(name, moveFocus) {
    frameTabs.forEach(function (tab) {
      var on = tab.getAttribute('data-frame') === name;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      if (on) {
        if (moveFocus) tab.focus();
        var im = tab.querySelector('img');
        var no = $('.frame-no', tab), nm = $('.frame-name', tab);
        if (frameBig && im) {
          var src = im.getAttribute('src');
          if (frameBig.getAttribute('src') !== src) {
            frameBig.classList.add('swap');
            window.setTimeout(function () {
              frameBig.setAttribute('src', src);
              frameBig.classList.remove('swap');
            }, 140);
          }
        }
        if (frameBigCap) {
          frameBigCap.innerHTML = (no ? no.textContent : '') + ' / 05 · <b>' + (nm ? nm.textContent : '') + '</b>';
        }
        var bigBtn = document.getElementById('frameBigBtn');
        if (bigBtn) bigBtn.setAttribute('aria-label', 'Enlarge the ' + (nm ? nm.textContent : name) + ' screen');
        if (moveFocus && tab.scrollIntoView) {
          tab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      }
    });
    framePanels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === name;
      if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
  }
  frameTabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectFrame(tab.getAttribute('data-frame'), false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % frameTabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + frameTabs.length) % frameTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = frameTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        e.stopPropagation();
        selectFrame(frameTabs[next].getAttribute('data-frame'), true);
      }
    });
  });

  /* ---------------------------------------------------------------------
     5b · Screen viewer (lightbox)
     --------------------------------------------------------------------- */
  var viewer = document.getElementById('frameViewer');
  var viewerImg = document.getElementById('viewerImg');
  var viewerNo = document.getElementById('viewerNo');
  var viewerName = document.getElementById('viewerName');
  var viewerStage = document.getElementById('viewerStage');
  var viewerPrev = document.getElementById('viewerPrev');
  var viewerNext = document.getElementById('viewerNext');
  var viewerClose = document.getElementById('viewerClose');
  var frameBigBtn = document.getElementById('frameBigBtn');
  var viewerIdx = 0;
  var viewerLastFocus = null;

  function viewerOpen() { return !!(viewer && viewer.classList.contains('is-open')); }

  function viewerRender(i) {
    if (!frameTabs.length) return;
    viewerIdx = (i + frameTabs.length) % frameTabs.length;
    var tab = frameTabs[viewerIdx];
    var im = tab.querySelector('img');
    var nm = tab.querySelector('.frame-name');
    var no = tab.querySelector('.frame-no');
    if (im && viewerImg) {
      viewerImg.setAttribute('src', im.getAttribute('src'));
      viewerImg.setAttribute('alt', im.getAttribute('alt') || '');
    }
    if (viewerName) viewerName.textContent = nm ? nm.textContent : '';
    if (viewerNo) viewerNo.textContent = (no ? no.textContent : '') + ' / ' + String(frameTabs.length).padStart(2, '0');
    if (viewerImg) viewerImg.classList.remove('is-zoom');
    if (viewerStage) viewerStage.classList.remove('is-zoom');
    selectFrame(tab.getAttribute('data-frame'), false);
  }

  function openViewer(i) {
    if (!viewer) return;
    viewerLastFocus = document.activeElement;
    viewer.classList.add('is-open');
    viewer.removeAttribute('inert');
    viewer.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('viewer-open');
    viewerRender(i);
    window.setTimeout(function () { if (viewerClose) viewerClose.focus(); }, 70);
  }

  function closeViewer() {
    if (!viewer) return;
    viewer.classList.remove('is-open');
    viewer.setAttribute('inert', '');
    viewer.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('viewer-open');
    if (viewerLastFocus && typeof viewerLastFocus.focus === 'function') {
      viewerLastFocus.focus({ preventScroll: true });
    }
  }

  if (frameBigBtn) {
    frameBigBtn.addEventListener('click', function () {
      var idx = 0;
      frameTabs.forEach(function (t, k) { if (t.classList.contains('is-active')) idx = k; });
      openViewer(idx);
    });
  }
  if (viewerPrev) viewerPrev.addEventListener('click', function () { viewerRender(viewerIdx - 1); });
  if (viewerNext) viewerNext.addEventListener('click', function () { viewerRender(viewerIdx + 1); });
  if (viewerClose) viewerClose.addEventListener('click', closeViewer);
  if (viewer) {
    viewer.addEventListener('click', function (e) { if (e.target === viewer) closeViewer(); });
  }
  if (viewerImg) {
    viewerImg.addEventListener('click', function () {
      var on = viewerImg.classList.toggle('is-zoom');
      if (viewerStage) viewerStage.classList.toggle('is-zoom', on);
      if (viewerStage && on) viewerStage.scrollTop = 0;
    });
  }

  /* ---------------------------------------------------------------------
     6 · Timing chart (SVG, built in JS from TASKS)
     --------------------------------------------------------------------- */
  var chartCard = $('.chart-card');
  var chartTip = document.getElementById('chartTip');

  function buildTimingChart() {
    var host = document.getElementById('timingChart');
    if (!host) return;
    var NS = 'http://www.w3.org/2000/svg';
    function el(n, a) {
      var e = document.createElementNS(NS, n);
      if (a) Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); });
      return e;
    }

    var W = 1160, H = 470;
    var M = { l: 54, r: 66, t: 62, b: 74 };
    var iw = W - M.l - M.r, ih = H - M.t - M.b, base = H - M.b;
    var MAXT = 24;
    function yT(v) { return base - (v / MAXT) * ih; }
    function yS(v) { return base - ((v - 1) / 6) * ih; }
    var band = iw / TASKS.length;
    function cx(i) { return M.l + band * (i + 0.5); }

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true', focusable: 'false' });

    /* gradients */
    var defs = el('defs');
    [['gLime', '#C8F63F', '#C8F63F'], ['gHot', '#E3FF74', '#C8F63F'], ['gCoral', '#FF8A6C', '#FF7A59']].forEach(function (g) {
      var lg = el('linearGradient', { id: g[0], x1: '0', y1: '0', x2: '0', y2: '1' });
      var s1 = el('stop', { offset: '0', 'stop-color': g[1] });
      var s2 = el('stop', { offset: '1', 'stop-color': g[2], 'stop-opacity': '.32' });
      lg.appendChild(s1); lg.appendChild(s2); defs.appendChild(lg);
    });
    svg.appendChild(defs);

    /* horizontal grid + left time axis + right SEQ axis */
    for (var tv = 0; tv <= MAXT; tv += 4) {
      var gy = yT(tv);
      svg.appendChild(el('line', { x1: M.l, x2: W - M.r, y1: gy, y2: gy, class: 't-grid', 'stroke-opacity': tv === 0 ? '0.55' : '0.28' }));
      var tl = el('text', { x: M.l - 12, y: gy + 3.5, 'text-anchor': 'end', class: 't-ax' });
      tl.textContent = String(tv);
      svg.appendChild(tl);
    }
    for (var sv = 1; sv <= 7; sv++) {
      var sy = yS(sv);
      if (sv === 3 || sv === 5) {
        svg.appendChild(el('line', { x1: W - M.r, x2: W - M.r + 6, y1: sy, y2: sy, stroke: 'rgba(244,241,232,.3)', 'stroke-width': '1' }));
      }
      if (sv === 1 || sv === 3 || sv === 5 || sv === 7) {
        var rl = el('text', { x: W - M.r + 12, y: sy + 3.5, 'text-anchor': 'start', class: 't-ax' });
        rl.textContent = String(sv);
        svg.appendChild(rl);
      }
    }
    var axL = el('text', { x: M.l, y: M.t - 26, class: 't-axl' }); axL.textContent = 'Mean time (s)'; svg.appendChild(axL);
    var axR = el('text', { x: W - M.r, y: M.t - 26, 'text-anchor': 'end', class: 't-axl' }); axR.textContent = 'Mean SEQ (1–7)'; svg.appendChild(axR);

    /* SEQ target line 5.5 */
    var ty = yS(5.5);
    svg.appendChild(el('line', { x1: M.l, x2: W - M.r, y1: ty, y2: ty, class: 't-target' }));
    var ttl = el('text', { x: W - M.r - 4, y: ty - 8, 'text-anchor': 'end', class: 't-target-l' });
    ttl.textContent = 'SEQ target 5.5';
    svg.appendChild(ttl);

    /* bars */
    var BW = 46;
    TASKS.forEach(function (t, i) {
      var isHot = t.id === 'T5', isFast = t.id === 'T7';
      var x = cx(i) - BW / 2, yTop = yT(t.mean), h = base - yTop, r = 12;
      var d = 'M' + x + ',' + base +
              ' L' + x + ',' + (yTop + r) +
              ' Q' + x + ',' + yTop + ' ' + (x + r) + ',' + yTop +
              ' L' + (x + BW - r) + ',' + yTop +
              ' Q' + (x + BW) + ',' + yTop + ' ' + (x + BW) + ',' + (yTop + r) +
              ' L' + (x + BW) + ',' + base + ' Z';
      var bar = el('path', {
        d: d,
        fill: 'url(#' + (isHot ? 'gCoral' : isFast ? 'gHot' : 'gLime') + ')',
        class: 't-bar' + (isHot ? ' t-hot' : isFast ? ' t-fast' : '')
      });
      bar.style.setProperty('--d', (0.12 + i * 0.07).toFixed(2) + 's');
      svg.appendChild(bar);

      /* value above bar */
      var bv = el('text', { x: cx(i), y: yTop - 9, 'text-anchor': 'middle', class: 't-dotv' });
      bv.style.setProperty('--d', (0.55 + i * 0.06).toFixed(2) + 's');
      bv.textContent = t.mean.toFixed(1);
      svg.appendChild(bv);

      if (isHot || isFast) {
        var an = el('text', {
          x: cx(i), y: yTop - 27, 'text-anchor': 'middle',
          class: 't-anno', fill: isHot ? '#FF8A6C' : '#C8F63F'
        });
        an.style.setProperty('--d', (0.85 + i * 0.05).toFixed(2) + 's');
        an.textContent = isHot ? 'SLOWEST' : 'FASTEST';
        svg.appendChild(an);
      }

      /* x labels */
      var xc = el('text', { x: cx(i), y: base + 25, 'text-anchor': 'middle', class: 't-xc' });
      xc.textContent = t.id;
      svg.appendChild(xc);
      var xn = el('text', { x: cx(i), y: base + 41, 'text-anchor': 'middle', class: 't-xn' });
      xn.textContent = t.short;
      svg.appendChild(xn);
    });

    /* SEQ line + dots */
    var pts = TASKS.map(function (t, i) { return [cx(i), yS(t.seq)]; });
    var lineD = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var line = el('path', { d: lineD, class: 't-line' });
    svg.appendChild(line);
    try { line.style.setProperty('--len', line.getTotalLength().toFixed(0)); } catch (err) { /* file:// ok */ }

    TASKS.forEach(function (t, i) {
      var isHot = t.id === 'T5';
      var dot = el('circle', {
        cx: cx(i), cy: yS(t.seq), r: 5.6,
        fill: isHot ? '#FF7A59' : '#0B0E13',
        stroke: isHot ? '#FFE9E2' : '#F4F1E8', 'stroke-width': '2.6', class: 't-dot'
      });
      dot.style.setProperty('--d', (0.95 + i * 0.06).toFixed(2) + 's');
      svg.appendChild(dot);

      var lab = el('text', {
        x: cx(i) + (isHot ? 13 : 0),
        y: isHot ? yS(t.seq) + 4 : yS(t.seq) - 12,
        'text-anchor': isHot ? 'start' : 'middle',
        class: 't-dotv'
      });
      lab.style.setProperty('--d', (1.05 + i * 0.06).toFixed(2) + 's');
      lab.textContent = t.seq.toFixed(1);
      svg.appendChild(lab);
    });

    /* hover hit areas */
    TASKS.forEach(function (t, i) {
      svg.appendChild(el('rect', {
        x: M.l + band * i, y: M.t, width: band, height: ih,
        class: 'hit', 'data-i': String(i), 'aria-hidden': 'true'
      }));
    });

    host.appendChild(svg);
  }

  function tipHTML(t) {
    return '<span class="tt-k">' + t.id + ' · outcome ' + t.outcome + '</span>' +
      '<span class="tt-t">' + t.name + '</span>' +
      '<div class="tt-r"><span>Time Z / Y</span><b>' + t.z.toFixed(1) + ' / ' + t.y.toFixed(1) + ' s</b></div>' +
      '<div class="tt-r"><span>Mean time</span><b>' + t.mean.toFixed(1) + ' s</b></div>' +
      '<div class="tt-r"><span>SEQ Z / Y</span><b>' + t.seqZ + ' / ' + t.seqY + '</b></div>' +
      '<div class="tt-r"><span>Mean SEQ</span><b>' + t.seq.toFixed(1) + ' / 7</b></div>';
  }

  function bindChartHover() {
    var host = document.getElementById('timingChart');
    if (!host || !chartTip || !chartCard) return;
    var current = null;

    function place(clientX, clientY) {
      var cr = chartCard.getBoundingClientRect();
      var tw = chartTip.offsetWidth, th = chartTip.offsetHeight;
      var x = clientX - cr.left + 18;
      var y = clientY - cr.top + 18;
      x = Math.max(10, Math.min(x, cr.width - tw - 10));
      if (y + th > cr.height - 8) y = clientY - cr.top - th - 14;
      y = Math.max(8, y);
      chartTip.style.left = x + 'px';
      chartTip.style.top = y + 'px';
    }
    function show(i, e) {
      var t = TASKS[i];
      if (!t) return;
      current = i;
      chartTip.innerHTML = tipHTML(t);
      chartTip.classList.add('show');
      place(e.clientX, e.clientY);
    }
    function hide() {
      current = null;
      chartTip.classList.remove('show');
    }
    host.addEventListener('pointermove', function (e) {
      var hit = e.target.closest ? e.target.closest('.hit') : null;
      if (!hit) { if (current !== null) hide(); return; }
      var i = parseInt(hit.getAttribute('data-i'), 10);
      if (i !== current) show(i, e); else place(e.clientX, e.clientY);
    });
    host.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', function () { if (current !== null) hide(); }, { passive: true });
  }

  try {
    buildTimingChart();
    bindChartHover();
  } catch (err) {
    if (window.console && console.warn) console.warn('chart failed', err);
  }

  /* ---------------------------------------------------------------------
     7 · First frame: make sure the active tab matches the visible panel
     --------------------------------------------------------------------- */
  var initialActive = $('.frame-card.is-active');
  if (initialActive) selectFrame(initialActive.getAttribute('data-frame'), false);
})();
