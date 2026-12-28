(function () {
  'use strict';

  /* Where completed applications are sent: a deployed Google Apps Script Web App
     that emails each submission to careers@dentaltherapy.sg. See README.md. */
  var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxH3bo_cGqswu-F_wSf0Q4knDe5y7tcuUkELzGbHi6C7zNtEaXfvFUdPY4PgR63UV1N6Q/exec';

  /* Analytics: three events only (page view, form started, form submitted).
     Swap trackEvent() for your analytics tool's call (e.g. plausible(), gtag()). */
  function trackEvent(name, data) {
    if (window.plausible) { window.plausible(name, { props: data }); }
    if (window.dataLayer) { window.dataLayer.push({ event: name, ...data }); }
    // eslint-disable-next-line no-console
    console.log('[analytics]', name, data || '');
  }
  trackEvent('page_view');

  /* Carry UTM params from the shared link into the form, so submissions show which channel brought the applicant */
  (function captureUtm() {
    var params = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (key) {
      var value = params.get(key);
      var field = document.getElementById(key);
      if (value && field) { field.value = value; }
    });
  })();

  /* Sticky Apply button: shows once hero has scrolled away, hides when the form is on screen */
  var stickyBar = document.getElementById('sticky-apply');
  var hero = document.getElementById('hero');
  var applySection = document.getElementById('apply');

  if (stickyBar && hero && applySection && 'IntersectionObserver' in window) {
    var heroOut = false;
    var applyIn = false;

    function updateSticky() {
      if (heroOut && !applyIn) {
        stickyBar.classList.add('visible');
      } else {
        stickyBar.classList.remove('visible');
      }
    }

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { heroOut = !entry.isIntersecting; });
      updateSticky();
    }, { threshold: 0 }).observe(hero);

    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { applyIn = entry.isIntersecting; });
      updateSticky();
    }, { threshold: 0.1 }).observe(applySection);
  }

  /* Scroll fade-in, once per element, skipped for reduced motion */
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced && 'IntersectionObserver' in window) {
    var fadeEls = document.querySelectorAll('.fade-in');
    var fadeObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    fadeEls.forEach(function (el) { fadeObserver.observe(el); });
  } else {
    document.querySelectorAll('.fade-in').forEach(function (el) { el.classList.add('in-view'); });
  }

  /* Application form validation */
  var form = document.getElementById('application-form');
  if (!form) { return; }

  var thankYou = document.getElementById('thank-you');
  var charCountEl = document.getElementById('why-char-count');
  var whyField = document.getElementById('why');
  var formStartedTracked = false;

  function trackFormStarted() {
    if (!formStartedTracked) {
      formStartedTracked = true;
      trackEvent('form_started');
    }
  }
  form.addEventListener('focusin', trackFormStarted, { once: true });

  if (whyField && charCountEl) {
    whyField.addEventListener('input', function () {
      var remaining = 300 - whyField.value.length;
      charCountEl.textContent = Math.max(remaining, 0) + ' characters left';
    });
  }

  function fieldWrap(el) {
    return el.closest('.form-field');
  }

  function showError(el, message) {
    var wrap = fieldWrap(el);
    if (!wrap) { return; }
    wrap.classList.add('invalid');
    var errorEl = wrap.querySelector('.error-text');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.id = errorEl.id || (el.id + '-error');
      el.setAttribute('aria-describedby', errorEl.id);
    }
    el.setAttribute('aria-invalid', 'true');
  }

  function clearError(el) {
    var wrap = fieldWrap(el);
    if (!wrap) { return; }
    wrap.classList.remove('invalid');
    el.removeAttribute('aria-invalid');
  }

  function validateField(el) {
    if (!el.hasAttribute('required')) { clearError(el); return true; }

    var value = el.type === 'checkbox' ? el.checked : el.value.trim();
    var valid = true;
    var message = 'This field is needed.';

    if (el.type === 'checkbox') {
      valid = el.checked;
      message = 'Please confirm you agree before sending.';
    } else if (el.type === 'email') {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      message = value ? 'Enter a valid email address.' : 'Enter your email address.';
    } else if (el.type === 'tel') {
      valid = /^\+65\s?[689]\d{3}\s?\d{4}$/.test(value.replace(/\s+/g, ' ').trim());
      message = value ? 'Enter an 8-digit Singapore mobile number.' : 'Enter your mobile number.';
    } else if (el.type === 'file') {
      var file = el.files[0];
      if (!file) {
        valid = false;
        message = 'Attach your CV as a PDF or Word file.';
      } else {
        var okType = /\.(pdf|docx?)$/i.test(file.name);
        var okSize = file.size <= 5 * 1024 * 1024;
        valid = okType && okSize;
        message = !okType ? 'File must be a PDF or Word document.' : 'File must be under 5 MB.';
      }
    } else {
      valid = value.length > 0;
    }

    if (valid) {
      clearError(el);
    } else {
      showError(el, message);
    }
    return valid;
  }

  var requiredFields = form.querySelectorAll('[required]');
  requiredFields.forEach(function (el) {
    el.addEventListener('blur', function () { validateField(el); });
    el.addEventListener('input', function () {
      var wrap = fieldWrap(el);
      if (wrap && wrap.classList.contains('invalid')) { validateField(el); }
    });
    el.addEventListener('change', function () {
      if (el.type === 'checkbox' || el.type === 'file' || el.tagName === 'SELECT') {
        validateField(el);
      }
    });
  });

  form.addEventListener('submit', function (event) {
    var honeypot = form.querySelector('input[name="hp-field"]');
    if (honeypot && honeypot.value) {
      event.preventDefault();
      return;
    }

    var allValid = true;
    var firstInvalid = null;
    requiredFields.forEach(function (el) {
      var ok = validateField(el);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) { firstInvalid = el; }
      }
    });

    if (!allValid) {
      event.preventDefault();
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    trackEvent('form_submitted');
    event.preventDefault();

    /* FORM_ENDPOINT (set at the top of this file) is where applications are sent.
       Left blank, this posts to Netlify Forms on the current page ("/").
       Set it to a Google Apps Script Web App URL to send to a Google Sheet instead.
       The CV file must travel as real multipart/form-data, so we post the FormData
       object itself, not a URL-encoded string (which would drop the file). */
    var data = new FormData(form);
    var endpoint = FORM_ENDPOINT || '/';
    var isExternal = /^https?:\/\//i.test(endpoint);

    fetch(endpoint, {
      method: 'POST',
      body: data,
      /* Apps Script Web App responses aren't readable cross-origin; "no-cors"
         still sends the request, we just can't inspect the response. */
      mode: isExternal ? 'no-cors' : 'same-origin',
    })
      .then(function () { showThankYou(); })
      .catch(function () { showThankYou(); });
  });

  function showThankYou() {
    form.classList.add('hidden');
    if (thankYou) {
      thankYou.classList.add('visible');
      thankYou.setAttribute('tabindex', '-1');
      thankYou.focus();
    }
  }
})();
