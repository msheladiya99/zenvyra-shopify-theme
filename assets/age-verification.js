/**
 * PREMIUM 18+ AGE VERIFICATION MODAL JAVASCRIPT
 * Self-declaration age gate for adult wellness & intimate e-commerce.
 * Remembers confirmation for 30 days in localStorage + cookie.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'zenvyra_age_verified';

  function initAgeGate() {
    const modal = document.getElementById('AgeGateModal');
    if (!modal) return;

    const confirmBtn = document.getElementById('AgeGateConfirmBtn');
    const rejectBtn = document.getElementById('AgeGateRejectBtn');
    const redirectUrl = modal.getAttribute('data-redirect-url') || 'https://www.google.com';
    const expireDays = parseInt(modal.getAttribute('data-expire-days'), 10) || 30;
    const isEditorPreview = modal.getAttribute('data-editor-preview') === 'true';
    const isThemeEditor = window.Shopify && window.Shopify.designMode;

    // In Shopify Theme Editor: allow preview only if merchant opted in
    if (isThemeEditor && !isEditorPreview) {
      document.documentElement.classList.add('age-gate-dismissed');
      document.documentElement.classList.remove('age-gate-locked');
      document.body.classList.remove('age-gate-locked');
      modal.style.display = 'none';
      return;
    }

    // Check existing verification status
    if (isVerified(expireDays) && !isThemeEditor) {
      document.documentElement.classList.add('age-gate-dismissed');
      document.documentElement.classList.remove('age-gate-locked');
      document.body.classList.remove('age-gate-locked');
      modal.style.display = 'none';
      return;
    }

    // Show Age Gate
    showModal(modal, confirmBtn);

    // Button Events
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function (e) {
        e.preventDefault();
        grantAccess(modal, expireDays);
      });
    }

    if (rejectBtn) {
      rejectBtn.addEventListener('click', function (e) {
        e.preventDefault();
        denyAccess(redirectUrl);
      });
    }

    // Security: Block Escape key dismiss
    document.addEventListener('keydown', function (e) {
      if (modal.classList.contains('is-visible') && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    // Security: Block backdrop click dismiss
    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    // Accessibility: Keyboard focus trap
    trapFocus(modal);
  }

  function isVerified(expireDays) {
    const maxAgeMs = expireDays * 24 * 60 * 60 * 1000;
    const now = Date.now();

    // 1. Check LocalStorage
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.verified && parsed.timestamp && (now - parsed.timestamp < maxAgeMs)) {
          return true;
        }
      }
    } catch (e) {
      // LocalStorage might be disabled or private mode
    }

    // 2. Fallback: Check Cookie
    const match = document.cookie.match(new RegExp('(^|;\\s*)' + STORAGE_KEY + '=([^;]*)'));
    if (match && match[2] === 'true') {
      return true;
    }

    return false;
  }

  function showModal(modal, focusTarget) {
    modal.style.display = 'flex';
    modal.classList.add('is-visible');
    document.documentElement.classList.add('age-gate-locked');
    document.body.classList.add('age-gate-locked');

    if (focusTarget) {
      requestAnimationFrame(function () {
        focusTarget.focus();
      });
    }
  }

  function grantAccess(modal, expireDays) {
    const maxAgeSec = expireDays * 24 * 60 * 60;
    const data = {
      verified: true,
      timestamp: Date.now()
    };

    // Store in localStorage
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}

    // Store in Cookie as resilient fallback
    document.cookie = `${STORAGE_KEY}=true; max-age=${maxAgeSec}; path=/; SameSite=Lax`;

    // Exit animation
    modal.classList.add('is-closing');
    modal.classList.remove('is-visible');

    setTimeout(function () {
      modal.style.display = 'none';
      document.documentElement.classList.add('age-gate-dismissed');
      document.documentElement.classList.remove('age-gate-locked');
      document.body.classList.remove('age-gate-locked');
    }, 260);
  }

  function denyAccess(redirectUrl) {
    // Underage visitor -> Redirect away immediately
    window.location.replace(redirectUrl);
  }

  function trapFocus(modal) {
    const focusableElementsSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;

      const focusables = modal.querySelectorAll(focusableElementsSelector);
      if (focusables.length === 0) return;

      const firstElement = focusables[0];
      const lastElement = focusables[focusables.length - 1];

      if (e.shiftKey) {
        // Shift + Tab -> reverse
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab -> forward
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });
  }

  // Self-execute upon DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAgeGate);
  } else {
    initAgeGate();
  }
})();
