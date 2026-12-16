/* ==========================================================================
   Local House Restaurant — interactions (part 1)
   Header, mobile menu, scroll effects, counters, menu tabs
   ========================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var siteTop = document.getElementById('siteTop');
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  var mobileCta = document.getElementById('mobileCta');
  var toTop = document.getElementById('toTop');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop .nav-link'));

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('menu-open', open);
    body.classList.toggle('no-scroll', open);
    onScroll();
    if (open) {
      var firstLink = mobileMenu.querySelector('a[href]');
      if (firstLink) {
        window.setTimeout(function () {
          firstLink.focus({ preventScroll: true });
        }, 140);
      }
    }
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a[href]')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (!body.classList.contains('menu-open')) return;
      if (event.key === 'Escape') {
        setMenu(false);
        navToggle.focus({ preventScroll: true });
        return;
      }
      if (event.key !== 'Tab') return;
      var focusables = [navToggle].concat(
        Array.prototype.slice.call(mobileMenu.querySelectorAll('a[href]'))
      );
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  window.addEventListener('resize', function () {
    if (window.innerWidth > 980 && body.classList.contains('menu-open')) setMenu(false);
  });

  /* ---------- Header state, floating controls, active nav link ---------- */
  var scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (siteTop) siteTop.classList.toggle('scrolled', y > 24);

      var overlayOpen = body.classList.contains('menu-open') || body.classList.contains('lightbox-open');
      if (mobileCta) {
        var showBar = y > Math.max(420, window.innerHeight * 0.65) && !overlayOpen;
        mobileCta.classList.toggle('is-visible', showBar);
        mobileCta.setAttribute('aria-hidden', String(!showBar));
      }
      if (toTop) toTop.classList.toggle('is-visible', y > 700 && !overlayOpen);

      if (y < 300) {
        spyLinks.forEach(function (link) { link.classList.remove('active'); });
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  document.addEventListener('lh:refreshChrome', onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Scroll spy ---------- */
  var spySections = spyLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);
  var reserveSection = document.getElementById('reserve');
  if (reserveSection && spySections.indexOf(reserveSection) === -1) spySections.push(reserveSection);

  if ('IntersectionObserver' in window && spySections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var clearActive = entry.target.id === 'reserve';
        spyLinks.forEach(function (link) {
          link.classList.toggle('active', !clearActive && link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    spySections.forEach(function (section) { spyObserver.observe(section); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Animated counters ---------- */
  var statsBox = document.querySelector('.story-stats');
  var counters = statsBox ? Array.prototype.slice.call(statsBox.querySelectorAll('[data-count]')) : [];

  function formatCount(el, value) {
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    el.textContent = value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var duration = 1600;
    var start = null;

    function frame(time) {
      if (start === null) start = time;
      var progress = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      formatCount(el, target * eased);
      if (progress < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  if (counters.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      counters.forEach(function (el) { formatCount(el, parseFloat(el.getAttribute('data-count'))); });
    } else {
      var statsObserver = new IntersectionObserver(function (entries, observer) {
        if (!entries[0].isIntersecting) return;
        counters.forEach(animateCount);
        observer.disconnect();
      }, { threshold: 0.35 });
      statsObserver.observe(statsBox);
    }
  }

  /* ---------- Menu category tabs ---------- */
  var menuTabs = Array.prototype.slice.call(document.querySelectorAll('[data-menu-tab]'));
  var menuPanels = Array.prototype.slice.call(document.querySelectorAll('[data-menu-panel]'));
  var menuTabList = document.querySelector('.menu-tabs');

  function activateTab(key) {
    menuTabs.forEach(function (tab) {
      var on = tab.getAttribute('data-menu-tab') === key;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });

    menuPanels.forEach(function (panel) {
      var on = panel.getAttribute('data-menu-panel') === key;
      if (on) {
        panel.hidden = false;
        panel.classList.remove('is-entering');
        void panel.offsetWidth;
        panel.classList.add('is-entering');
      } else {
        panel.hidden = true;
        panel.classList.remove('is-entering');
      }
    });

    if (menuTabList && menuTabList.scrollWidth > menuTabList.clientWidth + 4) {
      var activeTab = menuTabList.querySelector('[aria-selected="true"]');
      if (activeTab) {
        activeTab.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest'
        });
      }
    }
  }

  menuTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateTab(tab.getAttribute('data-menu-tab'));
    });

    tab.addEventListener('keydown', function (event) {
      var nextIndex = null;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % menuTabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + menuTabs.length) % menuTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = menuTabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      var nextTab = menuTabs[nextIndex];
      nextTab.focus();
      activateTab(nextTab.getAttribute('data-menu-tab'));
    });
  });
})();

