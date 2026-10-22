(function () {
  'use strict';

  var CANONICAL = 'https://sandeepsingh87.in/resume/';
  var SHARE_TITLE = 'Sandeep Singh - Quality Engineering Leader';
  var SHARE_TEXT = 'Resume of Sandeep Singh - Quality Engineering Leader';
  var toastTimer = 0;
  var toast = document.querySelector('[data-resume-toast]');

  function track(name, params) {
    if (!window.Analytics || typeof window.Analytics.track !== 'function') return;
    try {
      window.Analytics.track(name, params);
    } catch (error) {
      // Analytics must never block a resume action.
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 4200);
  }

  document.querySelectorAll('[data-resume-download]').forEach(function (link) {
    link.addEventListener('click', function () {
      track('resume_download', { format: 'pdf' });
    });
  });

  document.querySelectorAll('[data-resume-print]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      track('resume_print', { format: 'a4' });
      if (typeof window.print !== 'function') return;
      event.preventDefault();
      try {
        window.print();
      } catch (error) {
        window.location.href = link.href;
      }
    });
  });

  function copyWithSelection(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.top = '-1000px';
    field.style.left = '-1000px';
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    field.remove();
    return copied;
  }

  function copyCanonical() {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      return navigator.clipboard.writeText(CANONICAL).then(function () {
        return true;
      }).catch(function () {
        return copyWithSelection(CANONICAL);
      });
    }
    return Promise.resolve(copyWithSelection(CANONICAL));
  }

  function shareResume() {
    if (navigator.share && typeof navigator.share === 'function') {
      navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: CANONICAL }).then(function () {
        track('resume_share', { method: 'native' });
        showToast('Link shared.');
      }).catch(function (error) {
        if (error && error.name === 'AbortError') return;
        copyCanonical().then(function (copied) {
          if (copied) {
            track('resume_share', { method: 'clipboard' });
            showToast('Link copied.');
          } else {
            showToast('Could not copy - the link is sandeepsingh87.in/resume/.');
          }
        });
      });
      return;
    }

    copyCanonical().then(function (copied) {
      if (copied) {
        track('resume_share', { method: 'clipboard' });
        showToast('Link copied.');
      } else {
        showToast('Could not copy - the link is sandeepsingh87.in/resume/.');
      }
    });
  }

  document.querySelectorAll('[data-resume-share]').forEach(function (button) {
    button.addEventListener('click', shareResume);
  });
})();
