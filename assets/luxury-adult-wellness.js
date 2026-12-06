/**
 * LUXURY ADULT WELLNESS PRODUCT PAGE JAVASCRIPT
 * Handles Gallery Switching, Lightbox Zoom, Touch Swipe, Variant Switcher,
 * Quantity, AJAX Cart Integration, Sticky Mobile Bar, and Accordions
 */

(function () {
  'use strict';

  function initLuxuryProduct() {
    const section = document.querySelector('.law-product-section');
    if (!section) return;

    // Gallery Elements
    const mainImgContainer = section.querySelector('.law-main-image-container');
    const mainImg = section.querySelector('#LawMainImage');
    const thumbnails = section.querySelectorAll('.law-thumbnail-btn');
    const galleryCounter = section.querySelector('#LawGalleryCounter');
    const lightboxModal = document.getElementById('LawLightboxModal');
    const lightboxImg = document.getElementById('LawLightboxImg');
    const openLightboxBtn = section.querySelector('#LawOpenLightbox');
    const closeLightboxBtn = document.getElementById('LawCloseLightbox');

    // Variants & Form
    const productForm = section.querySelector('#LawProductForm');
    const variantButtons = section.querySelectorAll('.law-variant-btn');
    const variantIdInput = section.querySelector('#LawVariantIdInput');
    const selectedVariantNameSpan = section.querySelector('#LawSelectedVariantName');
    const currentPriceEl = section.querySelector('#LawCurrentPrice');
    const comparePriceEl = section.querySelector('#LawComparePrice');
    const discountBadgeEl = section.querySelector('#LawDiscountBadge');
    const shippingDiscountEl = section.querySelector('#LawShippingDiscount');
    const stockStatusEl = section.querySelector('#LawStockStatus');
    const addToCartBtn = section.querySelector('#LawAddToCartBtn');
    const buyNowBtn = section.querySelector('#LawBuyNowBtn');

    // Quantity
    const qtyInput = section.querySelector('#LawQuantityInput');
    const qtyMinusBtn = section.querySelector('#LawQtyMinus');
    const qtyPlusBtn = section.querySelector('#LawQtyPlus');

    // Sticky Mobile Bar
    const stickyBar = document.getElementById('LawStickyMobileBar');
    const stickyAddToCartBtn = document.getElementById('LawStickyAddToCartBtn');
    const stickyPriceEl = document.getElementById('LawStickyPrice');

    // Variants Data
    const variantsDataEl = document.getElementById('LawVariantsJson');
    let variantsData = [];
    if (variantsDataEl) {
      try {
        variantsData = JSON.parse(variantsDataEl.textContent);
      } catch (e) {
        console.error('Error parsing variants JSON', e);
      }
    }

    // --- 1. GALLERY: SWITCH IMAGES ---
    const mainViewport = section.querySelector('.law-main-viewport');
    if (mainViewport) {
      mainViewport.style.maxWidth = '';
    }

    function setActiveImage(index, src, fullSrc) {
      if (!mainImg || !src) return;
      mainImg.style.opacity = '0.35';
      setTimeout(() => {
        mainImg.src = src;
        mainImg.dataset.fullSrc = fullSrc || src;
        mainImg.style.opacity = '1';
      }, 120);

      thumbnails.forEach((t, i) => {
        const isActive = i === index;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        if (isActive) {
          t.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        }
      });

      if (galleryCounter && thumbnails.length > 0) {
        galleryCounter.textContent = `${index + 1} / ${thumbnails.length}`;
      }
    }

    thumbnails.forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveImage(index, btn.getAttribute('data-image-src'), btn.getAttribute('data-full-src'));
      });
    });

    // --- 2. GALLERY: ACCESSIBLE LIGHTBOX ZOOM ---
    let lastFocusedBeforeLightbox = null;

    function openLightbox() {
      if (!lightboxModal || !lightboxImg || !mainImg) return;
      lastFocusedBeforeLightbox = document.activeElement;
      lightboxImg.src = mainImg.dataset.fullSrc || mainImg.src;
      lightboxModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      syncStickyVisibility();
      if (closeLightboxBtn) closeLightboxBtn.focus();
    }

    function closeLightbox() {
      if (!lightboxModal) return;
      lightboxModal.classList.remove('is-open');
      document.body.style.overflow = '';
      syncStickyVisibility();
      if (lastFocusedBeforeLightbox && typeof lastFocusedBeforeLightbox.focus === 'function') {
        lastFocusedBeforeLightbox.focus();
      }
    }

    if (openLightboxBtn) {
      openLightboxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openLightbox();
      });
    }

    if (mainImgContainer) {
      mainImgContainer.addEventListener('click', () => {
        openLightbox();
      });
      mainImgContainer.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox();
        }
      });
    }

    if (lightboxModal) {
      if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('is-open')) closeLightbox();
      });
    }

    // --- 3. TOUCH SWIPE FOR MOBILE/TABLET GALLERY (preserves vertical scroll) ---
    if (mainImgContainer && thumbnails.length > 1) {
      let touchStartX = 0;
      let touchStartY = 0;

      mainImgContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });

      mainImgContainer.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;

        const currentIndex = Array.from(thumbnails).findIndex((t) => t.classList.contains('active'));
        if (currentIndex === -1) return;

        const nextIndex = dx < 0
          ? (currentIndex + 1) % thumbnails.length
          : (currentIndex - 1 + thumbnails.length) % thumbnails.length;
        const targetThumb = thumbnails[nextIndex];
        if (targetThumb) {
          setActiveImage(nextIndex, targetThumb.dataset.imageSrc, targetThumb.dataset.fullSrc);
        }
      }, { passive: true });
    }

    // --- 4. QUANTITY SELECTOR ---
    if (qtyInput && qtyMinusBtn && qtyPlusBtn) {
      qtyMinusBtn.addEventListener('click', () => {
        const val = parseInt(qtyInput.value, 10) || 1;
        if (val > 1) qtyInput.value = val - 1;
      });
      qtyPlusBtn.addEventListener('click', () => {
        const val = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = val + 1;
      });
      qtyInput.addEventListener('change', () => {
        const val = parseInt(qtyInput.value, 10);
        if (isNaN(val) || val < 1) qtyInput.value = 1;
      });
    }

    // --- 5. DYNAMIC VARIANT SELECTION ---
    variantButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const variantId = btn.getAttribute('data-variant-id');
        const variantTitle = btn.getAttribute('data-variant-title');

        variantButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        if (variantIdInput) variantIdInput.value = variantId;
        if (selectedVariantNameSpan) selectedVariantNameSpan.textContent = variantTitle;

        const variant = variantsData.find((v) => String(v.id) === String(variantId));
        if (variant) updateVariantUI(variant);

        if (window.history && window.history.replaceState) {
          const newUrl = window.location.pathname + '?variant=' + variantId;
          window.history.replaceState({ path: newUrl }, '', newUrl);
        }
      });
    });

    function formatMoney(cents) {
      if (window.Shopify && typeof window.Shopify.formatMoney === 'function') {
        return window.Shopify.formatMoney(cents);
      }
      const formatted = (cents / 100).toFixed(2);
      return 'Rs. ' + formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function updateVariantUI(variant) {
      if (currentPriceEl) currentPriceEl.textContent = formatMoney(variant.price);
      if (stickyPriceEl) stickyPriceEl.textContent = formatMoney(variant.price);

      if (variant.compare_at_price && variant.compare_at_price > variant.price) {
        if (comparePriceEl) {
          comparePriceEl.textContent = formatMoney(variant.compare_at_price);
          comparePriceEl.style.display = 'inline-block';
        }
        const discountPct = Math.round(((variant.compare_at_price - variant.price) / variant.compare_at_price) * 100);
        if (discountBadgeEl) {
          discountBadgeEl.textContent = `Save ${discountPct}%`;
          discountBadgeEl.style.display = 'inline-block';
        }
        if (shippingDiscountEl) {
          shippingDiscountEl.textContent = `Save ${discountPct}%`;
        }
      } else {
        if (comparePriceEl) comparePriceEl.style.display = 'none';
        if (discountBadgeEl) discountBadgeEl.style.display = 'none';
        if (shippingDiscountEl) shippingDiscountEl.textContent = 'Free Shipping';
      }

      if (variant.available) {
        if (addToCartBtn) {
          addToCartBtn.disabled = false;
          const txt = addToCartBtn.querySelector('.law-btn-text');
          if (txt) txt.textContent = 'Add to Cart';
        }
        if (buyNowBtn) {
          buyNowBtn.disabled = false;
          const bTxt = buyNowBtn.querySelector('.law-btn-text');
          if (bTxt) bTxt.textContent = 'Buy Now';
          else buyNowBtn.textContent = 'Buy Now';
        }
        if (stickyAddToCartBtn) {
          stickyAddToCartBtn.disabled = false;
          stickyAddToCartBtn.textContent = 'Add to Cart';
        }
        if (stockStatusEl) {
          stockStatusEl.classList.remove('is-sold-out');
          stockStatusEl.innerHTML = '<span class="law-pulse-dot" aria-hidden="true"></span><span>In Stock</span>';
        }
      } else {
        if (addToCartBtn) {
          addToCartBtn.disabled = true;
          const txt = addToCartBtn.querySelector('.law-btn-text');
          if (txt) txt.textContent = 'Sold Out';
        }
        if (buyNowBtn) {
          buyNowBtn.disabled = true;
          const bTxt = buyNowBtn.querySelector('.law-btn-text');
          if (bTxt) bTxt.textContent = 'Unavailable';
          else buyNowBtn.textContent = 'Unavailable';
        }
        if (stickyAddToCartBtn) {
          stickyAddToCartBtn.disabled = true;
          stickyAddToCartBtn.textContent = 'Sold Out';
        }
        if (stockStatusEl) {
          stockStatusEl.classList.add('is-sold-out');
          stockStatusEl.innerHTML = '<span>Out of stock</span>';
        }
      }

      if (variant.featured_image && variant.featured_image.src) {
        const cleanSrc = variant.featured_image.src.split('?')[0];
        const idx = Array.from(thumbnails).findIndex((t) => (t.dataset.imageSrc || '').includes(cleanSrc));
        if (idx >= 0) {
          const t = thumbnails[idx];
          setActiveImage(idx, t.dataset.imageSrc, t.dataset.fullSrc);
        }
      }
    }

    // --- 6. AJAX ADD TO CART ---
    function addVariantToCart(variantId, quantity, btnElement, titleOverride) {
      if (!variantId) return;
      if (btnElement) btnElement.classList.add('is-loading');

      const formData = new FormData();
      formData.append('id', variantId);
      formData.append('quantity', quantity);

      fetch('/cart/add.js', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          Accept: 'application/json',
        },
        body: formData,
      })
        .then((response) => {
          if (!response.ok) throw new Error('Add to cart failed');
          return response.json();
        })
        .then((lineItem) => {
          if (btnElement) btnElement.classList.remove('is-loading');

          if (window.theme && window.theme.miniCart) {
            if (typeof window.theme.miniCart.updateElements === 'function') window.theme.miniCart.updateElements();
            if (typeof window.theme.miniCart.generateCart === 'function') window.theme.miniCart.generateCart();
          }

          showDiscreetToast(titleOverride || lineItem.product_title || 'Added to cart');
        })
        .catch((err) => {
          console.error('Cart add error', err);
          if (btnElement) btnElement.classList.remove('is-loading');
          showDiscreetToast('Could not add item to cart. Please try again.');
        });
    }

    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const variantId = variantIdInput ? variantIdInput.value : '';
        const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        addVariantToCart(variantId, quantity, addToCartBtn);
      });
    }

    if (stickyAddToCartBtn) {
      stickyAddToCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const variantId = variantIdInput ? variantIdInput.value : '';
        const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        addVariantToCart(variantId, quantity, stickyAddToCartBtn);
      });
    }

    // Related product quick-add buttons
    document.addEventListener('click', (e) => {
      const recBtn = e.target.closest('.js-law-rec-add');
      if (!recBtn) return;
      e.preventDefault();
      const vId = recBtn.getAttribute('data-variant-id');
      const title = recBtn.getAttribute('data-product-title');
      addVariantToCart(vId, 1, recBtn, title);
    });

    // --- 7. BUY NOW (DIRECT CHECKOUT) ---
    if (buyNowBtn) {
      buyNowBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const variantId = variantIdInput ? variantIdInput.value : '';
        const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        if (!variantId) return;

        buyNowBtn.textContent = 'Redirecting to checkout...';
        buyNowBtn.disabled = true;
        window.location.href = `/cart/${variantId}:${quantity}?checkout`;
      });
    }

    // --- 8. STICKY MOBILE BAR OBSERVER & OVERLAY GUARD ---
    let mainAddBtnScrolledAbove = false;

    function isAnyOverlayOpen() {
      const cartOpen = document.body.classList.contains('js-drawer-open')
        || document.body.classList.contains('drawer--is-open')
        || Boolean(document.querySelector('.mini-cart-content.active, .js-mini-cart-wrapper.active, #CartDrawer.is-open, .cardraw.active'));
      const galleryLightboxOpen = Boolean(lightboxModal && lightboxModal.classList.contains('is-open'));
      const reviewLightbox = document.getElementById('LawReviewPhotoLightbox');
      const reviewLightboxOpen = Boolean(reviewLightbox && reviewLightbox.style.display === 'flex');
      const ageGate = document.getElementById('ZenvyraAgeGate') || document.querySelector('.age-gate-modal, #AgeVerificationModal');
      const ageGateOpen = Boolean(ageGate && window.getComputedStyle(ageGate).display !== 'none' && window.getComputedStyle(ageGate).visibility !== 'hidden');

      return cartOpen || galleryLightboxOpen || reviewLightboxOpen || ageGateOpen;
    }

    function syncStickyVisibility() {
      if (!stickyBar) return;
      const shouldShow = mainAddBtnScrolledAbove && !isAnyOverlayOpen();
      stickyBar.classList.toggle('is-visible', shouldShow);
      stickyBar.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
    }

    if (stickyBar && addToCartBtn) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            mainAddBtnScrolledAbove = !entry.isIntersecting && entry.boundingClientRect.top < 0;
            syncStickyVisibility();
          });
        },
        { threshold: 0.05 }
      );
      observer.observe(addToCartBtn);

      const bodyObserver = new MutationObserver(() => syncStickyVisibility());
      bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
    }

    // --- 9. ACCESSIBLE ACCORDIONS & HERO COLLAPSIBLE CARDS ---
    const infoCardToggles = document.querySelectorAll('.law-info-card-toggle');
    infoCardToggles.forEach((toggle) => {
      toggle.addEventListener('click', () => {
        const card = toggle.closest('[data-law-card]');
        if (!card) return;
        const willOpen = !card.classList.contains('is-open');
        card.classList.toggle('is-open', willOpen);
        toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
    });

    const accordionHeaders = document.querySelectorAll('.law-accordion-header');
    accordionHeaders.forEach((header) => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        const content = item.querySelector('.law-accordion-content');
        const isActive = item.classList.contains('active');

        document.querySelectorAll('.law-accordion-item').forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherBtn = otherItem.querySelector('.law-accordion-header');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
            const otherContent = otherItem.querySelector('.law-accordion-content');
            if (otherContent) otherContent.style.maxHeight = null;
          }
        });

        if (isActive) {
          item.classList.remove('active');
          header.setAttribute('aria-expanded', 'false');
          if (content) content.style.maxHeight = null;
        } else {
          item.classList.add('active');
          header.setAttribute('aria-expanded', 'true');
          if (content) content.style.maxHeight = content.scrollHeight + 'px';
        }
      });
    });

    // --- 10. DISCREET TOAST NOTIFICATION ---
    function showDiscreetToast(message) {
      let toast = document.getElementById('LawDiscreetToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'LawDiscreetToast';
        toast.style.cssText = `
          position: fixed;
          top: 24px;
          right: 24px;
          background: #202029;
          border: 1px solid #ED0D82;
          box-shadow: 0 14px 40px rgba(0,0,0,0.65);
          border-radius: 12px;
          padding: 14px 20px;
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 600;
          z-index: 1000000;
          display: flex;
          align-items: center;
          gap: 12px;
          transform: translateY(-20px);
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
        `;
        document.body.appendChild(toast);
      }
      toast.innerHTML = `
        <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#ED0D82;color:#FFFFFF;font-size:12px;font-weight:700;">&#10003;</span>
        <div>
          <div style="font-size:11px;color:#ED0D82;text-transform:uppercase;letter-spacing:0.08em;font-weight:700;">Discreet Order</div>
          <div>${message}</div>
        </div>
      `;
      requestAnimationFrame(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
      });

      setTimeout(() => {
        toast.style.transform = 'translateY(-20px)';
        toast.style.opacity = '0';
      }, 3200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryProduct);
  } else {
    initLuxuryProduct();
  }
})();