/* ==========================================================================
   Local House Restaurant — interactions (part 2)
   Gallery filter, lightbox, reservation request, footer year
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Gallery filter + lightbox ---------- */
  var grid = document.getElementById('galleryGrid');
  var lightbox = document.getElementById('lightbox');

  if (grid && lightbox) {
    var items = Array.prototype.slice.call(grid.querySelectorAll('.gallery-item'));
    var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var lbImg = document.getElementById('lightboxImg');
    var lbTag = document.getElementById('lightboxTag');
    var lbTitle = document.getElementById('lightboxTitle');
    var lbCount = document.getElementById('lightboxCount');
    var lbClose = document.getElementById('lightboxClose');
    var lbPrev = document.getElementById('lightboxPrev');
    var lbNext = document.getElementById('lightboxNext');
    var visibleItems = items.slice();
    var currentIndex = 0;
    var lastFocused = null;
    var filterTimer = null;

    function applyFilter(key) {
      filterBtns.forEach(function (btn) {
        var on = btn.getAttribute('data-filter') === key;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      items.forEach(function (item) {
        var show = key === 'all' || item.getAttribute('data-category') === key;
        item.classList.toggle('is-hidden', !show);
        item.tabIndex = show ? 0 : -1;
      });
      visibleItems = items.filter(function (item) { return !item.classList.contains('is-hidden'); });

      grid.classList.remove('is-filtering');
      void grid.offsetWidth;
      grid.classList.add('is-filtering');
      window.clearTimeout(filterTimer);
      filterTimer = window.setTimeout(function () { grid.classList.remove('is-filtering'); }, 700);
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { applyFilter(btn.getAttribute('data-filter')); });
    });

    function renderLightbox() {
      var item = visibleItems[currentIndex];
      if (!item) return;
      var img = item.querySelector('img');
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lbTag.textContent = item.getAttribute('data-tag') || '';
      lbTitle.textContent = item.getAttribute('data-title') || '';
      lbCount.textContent = String(currentIndex + 1).padStart(2, '0') + ' / ' + String(visibleItems.length).padStart(2, '0');
    }

    function openLightbox(item) {
      lastFocused = document.activeElement;
      currentIndex = visibleItems.indexOf(item);
      if (currentIndex < 0) currentIndex = 0;
      renderLightbox();
      lightbox.hidden = false;
      document.body.classList.add('lightbox-open', 'no-scroll');
      document.dispatchEvent(new Event('lh:refreshChrome'));
      window.setTimeout(function () { lbClose.focus({ preventScroll: true }); }, 40);
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lbImg.removeAttribute('src');
      lbImg.alt = '';
      document.body.classList.remove('lightbox-open', 'no-scroll');
      document.dispatchEvent(new Event('lh:refreshChrome'));
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
    }

    function stepLightbox(direction) {
      if (!visibleItems.length) return;
      currentIndex = (currentIndex + direction + visibleItems.length) % visibleItems.length;
      renderLightbox();
    }

    items.forEach(function (item) {
      item.addEventListener('click', function () { openLightbox(item); });
    });

    lightbox.addEventListener('click', function (event) {
      if (event.target.closest('[data-lightbox-close]')) closeLightbox();
    });
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    lbNext.addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (event.key === 'Tab') {
        var focusables = [lbClose, lbPrev, lbNext];
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var touchStartX = null;
    var touchStartY = null;
    lightbox.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (event) {
      if (touchStartX === null) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      var dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
      touchStartX = null;
      touchStartY = null;
    }, { passive: true });
  }

  /* ---------- Reservation request (WhatsApp / email) ---------- */
  var form = document.getElementById('reservationForm');

  if (form) {
    var dateInput = document.getElementById('resDate');
    var phoneInput = document.getElementById('resPhone');
    var statusEl = document.getElementById('formStatus');
    var today = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var minDate = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());

    dateInput.min = minDate;

    dateInput.addEventListener('input', function () {
      dateInput.setCustomValidity('');
      statusEl.textContent = '';
      statusEl.classList.remove('is-error');
    });

    phoneInput.addEventListener('input', function () {
      phoneInput.setCustomValidity('');
      statusEl.textContent = '';
      statusEl.classList.remove('is-error');
    });

    function showStatus(prefix, linkLabel, href, newTab) {
      statusEl.textContent = prefix + ' ';
      var link = document.createElement('a');
      link.href = href;
      link.textContent = linkLabel;
      if (newTab) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      statusEl.appendChild(link);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      statusEl.textContent = '';
      statusEl.classList.remove('is-error');

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var phone = String(data.get('phone') || '').trim();
      var phoneDigits = phone.replace(/[^0-9]/g, '');
      var email = String(data.get('email') || '').trim();
      var dateValue = String(data.get('date') || '');
      var time = String(data.get('time') || '');
      var guests = String(data.get('guests') || '');
      var occasion = String(data.get('occasion') || '').trim();
      var notes = String(data.get('notes') || '').trim();
      var method = (event.submitter && event.submitter.getAttribute('data-method')) || 'whatsapp';

      if (!/^[0-9+()\s-]{7,20}$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
        phoneInput.setCustomValidity('Please enter a valid phone number.');
        phoneInput.reportValidity();
        return;
      }
      phoneInput.setCustomValidity('');

      if (!dateValue || dateValue < minDate) {
        dateInput.setCustomValidity('Please choose today or a later date.');
        dateInput.reportValidity();
        return;
      }
      dateInput.setCustomValidity('');

      var prettyDate = new Date(dateValue + 'T12:00:00').toLocaleDateString('en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
      var guestText = guests === 'More than 10' ? 'More than 10 guests' : guests + (guests === '1' ? ' guest' : ' guests');

      var lines = [
        'Hello Local House Restaurant,',
        'I would like to request a table reservation.',
        '',
        'Name: ' + name,
        'Phone: ' + phone
      ];
      if (email) lines.push('Email: ' + email);
      lines.push('Date: ' + prettyDate);
      lines.push('Time: ' + time);
      lines.push('Guests: ' + guestText);
      if (occasion) lines.push('Occasion: ' + occasion);
      if (notes) lines.push('Notes: ' + notes);
      lines.push('', 'Sent from the Local House website reservation form.');

      var message = lines.join('\n');

      if (method === 'email') {
        var subject = 'Table reservation request - ' + name;
        var mailto = 'mailto:info@localhouserestaurant.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
        showStatus('Opening your email app with your request.', 'If nothing opens, tap here to email us.', mailto, false);
        window.location.href = mailto;
      } else {
        var waUrl = 'https://wa.me/971506523032?text=' + encodeURIComponent(message);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        showStatus('Opening WhatsApp with your request.', 'If nothing opens, tap here to open WhatsApp.', waUrl, true);
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
