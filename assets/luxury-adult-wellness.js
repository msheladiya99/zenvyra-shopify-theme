/**
 * LUXURY ADULT WELLNESS & SEX TOY PRODUCT PAGE JAVASCRIPT
 * Handles Gallery Zoom, Variant Switcher, Quantity, Cart Integration,
 * Sticky Mobile Bar, Lightbox, and Accordion
 */

(function () {
  'use strict';

  function initLuxuryProduct() {
    const section = document.querySelector('.law-product-section');
    if (!section) return;

    // Elements
    const mainImgContainer = section.querySelector('.law-main-image-container');
    const mainImg = section.querySelector('#LawMainImage');
    const thumbnails = section.querySelectorAll('.law-thumbnail-btn');
    const dots = section.querySelectorAll('.law-dot');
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
    const savingsTextEl = section.querySelector('#LawSavingsText');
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
    function setActiveImage(index, src, fullSrc) {
      if (!mainImg) return;
      mainImg.style.opacity = '0.35';
      setTimeout(() => {
        mainImg.src = src;
        mainImg.dataset.fullSrc = fullSrc || src;
        mainImg.style.opacity = '1';
      }, 150);

      thumbnails.forEach((t, i) => {
        t.classList.toggle('active', i === index);
      });
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === index);
      });
    }

    thumbnails.forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const src = btn.getAttribute('data-image-src');
        const fullSrc = btn.getAttribute('data-full-src');
        setActiveImage(index, src, fullSrc);
      });
    });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        const thumb = thumbnails[index];
        if (thumb) {
          const src = thumb.getAttribute('data-image-src');
          const fullSrc = thumb.getAttribute('data-full-src');
          setActiveImage(index, src, fullSrc);
        }
      });
    });

    // --- 2. GALLERY: DESKTOP HOVER ZOOM ---
    if (mainImgContainer && mainImg) {
      let isZoomed = false;

      mainImgContainer.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 1024) return;
        const rect = mainImgContainer.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        mainImg.style.transformOrigin = `${x}% ${y}%`;
        if (!isZoomed) {
          mainImgContainer.classList.add('is-zoomed');
          isZoomed = true;
        }
      });

      mainImgContainer.addEventListener('mouseleave', () => {
        if (window.innerWidth < 1024) return;
        mainImgContainer.classList.remove('is-zoomed');
        mainImg.style.transformOrigin = 'center center';
        isZoomed = false;
      });
    }

    // --- 3. GALLERY: LIGHTBOX ---
    if (openLightboxBtn && lightboxModal && lightboxImg) {
      openLightboxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        lightboxImg.src = mainImg.dataset.fullSrc || mainImg.src;
        lightboxModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });

      const closeLightbox = () => {
        lightboxModal.classList.remove('is-open');
        document.body.style.overflow = '';
      };

      if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('is-open')) closeLightbox();
      });
    }

    // --- 4. TOUCH SWIPE FOR MOBILE GALLERY ---
    if (mainImgContainer) {
      let touchStartX = 0;
      let touchEndX = 0;

      mainImgContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      mainImgContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      }, { passive: true });

      function handleSwipe() {
        const threshold = 40;
        const currentIndex = Array.from(thumbnails).findIndex((t) => t.classList.contains('active'));
        if (currentIndex === -1) return;

        if (touchStartX - touchEndX > threshold) {
          // Swipe left -> Next
          const nextIndex = (currentIndex + 1) % thumbnails.length;
          const nextThumb = thumbnails[nextIndex];
          if (nextThumb) setActiveImage(nextIndex, nextThumb.dataset.imageSrc, nextThumb.dataset.fullSrc);
        } else if (touchEndX - touchStartX > threshold) {
          // Swipe right -> Prev
          const prevIndex = (currentIndex - 1 + thumbnails.length) % thumbnails.length;
          const prevThumb = thumbnails[prevIndex];
          if (prevThumb) setActiveImage(prevIndex, prevThumb.dataset.imageSrc, prevThumb.dataset.fullSrc);
        }
      }
    }

    // --- 5. QUANTITY SELECTOR ---
    if (qtyInput && qtyMinusBtn && qtyPlusBtn) {
      qtyMinusBtn.addEventListener('click', () => {
        let val = parseInt(qtyInput.value, 10) || 1;
        if (val > 1) {
          qtyInput.value = val - 1;
        }
      });
      qtyPlusBtn.addEventListener('click', () => {
        let val = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = val + 1;
      });
      qtyInput.addEventListener('change', () => {
        let val = parseInt(qtyInput.value, 10);
        if (isNaN(val) || val < 1) qtyInput.value = 1;
      });
    }

    // --- 6. DYNAMIC VARIANT SELECTION ---
    variantButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const variantId = btn.getAttribute('data-variant-id');
        const variantTitle = btn.getAttribute('data-variant-title');

        variantButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        if (variantIdInput) variantIdInput.value = variantId;
        if (selectedVariantNameSpan) selectedVariantNameSpan.textContent = variantTitle;

        // Find variant data
        const variant = variantsData.find((v) => String(v.id) === String(variantId));
        if (variant) {
          updateVariantUI(variant);
        }

        // Update URL
        if (window.history && window.history.replaceState) {
          const newUrl = window.location.pathname + '?variant=' + variantId;
          window.history.replaceState({ path: newUrl }, '', newUrl);
        }
      });
    });

    function formatMoney(cents) {
      const formatted = (cents / 100).toFixed(2);
      // Check currency symbol or default to ₹
      return '₹' + formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function updateVariantUI(variant) {
      // Prices
      if (currentPriceEl) currentPriceEl.textContent = formatMoney(variant.price);
      if (stickyPriceEl) stickyPriceEl.textContent = formatMoney(variant.price);

      if (variant.compare_at_price && variant.compare_at_price > variant.price) {
        if (comparePriceEl) {
          comparePriceEl.textContent = formatMoney(variant.compare_at_price);
          comparePriceEl.style.display = 'inline-block';
        }
        const discountPct = Math.round(((variant.compare_at_price - variant.price) / variant.compare_at_price) * 100);
        if (discountBadgeEl) {
          discountBadgeEl.textContent = `SAVE ${discountPct}%`;
          discountBadgeEl.style.display = 'inline-block';
        }
        if (savingsTextEl) {
          savingsTextEl.textContent = `You save ${formatMoney(variant.compare_at_price - variant.price)}`;
          savingsTextEl.style.display = 'block';
        }
      } else {
        if (comparePriceEl) comparePriceEl.style.display = 'none';
        if (discountBadgeEl) discountBadgeEl.style.display = 'none';
        if (savingsTextEl) savingsTextEl.style.display = 'none';
      }

      // Availability
      if (variant.available) {
        if (addToCartBtn) {
          addToCartBtn.disabled = false;
          addToCartBtn.querySelector('.law-btn-text').textContent = 'ADD TO CART';
        }
        if (buyNowBtn) buyNowBtn.disabled = false;
        if (stickyAddToCartBtn) {
          stickyAddToCartBtn.disabled = false;
          stickyAddToCartBtn.textContent = 'ADD TO CART';
        }
        if (stockStatusEl) {
          stockStatusEl.innerHTML = '<span class="law-pulse-dot"></span> In Stock • Ready for Discreet Dispatch';
          stockStatusEl.style.color = '#10B981';
        }
      } else {
        if (addToCartBtn) {
          addToCartBtn.disabled = true;
          addToCartBtn.querySelector('.law-btn-text').textContent = 'SOLD OUT';
        }
        if (buyNowBtn) buyNowBtn.disabled = true;
        if (stickyAddToCartBtn) {
          stickyAddToCartBtn.disabled = true;
          stickyAddToCartBtn.textContent = 'SOLD OUT';
        }
        if (stockStatusEl) {
          stockStatusEl.innerHTML = 'Out of Stock • Notify When Available';
          stockStatusEl.style.color = '#EF4444';
        }
      }

      // Featured image switch if attached
      if (variant.featured_image && variant.featured_image.src) {
        const matchingThumb = Array.from(thumbnails).find((t) => t.dataset.imageSrc.includes(variant.featured_image.src.split('?')[0]));
        if (matchingThumb) {
          matchingThumb.click();
        }
      }
    }

    // --- 7. AJAX ADD TO CART ---
    function handleAddToCart(btnElement) {
      if (!productForm) return;
      const variantId = variantIdInput ? variantIdInput.value : '';
      const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;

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
        .then((response) => response.json())
        .then((lineItem) => {
          if (btnElement) btnElement.classList.remove('is-loading');

          // Trigger Theme miniCart drawer if available
          if (window.theme && window.theme.miniCart) {
            if (typeof window.theme.miniCart.updateElements === 'function') window.theme.miniCart.updateElements();
            if (typeof window.theme.miniCart.generateCart === 'function') window.theme.miniCart.generateCart();
          }

          // Show luxury toast notification
          showDiscreetToast(lineItem.product_title || 'Item added to discreet cart!');
        })
        .catch((err) => {
          console.error('Cart add error', err);
          if (btnElement) btnElement.classList.remove('is-loading');
          alert('Could not add item to cart. Please try again.');
        });
    }

    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        handleAddToCart(addToCartBtn);
      });
    }

    if (stickyAddToCartBtn) {
      stickyAddToCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        handleAddToCart(stickyAddToCartBtn);
      });
    }

    // --- 8. BUY NOW (DIRECT CHECKOUT) ---
    if (buyNowBtn) {
      buyNowBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const variantId = variantIdInput ? variantIdInput.value : '';
        const quantity = qtyInput ? parseInt(qtyInput.value, 10) || 1 : 1;
        if (!variantId) return;

        buyNowBtn.textContent = 'REDIRECTING TO SECURE CHECKOUT...';
        buyNowBtn.style.opacity = '0.7';

        // Direct checkout redirect
        window.location.href = `/cart/${variantId}:${quantity}?checkout`;
      });
    }

    // --- 9. STICKY MOBILE BAR OBSERVER ---
    if (stickyBar && addToCartBtn) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            // When main Add to Cart is visible, hide sticky bar; when scrolled past, show it
            if (entry.isIntersecting) {
              stickyBar.classList.remove('is-visible');
            } else if (entry.boundingClientRect.top < 0) {
              stickyBar.classList.add('is-visible');
            }
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(addToCartBtn);
    }

    // --- 10. LUXURY ACCORDION ---
    const accordionHeaders = document.querySelectorAll('.law-accordion-header');
    accordionHeaders.forEach((header) => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        const content = item.querySelector('.law-accordion-content');
        const isActive = item.classList.contains('active');

        // Optional: close other accordions
        document.querySelectorAll('.law-accordion-item').forEach((otherItem) => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherContent = otherItem.querySelector('.law-accordion-content');
            if (otherContent) otherContent.style.maxHeight = null;
          }
        });

        if (isActive) {
          item.classList.remove('active');
          content.style.maxHeight = null;
        } else {
          item.classList.add('active');
          content.style.maxHeight = content.scrollHeight + 'px';
        }
      });
    });

    // Auto-open first accordion item if present
    const firstAccordion = document.querySelector('.law-accordion-item');
    if (firstAccordion) {
      const firstContent = firstAccordion.querySelector('.law-accordion-content');
      firstAccordion.classList.add('active');
      if (firstContent) firstContent.style.maxHeight = firstContent.scrollHeight + 'px';
    }

    // --- 11. LUXURY TOAST NOTIFICATION ---
    function showDiscreetToast(message) {
      let toast = document.getElementById('LawDiscreetToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'LawDiscreetToast';
        toast.style.cssText = `
          position: fixed;
          top: 24px;
          right: 24px;
          background: #19191F;
          border: 1px solid #FF2D96;
          box-shadow: 0 14px 40px rgba(0,0,0,0.7), 0 0 20px rgba(255,45,150,0.3);
          border-radius: 12px;
          padding: 16px 22px;
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 700;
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
        <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#FF2D96;color:#FFF;font-size:12px;">✓</span>
        <div>
          <div style="font-size:11px;color:#FF2D96;text-transform:uppercase;letter-spacing:0.08em;font-weight:800;">Discreet Order</div>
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
      }, 3500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLuxuryProduct);
  } else {
    initLuxuryProduct();
  }
})();
