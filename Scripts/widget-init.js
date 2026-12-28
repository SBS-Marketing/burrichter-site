/**
 * Widget initializer for Osteopathie Burrichter static export.
 * Restores interactive behaviors that were provided by the CMS platform.
 */
(function () {
  'use strict';

  // Direct legacy links must select the same layout as the entry-page redirect.
  // clientWidth avoids a wide exported layout inflating innerWidth on phones.
  function selectDevicePage() {
    var width = document.documentElement.clientWidth || window.innerWidth;
    var device = width < 768 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop';
    var path = window.location.pathname;
    var target = path.replace(/osteopathie-s(?:%25C3%25A4|%C3%A4|ä)uglinge/gi, 'osteopathie-kinder')
      .replace(/^(\/Pages\/)(desktop|tablet|mobile)(\/)/, '$1' + device + '$3')
      .replace(/^(\/Pages\/[^?#]+)\/$/, '$1/index.html');
    if (target === path) return false;
    window.location.replace(target + window.location.search + window.location.hash);
    return true;
  }

  if (selectDevicePage()) return;
  window.addEventListener('resize', selectDevicePage);

  // Encoded legacy folder names are literal export directories; load the
  // preserved page styles from the ASCII alias instead of a decoded URL.
  document.querySelectorAll('link[rel="stylesheet"]').forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href) return;
    var normalized = href.replace(/osteopathie-s(?:%25C3%25A4|%C3%A4|ä)uglinge/gi, 'osteopathie-kinder');
    if (normalized !== href) link.setAttribute('href', normalized);
  });

  // ── 1. ACCORDION ──────────────────────────────────────────────────────────
  function collapseItem(item) {
    var section = item.querySelector('.section');
    if (section) section.style.maxHeight = '0';
    item.classList.remove('expanded');
  }

  function expandItem(item) {
    var section = item.querySelector('.section');
    if (section) section.style.maxHeight = section.scrollHeight + 'px';
    item.classList.add('expanded');
  }

  function initAccordions() {
    // Exported widget rules vary by page and can load after this initializer.
    // Apply the same readable typography directly to every FAQ text node.
    document.querySelectorAll('.accordion-wrapper').forEach(function (wrapper) {
      wrapper.querySelectorAll('.title-text, .title-text *').forEach(function (node) {
        node.style.setProperty('font-size', '18px', 'important');
        node.style.setProperty('line-height', '1.45', 'important');
        node.style.setProperty('letter-spacing', '0', 'important');
        node.style.setProperty('white-space', 'normal', 'important');
        node.style.setProperty('word-break', 'normal', 'important');
        node.style.setProperty('overflow-wrap', 'break-word', 'important');
        if (/^H[1-6]$/.test(node.tagName)) node.style.setProperty('margin', '0', 'important');
      });
      wrapper.querySelectorAll('.section-inner, .section-inner *').forEach(function (node) {
        node.style.setProperty('font-size', '16px', 'important');
        node.style.setProperty('line-height', '1.65', 'important');
        node.style.setProperty('letter-spacing', '0', 'important');
        node.style.setProperty('white-space', 'normal', 'important');
        node.style.setProperty('word-break', 'normal', 'important');
        node.style.setProperty('overflow-wrap', 'break-word', 'important');
      });
    });
    // Initialise all sections to 0 (collapsed)
    document.querySelectorAll('.accordion-item .section').forEach(function (s) {
      s.style.maxHeight = '0';
      s.style.overflow = 'hidden';
      s.style.transition = 'max-height 0.3s ease-out';
    });

    document.querySelectorAll('.accordion-title').forEach(function (title) {
      title.style.cursor = 'pointer';
      title.addEventListener('click', function () {
        var item = title.closest('.accordion-item');
        if (!item) return;
        var wrapper = item.closest('.accordion-wrapper');
        var isExpanded = item.classList.contains('expanded');

        // Close all open siblings
        if (wrapper) {
          wrapper.querySelectorAll('.accordion-item.expanded').forEach(collapseItem);
        }

        // Open or close clicked item
        if (!isExpanded) {
          expandItem(item);
        }
      });
    });
  }

  // ── 2. DATA-ANIM-EXTENDED ROWS (visibility: hidden → visible on scroll) ──
  function initAnimatedRows() {
    var elements = document.querySelectorAll('[data-anim-extended], [data-anim-desktop]');
    if (!elements.length) return;

    // Inject keyframes if not already present
    if (!document.getElementById('widget-keyframes')) {
      var style = document.createElement('style');
      style.id = 'widget-keyframes';
      style.textContent = [
        '@keyframes fadeInUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}',
        '@keyframes bounceInLeft{0%{opacity:0;transform:translateX(-60px)}60%{transform:translateX(10px)}80%{transform:translateX(-5px)}100%{opacity:1;transform:translateX(0)}}'
      ].join('');
      document.head.appendChild(style);
    }

    function revealEl(el) {
      var anim = el.getAttribute('data-anim-desktop') || 'fadeInUp';
      el.style.visibility = 'visible';
      el.style.animation = anim + ' 0.6s ease-out both';
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealEl(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });

      elements.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top >= window.innerHeight) {
          // Below the fold — animate in on scroll
          observer.observe(el);
        } else {
          // Already in view or scrolled past — show immediately
          revealEl(el);
        }
      });
    } else {
      elements.forEach(revealEl);
    }
  }

  // ── 3. SCROLL-IN ANIMATIONS ───────────────────────────────────────────────
  // Elements with `transition: opacity` in their inline style were animated
  // by the CMS JS. Replicate with IntersectionObserver.
  function initScrollAnimations() {
    var elements = document.querySelectorAll('[style*="transition: opacity"]');
    if (!elements.length) return;

    function isInViewport(el) {
      var rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });

      elements.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top >= window.innerHeight) {
          // Strictly below the fold — hide and animate in on scroll
          el.style.opacity = '0';
          observer.observe(el);
        } else {
          // In viewport OR already scrolled past — show immediately
          el.style.opacity = '1';
        }
      });
    } else {
      // Fallback: show everything immediately
      elements.forEach(function (el) { el.style.opacity = '1'; });
    }
  }

  // ── 4. CONTACT FORM ───────────────────────────────────────────────────────
  // Use the existing practice mail service; never route inquiries via the old SBS worker.
  var CONTACT_SERVICE_URL = 'https://uzoercrvmelqmhcskvrl.supabase.co/functions/v1/send-contact';

  function initContactForm() {
    var form = document.querySelector('.dmform');
    if (!form) return;
    if (form.dataset.contactBound === 'true') return;
    form.dataset.contactBound = 'true';

    var successEl = document.querySelector('.dmform-success');
    var errorEl = document.querySelector('.dmform-error');
    var submitBtn = form.querySelector('[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitBtn && submitBtn.disabled) return;

      var inputs = form.querySelectorAll('input[name^="dmform-"], textarea[name^="dmform-"]');
      var fields = {};
      inputs.forEach(function (el) {
        var label = form.querySelector('input[name="label-' + el.name + '"]');
        var key = label && label.value ? label.value.toLowerCase() : el.name;
        fields[key] = el.value;
      });

      // Map to named fields
      var payload = {
        name: fields['name'] || fields['dmform-0'] || '',
        email: fields['email'] || fields['dmform-1'] || '',
        phone: fields['telefonnummer'] || fields['dmform-2'] || '',
        message: fields['nachricht'] || fields['dmform-3'] || '',
      };

      if (submitBtn) submitBtn.disabled = true;
      if (errorEl) errorEl.style.display = 'none';

      fetch(CONTACT_SERVICE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r.json().then(function (data) {
            if (!r.ok) throw new Error(data.error || 'Fehler beim Senden.');
            return data;
          });
        })
        .then(function (data) {
          if (data.success) {
            var formContent = form.querySelector('form') || form;
            formContent.style.setProperty('display', 'none', 'important');
            if (successEl) successEl.style.setProperty('display', 'block', 'important');
          } else {
            if (errorEl) { errorEl.textContent = data.error || 'Fehler beim Senden.'; errorEl.style.display = 'block'; }
            if (submitBtn) submitBtn.disabled = false;
          }
        })
        .catch(function (error) {
          if (errorEl) { errorEl.textContent = error.message || 'Fehler beim Senden. Bitte versuche es später erneut.'; errorEl.style.display = 'block'; }
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  // ── 5. INTERNAL NAVIGATION (dev: directory → index.html) ─────────────────
  function fixNavLinks() {
    // In Vite dev, /Pages/desktop/services/ does NOT serve index.html.
    // Add index.html so both dev and production work.
    document.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href) return;
      if (!href.startsWith('http') && !href.startsWith('//')) {
        href = href.replace(/osteopathie-s(?:%25C3%25A4|%C3%A4|ä)uglinge/gi, 'osteopathie-kinder');
        a.setAttribute('href', href);
      }
      // Only fix relative paths that end with /  (not external, not anchors, not already index.html)
      if (
        !href.startsWith('http') &&
        !href.startsWith('//') &&
        !href.startsWith('#') &&
        !href.startsWith('mailto') &&
        !href.startsWith('tel') &&
        href.endsWith('/') &&
        href !== '/' &&
        !href.includes('index.html')
      ) {
        a.setAttribute('href', href + 'index.html');
      }
    });
  }

  // The exported CMS runtime does not wire up the mobile drawer.
  // Keep the controls in the page header so they scroll away together.
  function initMobileHeader() {
    if (!/^\/Pages\/mobile\//.test(window.location.pathname)) return;
    var header = document.getElementById('hamburger-header-container');
    var toggle = document.getElementById('layout-drawer-hamburger');
    var drawer = document.getElementById('mobile-hamburger-drawer');
    if (!header || !toggle || !drawer) return;

    var style = document.createElement('style');
    style.id = 'mobile-header-fix';
    style.textContent =
      '#dm #hamburger-header-container{position:absolute !important;top:0 !important;left:0 !important;width:100% !important;z-index:14 !important;}' +
      '#dm #layout-drawer-hamburger{position:absolute !important;top:50% !important;left:10px !important;transform:translateY(-50%) !important;}' +
      '#dm #mobile-hamburger-drawer{position:absolute !important;top:100% !important;left:0 !important;right:auto !important;width:min(280px,80vw) !important;min-width:0 !important;box-sizing:border-box !important;transform:none !important;display:none !important;max-height:calc(100dvh - 88px);overflow-y:auto !important;}' +
      '#dm #mobile-hamburger-drawer[data-menu-open="true"]{display:flex !important;}' +
      '#dm #layout-drawer-overlay{display:none !important;}';
    document.head.appendChild(style);
    var menuStyle = document.createElement('link');
    menuStyle.rel = 'stylesheet';
    menuStyle.href = '/Style/mobile-menu.css';
    document.head.appendChild(menuStyle);
    header.appendChild(toggle);
    header.appendChild(drawer);

    function setOpen(open) {
      if (open) {
        header.style.setProperty('--mobile-menu-top', header.getBoundingClientRect().height + 'px');
      }
      header.setAttribute('data-menu-open', String(open));
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('data-menu-open', String(open));
      drawer.hidden = !open;
      drawer.inert = !open;
    }
    setOpen(false);
    var previousScroll = window.scrollY;
    header.setAttribute('data-scroll-hidden', 'false');
    window.addEventListener('scroll', function () {
      var currentScroll = Math.max(0, window.scrollY);
      if (Math.abs(currentScroll - previousScroll) < 4) return;
      header.setAttribute('data-scroll-hidden', String(currentScroll > previousScroll && currentScroll > header.offsetHeight));
      previousScroll = currentScroll;
    }, { passive: true });
    toggle.addEventListener('click', function (event) {
      event.preventDefault();
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // Tablet exports retain desktop-sized widget offsets; adapt the shared
  // containers instead of hiding overflow or modifying generated page copies.
  function initTabletLayout() {
    if (!/^\/Pages\/tablet\//.test(window.location.pathname)) return;
    var style = document.createElement('style');
    style.id = 'tablet-layout-fix';
    if (/^\/Pages\/tablet\/(services|lesitungen)\//.test(window.location.pathname)) {
      document.querySelectorAll('#dm_content .ListSection').forEach(function (row) {
        row.classList.add(row.querySelector('.imageWidget') ? 'tablet-treatment-row' : 'tablet-treatment-title');
      });
    }
    document.querySelectorAll('#dm_content .dmRespColsWrapper:not(.ListSection)').forEach(function (row) {
      var columns = Array.from(row.children).filter(function (col) { return col.classList.contains('dmRespCol'); });
      var hasText = columns.some(function (col) { return col.querySelector('.dmNewParagraph'); });
      var mediaColumns = columns.filter(function (col) {
        return col.querySelector(':scope > .imageWidget') || getComputedStyle(col).backgroundImage !== 'none';
      });
      if (!hasText || !mediaColumns.length || columns.length > 3) return;
      row.classList.add('tablet-media-row');
      mediaColumns.forEach(function (col) { col.classList.add('tablet-media-column'); });
      columns.forEach(function (col) {
        if (!mediaColumns.includes(col) && !col.querySelector('.dmNewParagraph,.dmform,.dmWidget')) {
          col.classList.add('tablet-spacer-column');
        }
      });
    });
    style.textContent =
      '@media (min-width:768px) and (max-width:1024px){' +
      '#dm #hcontainer .dmRespColsWrapper{display:flex !important;align-items:center !important;gap:24px !important;width:100% !important;max-width:100% !important;}' +
      '#dm .dmHeader .dmRespColsWrapper>.dmRespCol:first-child{flex:0 0 140px !important;width:140px !important;padding:0 !important;}' +
      '#dm .dmHeader .dmRespColsWrapper>.dmRespCol:last-child{flex:1 1 0 !important;width:auto !important;min-width:0 !important;padding:0 !important;}' +
      '#dm #hcontainer .dmRespRow{padding:24px !important;}' +
      '#dm #hcontainer .imageWidget{margin:0 !important;}' +
      '#dm #hcontainer .main-navigation{width:100% !important;max-width:100% !important;margin:0 !important;padding:0 !important;}' +
      '#dm #hcontainer .unifiednav__container{display:flex !important;flex-wrap:nowrap !important;justify-content:space-between !important;gap:12px !important;width:100% !important;min-width:0 !important;max-width:100% !important;padding:0 !important;}' +
      '#dm #hcontainer .unifiednav__item-wrap{flex:0 0 auto !important;margin:0 !important;padding:0 !important;}' +
      '#dm #hcontainer .unifiednav__item{padding:10px 0 !important;margin:0 !important;}' +
      '#dm .dmHeader .nav-item-text{font-size:14px !important;white-space:nowrap !important;}' +
      '#dm .dmBody .dmRespCol{min-width:0 !important;box-sizing:border-box !important;}' +
      '#dm .dmBody .dmRespCol>.dmNewParagraph,#dm .dmBody .dmRespCol>.dmform,#dm .dmBody .dmRespCol>.imageWidget{max-width:100% !important;box-sizing:border-box !important;}' +
      '#dm .dmBody .dmNewParagraph{width:auto !important;margin-left:0 !important;margin-right:0 !important;}' +
      '#dm .dmBody .dmNewParagraph h1,#dm .dmBody .dmNewParagraph h2,#dm .dmBody .dmNewParagraph h3{font-size:36px !important;line-height:1.35 !important;}' +
      '#dm .dmBody .dmNewParagraph h1 span,#dm .dmBody .dmNewParagraph h2 span,#dm .dmBody .dmNewParagraph h3 span{font-size:inherit !important;}' +
      '#dm .dmBody .dmNewParagraph{overflow-wrap:break-word !important;}' +
      '#dm #dmFirstContainer #dm_content .accordion-wrapper .accordion-title .title-text,#dm #dmFirstContainer #dm_content .accordion-wrapper .accordion-title .title-text *{font-size:18px !important;line-height:1.45 !important;letter-spacing:0 !important;white-space:normal !important;word-break:normal !important;overflow-wrap:break-word !important;}' +
      '#dm #dmFirstContainer #dm_content .accordion-wrapper .accordion-title .title-text h3{margin:0 !important;}' +
      '#dm #dmFirstContainer #dm_content .accordion-wrapper .accordion-description .section-inner,#dm #dmFirstContainer #dm_content .accordion-wrapper .accordion-description .section-inner *{font-size:16px !important;line-height:1.65 !important;letter-spacing:0 !important;white-space:normal !important;word-break:normal !important;overflow-wrap:break-word !important;}' +
      '#dm .dmBody .photogallery-column h3.caption-title[id],#dm .dmBody .photogallery-column .caption-title *{font-size:17px !important;line-height:1.35 !important;word-break:normal !important;overflow-wrap:normal !important;hyphens:manual !important;white-space:normal !important;}' +
      '.photogallery-column .caption-inner,.photogallery-column .caption-container,.photogallery-column .caption-title{width:auto !important;max-width:100% !important;}' +
      '#dm .dmBody .dmform input,#dm .dmBody .dmform textarea{max-width:100% !important;box-sizing:border-box !important;}' +
      '#dm .dmFooter .dmRespColsWrapper{display:flex !important;flex-wrap:wrap !important;}' +
      '#dm .dmFooter .dmRespColsWrapper>.medium-3{width:50% !important;flex:0 0 50% !important;min-width:0 !important;}' +
      '#dm .dmFooter .dmNewParagraph{max-width:100% !important;overflow-wrap:anywhere !important;}' +
      '#dm #dm_content .tablet-treatment-row,#dm #dm_content .tablet-treatment-title{display:grid !important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important;gap:32px !important;align-items:center !important;width:100% !important;max-width:100% !important;}' +
      '#dm #dm_content .ListSection.tablet-treatment-title{grid-template-columns:64px minmax(0,1fr) !important;gap:16px !important;}' +
      '#dm #dm_content .tablet-treatment-row>.dmRespCol,#dm #dm_content .tablet-treatment-title>.dmRespCol{width:100% !important;min-width:0 !important;padding:0 !important;margin:0 !important;float:none !important;}' +
      '#dm #dm_content .tablet-treatment-row>.dmRespCol>.imageWidget{display:block !important;position:relative !important;left:auto !important;top:auto !important;width:100% !important;height:auto !important;aspect-ratio:1/1 !important;margin:0 !important;padding:0 !important;}' +
      '#dm #dm_content .tablet-treatment-row .imageWidget img{display:block !important;width:100% !important;height:100% !important;max-height:none !important;object-fit:cover !important;object-position:center !important;aspect-ratio:1/1 !important;}' +
      '#dm #dm_content .tablet-treatment-row .dmNewParagraph,#dm #dm_content .tablet-treatment-title .dmNewParagraph{position:relative !important;left:auto !important;top:auto !important;width:100% !important;margin:0 !important;padding:0 !important;}' +
      '#dm #dm_content .tablet-treatment-title h1,#dm #dm_content .tablet-treatment-title h2{margin:0 !important;line-height:1.3 !important;}' +
      '#dm #dm_content .tablet-treatment-title h2{font-size:30px !important;}' +
      '#dm #dm_content .tablet-treatment-row .dmButtonLink{max-width:100% !important;margin:24px 0 0 !important;left:auto !important;top:auto !important;}' +
      '#dm #dm_content .dmRespRow:has(>.tablet-treatment-row){padding:24px 40px 48px !important;}' +
      '#dm #dm_content .dmRespRow:has(>.tablet-treatment-title){padding:40px 40px 0 !important;}' +
      '#dm #dmFirstContainer #dm_content .dmNewParagraph,#dm #dmFirstContainer #dm_content .dmform{max-width:100% !important;min-width:0 !important;width:auto !important;margin-left:0 !important;margin-right:0 !important;left:auto !important;right:auto !important;box-sizing:border-box !important;}' +
      '#dm #dmFirstContainer #dm_content .dmNewParagraph{height:auto !important;overflow-wrap:break-word !important;}' +
      '#dm #dmFirstContainer #dm_content .dmNewParagraph h2{font-size:30px !important;line-height:1.35 !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-row{display:grid !important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important;gap:32px !important;align-items:start !important;width:100% !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-row>.dmRespCol{width:100% !important;min-width:0 !important;padding:0 !important;margin:0 !important;float:none !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-row>.tablet-spacer-column{display:none !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-column>.imageWidget{width:100% !important;height:auto !important;margin:0 !important;left:auto !important;top:auto !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-column>.imageWidget img{display:block !important;width:100% !important;height:auto !important;max-width:100% !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-column:not(:has(>.imageWidget)){min-height:420px !important;background-size:cover !important;background-position:center !important;}' +
      '#dm #dmFirstContainer #dm_content .tablet-media-row .dmButtonLink{max-width:100% !important;margin-left:0 !important;margin-right:0 !important;left:auto !important;right:auto !important;}' +
      '}';
    document.head.appendChild(style);

    // The exported spacer still uses the old header height, leaving a strip
    // between the resized tablet navigation and the page image.
    var header = document.getElementById('hcontainer');
    var spacer = document.getElementById('stickyHeaderSpacer');
    if (header && spacer) {
      function syncHeaderSpacer() {
        if (window.matchMedia('(min-width:768px) and (max-width:1024px)').matches) {
          spacer.style.setProperty('height', header.getBoundingClientRect().height + 'px', 'important');
        }
      }
      syncHeaderSpacer();
      if ('ResizeObserver' in window) {
        new ResizeObserver(syncHeaderSpacer).observe(header);
      }
      window.addEventListener('resize', syncHeaderSpacer);
    }
  }

  // ── PHONE GALLERY FIX: 4 treatment tiles → 2×2 grid below 768px ──────────
  function initMobileGalleryFix() {
    if (document.getElementById('mobile-gallery-fix')) return;
    var style = document.createElement('style');
    style.id = 'mobile-gallery-fix';
    style.textContent =
      '@media (max-width: 767px){' +
      '.photogallery-row{flex-wrap:wrap !important;}' +
      '.photogallery-column.column-4{width:50% !important;max-width:50% !important;flex:0 0 50% !important;box-sizing:border-box;}' +
      '.photogallery-column.column-4 .caption-title{font-size:18px !important;line-height:1.3 !important;word-break:normal !important;overflow-wrap:normal !important;hyphens:manual !important;width:auto !important;}' +
      '.photogallery-column.column-4 .caption-inner,.photogallery-column.column-4 .caption-container{width:auto !important;}' +
      '}';
    document.head.appendChild(style);
  }

  function initMobileAbout() {
    if (!/^\/Pages\/mobile\/about\//.test(window.location.pathname)) return;
    if (document.getElementById('mobile-about-layout')) return;
    var content = document.getElementById('dm_content');
    var titleRow = document.getElementById('1523728349');
    var title = document.getElementById('1042381484');
    var portraitColumn = document.getElementById('1213000461');
    var intro = document.getElementById('1176343302');
    var cv = document.getElementById('1607766906');
    if (!content || !titleRow || !title || !portraitColumn || !intro || !cv) return;
    content.classList.add('mobile-about-page');
    var style = document.createElement('link');
    style.id = 'mobile-about-layout';
    style.rel = 'stylesheet';
    style.href = '/Style/mobile-about.css';
    document.head.appendChild(style);
    portraitColumn.classList.add('mobile-about-hero');
    portraitColumn.appendChild(title);
    titleRow.replaceWith(portraitColumn);
    intro.classList.add('mobile-about-intro');
    cv.classList.add('mobile-about-cv');
    var list = document.createElement('ol');
    list.className = 'mobile-about-timeline';
    cv.querySelectorAll('.dmRespRow .dmNewParagraph p').forEach(function (paragraph) {
      var text = paragraph.textContent.replace(/\s+/g, ' ').trim();
      if (!text) return;
      var item = document.createElement('li');
      var match = text.match(/^(\d{4}(?:\s*-\s*\d{4})?)\s+(.*)$/);
      if (match) {
        var date = document.createElement('strong');
        date.textContent = match[1];
        item.appendChild(date);
        item.appendChild(document.createTextNode(match[2]));
      } else item.textContent = text;
      list.appendChild(item);
    });
    var cvColumn = cv.querySelector(':scope > .dmRespColsWrapper > .dmRespCol');
    if (cvColumn && list.children.length) {
      cvColumn.querySelectorAll(':scope > .dmRespRow').forEach(function (row) { row.remove(); });
      cvColumn.appendChild(list);
    }
  }

  function initMobileTreatments() {
    if (!/^\/Pages\/mobile\/services\//.test(window.location.pathname)) return;
    if (document.getElementById('mobile-treatment-layout')) return;
    var content = document.getElementById('dm_content');
    var header = document.getElementById('hamburger-header-container');
    if (!content || !header) return;
    content.classList.add('mobile-treatment-overview');
    var style = document.createElement('link');
    style.id = 'mobile-treatment-layout';
    style.rel = 'stylesheet';
    style.href = '/Style/mobile-treatments.css';
    document.head.appendChild(style);
    function syncClearance() {
      content.style.setProperty('--mobile-treatment-header-clearance', header.getBoundingClientRect().height + 'px');
    }
    syncClearance();
    if ('ResizeObserver' in window) new ResizeObserver(syncClearance).observe(header);
  }

  // Remove exported trailing whitespace, not the content or colored sections.
  function initMobileFooterLayout() {
    if (!/^\/Pages\/mobile\//.test(window.location.pathname)) return;
    if (document.getElementById('mobile-footer-layout')) return;
    var content = document.getElementById('dm_content');
    if (!content || !document.getElementById('fcontainer')) return;
    var style = document.createElement('link');
    style.id = 'mobile-footer-layout';
    style.rel = 'stylesheet';
    style.href = '/Style/mobile-footer.css';
    document.head.appendChild(style);
    var footer = document.getElementById('fcontainer');
    if (/^\/Pages\/mobile\/contact\//.test(window.location.pathname)) {
      var map = content.querySelector('iframe[src*="google.com/maps"]');
      var mapRow = map ? map.closest('.dmRespRow') : null;
      if (mapRow) mapRow.classList.add('mobile-contact-map-transition');
    }
    if (footer) {
      footer.classList.add('mobile-compact-footer');
      if (!/^\/Pages\/mobile\/contact\//.test(window.location.pathname)) {
        footer.classList.add('mobile-soft-footer-transition');
      }
      var footerRows = footer.querySelectorAll('.generalFooter > .dmRespRow');
      var firstRow = footerRows[0];
      var firstColumns = firstRow ? firstRow.querySelector(':scope > .dmRespColsWrapper') : null;
      if (firstColumns) {
        firstColumns.classList.add('mobile-footer-grid');
        var footerColumns = firstColumns.children;
        if (footerColumns[0]) footerColumns[0].classList.add('mobile-footer-treatments');
        if (footerColumns[2]) footerColumns[2].classList.add('mobile-footer-contact');
        var practiceLogo = firstColumns.querySelector('.mobile-footer-treatments > .imageWidget');
        var generalFooter = footer.querySelector('.generalFooter');
        if (practiceLogo && generalFooter) {
          practiceLogo.classList.add('mobile-footer-bottom-logo');
          generalFooter.appendChild(practiceLogo);
        }
      }
      if (footerRows[1]) footerRows[1].classList.add('mobile-footer-associations');
    }
    var rows = content.querySelectorAll('.dmRespRow');
    rows.forEach(function (row) {
      if (!row.querySelector('.dmButtonLink') || !/Buchen Sie jetzt/.test(row.textContent)) return;
      if (row.parentElement && row.parentElement.closest('.dmRespRow')) {
        row.classList.add('mobile-booking-panel');
        var bookingSection = row.parentElement.closest('.dmRespRow');
        bookingSection.classList.add('mobile-booking-section');
      }
    });
    var tail = rows[rows.length - 1];
    if (!tail) return;
    // The booking panel can itself be nested inside the final white row.
    for (var parent = tail.parentElement; parent && parent !== content; parent = parent.parentElement) {
      if (parent.classList.contains('dmRespRow')) tail = parent;
    }
    if (footer) {
      if (tail.classList.contains('mobile-booking-section')) {
        footer.style.setProperty('--mobile-footer-preceding-surface', 'var(--mobile-menu-foreground)');
        footer.classList.add('mobile-footer-after-booking');
      } else {
        for (var surface = tail; surface; surface = surface.parentElement) {
          var background = getComputedStyle(surface).backgroundColor;
          if (background !== 'transparent' && background !== 'rgba(0, 0, 0, 0)') {
            footer.style.setProperty('--mobile-footer-preceding-surface', background);
            break;
          }
        }
      }
    }
    var hasContent = tail.textContent.replace(/[\s\uFEFF]/g, '').length > 0 ||
      tail.querySelector('img,iframe,video,form,a,button,input,.imageWidget,.dmMap,.dmSpacer');
    if (!hasContent && getComputedStyle(tail).backgroundImage === 'none') {
      tail.classList.add('mobile-footer-empty-tail');
      return;
    }
    tail.classList.add('mobile-footer-tail');
    var columns = tail.querySelectorAll(':scope > .dmRespColsWrapper > .dmRespCol');
    // Mobile reversed rows place the first exported column at the bottom.
    var lastColumn = tail.classList.contains('mobile-columns-reversed') ? columns[0] : columns[columns.length - 1];
    if (lastColumn) lastColumn.classList.add('mobile-footer-tail-column');
  }

  // Keep all original prose, but show complete, readable paragraphs on small screens.
  function initReadingLayout() {
    if (!/^\/Pages\/(mobile|tablet)\//.test(window.location.pathname)) return;
    if (document.getElementById('reading-layout')) return;
    var style = document.createElement('link');
    style.id = 'reading-layout';
    style.rel = 'stylesheet';
    style.href = '/Style/reading.css';
    document.head.appendChild(style);
    var legalPage = /\/(impressum|datenschuthz|achtung-1-5)\//.test(window.location.pathname);
    document.querySelectorAll('#dm_content .dmNewParagraph').forEach(function (widget) {
      if (widget.closest('.accordion-wrapper,.dmform,.dmFooter,.photogalleryWidget,.sticky-widgets-container-global')) return;
      var text = widget.textContent.replace(/\s+/g, ' ').trim();
      if (text.length < 220 || widget.querySelector('h1,h2,h3,h4')) return;
      widget.classList.add('reading-prose');
      widget.querySelectorAll('h5,h6').forEach(function (heading) {
        if (heading.textContent.trim().length < 140) return;
        var paragraph = document.createElement('p');
        paragraph.innerHTML = heading.innerHTML;
        heading.replaceWith(paragraph);
      });
      // Join exported line fragments that interrupt a sentence.
      Array.from(widget.querySelectorAll(':scope > p')).forEach(function (paragraph) {
        var previous = paragraph.previousElementSibling;
        if (!previous || previous.tagName !== 'P' || previous.querySelector('a,strong,em,b,i') || paragraph.querySelector('a,strong,em,b,i')) return;
        var previousText = previous.textContent.replace(/\s+/g, ' ').trim();
        var currentText = paragraph.textContent.replace(/\s+/g, ' ').trim();
        if (!previousText || !currentText || /[.!?:]$/.test(previousText)) return;
        previous.textContent = previousText + ' ' + currentText;
        paragraph.remove();
      });
      widget.querySelectorAll('p').forEach(function (paragraph) {
        var content = paragraph.textContent.replace(/\s+/g, ' ').trim();
        if (!content) { paragraph.remove(); return; }
        // Preserve linked/emphasized passages unchanged; split only plain prose.
        if (content.length < 500 || paragraph.querySelector('a,strong,em,b,i')) return;
        var sentences = content.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
        if (!sentences || sentences.length < 2) return;
        var chunk = '';
        var fragments = document.createDocumentFragment();
        sentences.forEach(function (sentence) {
          chunk += sentence;
          if (chunk.trim().length >= 280) {
            var part = document.createElement('p');
            part.textContent = chunk.trim();
            fragments.appendChild(part);
            chunk = '';
          }
        });
        if (chunk.trim()) {
          var part = document.createElement('p');
          part.textContent = chunk.trim();
          fragments.appendChild(part);
        }
        paragraph.replaceWith(fragments);
      });
      if (legalPage || text.length < 850) return;
      var paragraphs = Array.from(widget.children);
      if (paragraphs.length < 3 || paragraphs.some(function (node) { return node.tagName !== 'P'; })) return;
      var previewLength = 0;
      var previewCount = 0;
      while (previewCount < paragraphs.length - 1 && previewLength < 350) {
        previewLength += paragraphs[previewCount].textContent.length;
        previewCount++;
      }
      var details = document.createElement('details');
      var summary = document.createElement('summary');
      summary.textContent = 'Weiterlesen';
      details.appendChild(summary);
      paragraphs.slice(previewCount).forEach(function (paragraph) { details.appendChild(paragraph); });
      details.addEventListener('toggle', function () {
        summary.textContent = details.open ? 'Weniger anzeigen' : 'Weiterlesen';
        // Keep the returned control reachable when collapsing a long passage.
        if (!details.open && document.activeElement === summary && summary.getBoundingClientRect().bottom < 0) {
          summary.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      });
      widget.appendChild(details);
    });
  }

  // ── 3. RUN ON DOM READY ───────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initMobileHeader();
      initTabletLayout();
      initMobileGalleryFix();
      initReadingLayout();
      initMobileFooterLayout();
      initMobileTreatments();
      initMobileAbout();
      initAccordions();
      initAnimatedRows();
      initScrollAnimations();
      initContactForm();
      fixNavLinks();
    });
  } else {
    initMobileHeader();
    initTabletLayout();
    initMobileGalleryFix();
    initReadingLayout();
    initMobileFooterLayout();
    initMobileTreatments();
    initMobileAbout();
    initAccordions();
    initAnimatedRows();
    initScrollAnimations();
    initContactForm();
    fixNavLinks();
  }
})();
