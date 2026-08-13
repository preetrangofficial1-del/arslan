(function () {
  'use strict';

  function formatMoney(cents, format) {
    if (typeof cents === 'string') cents = cents.replace('.', '');
    var value = '';
    var placeholderRegex = /\{\{\s*(\w+)\s*\}\}/;
    var defaultFormat = '${{amount}}';

    function formatWithDelimiters(number, precision, thousands, decimal) {
      precision = precision === undefined ? 2 : precision;
      thousands = thousands === undefined ? ',' : thousands;
      decimal = decimal === undefined ? '.' : decimal;
      number = (number / 100).toFixed(precision);
      var parts = number.split('.');
      var dollars = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1' + thousands);
      var centsPart = parts[1] ? decimal + parts[1] : '';
      return dollars + centsPart;
    }

    var match = (format || defaultFormat).match(placeholderRegex);
    var key = match ? match[1] : 'amount';

    switch (key) {
      case 'amount_no_decimals':
        value = formatWithDelimiters(cents, 0);
        break;
      case 'amount_with_comma_separator':
        value = formatWithDelimiters(cents, 2, '.', ',');
        break;
      case 'amount_no_decimals_with_comma_separator':
        value = formatWithDelimiters(cents, 0, '.', ',');
        break;
      default:
        value = formatWithDelimiters(cents);
    }

    return (format || defaultFormat).replace(placeholderRegex, value);
  }

  function initLandingPage(root) {
    if (!root || root.dataset.lpInitialized) return;
    root.dataset.lpInitialized = 'true';

    var buyBox = root.querySelector('[data-buy-box]');
    var productJsonEl = root.querySelector('[data-product-json]');
    var moneyFormatEl = root.querySelector('[data-money-format]');
    var cartBehavior = root.dataset.cartBehavior || 'inline';

    initCountdown(root);

    if (buyBox && productJsonEl) {
      initBuyBox(root, buyBox, JSON.parse(productJsonEl.textContent), moneyFormatEl ? JSON.parse(moneyFormatEl.textContent) : '${{amount}}', cartBehavior);
      initStickyBar(root, buyBox);
    }
  }

  function initCountdown(root) {
    var el = root.querySelector('[data-countdown]');
    if (!el) return;
    var timerEl = el.querySelector('[data-countdown-timer]');
    var minutes = parseInt(el.dataset.minutes, 10) || 15;
    var storageKey = 'lp-countdown-' + root.dataset.sectionId;
    var endTime = parseInt(sessionStorage.getItem(storageKey), 10);

    if (!endTime || endTime < Date.now()) {
      endTime = Date.now() + minutes * 60 * 1000;
      sessionStorage.setItem(storageKey, String(endTime));
    }

    function tick() {
      var remaining = endTime - Date.now();
      if (remaining <= 0) {
        timerEl.textContent = '00:00:00';
        clearInterval(interval);
        return;
      }
      var h = Math.floor(remaining / 3600000);
      var m = Math.floor((remaining % 3600000) / 60000);
      var s = Math.floor((remaining % 60000) / 1000);
      timerEl.textContent = [h, m, s].map(function (n) {
        return String(n).padStart(2, '0');
      }).join(':');
    }

    tick();
    var interval = setInterval(tick, 1000);
  }

  function initBuyBox(root, buyBox, product, moneyFormat, cartBehavior) {
    var variants = product.variants || [];
    var selectedVariant = variants.find(function (v) { return v.available; }) || variants[0];

    var optionGroups = Array.prototype.slice.call(buyBox.querySelectorAll('[data-option-index]'));
    var qtyInput = buyBox.querySelector('[data-qty-input]');
    var qtyMinus = buyBox.querySelector('[data-qty-minus]');
    var qtyPlus = buyBox.querySelector('[data-qty-plus]');
    var addToCartBtn = buyBox.querySelector('[data-add-to-cart]');
    var buyNowBtns = root.querySelectorAll('[data-buy-now]');
    var statusEl = buyBox.querySelector('[data-status]');
    var priceEls = root.querySelectorAll('[data-price]');
    var comparePriceEl = buyBox.querySelector('[data-compare-price]');
    var discountBadgeEl = buyBox.querySelector('[data-discount-badge]');
    var availabilityEl = buyBox.querySelector('[data-availability]');
    var variantImageEl = buyBox.querySelector('[data-variant-image]');
    var thumbs = buyBox.querySelectorAll('[data-thumb]');

    function findVariantForSelection() {
      var selected = optionGroups.map(function (group) {
        var active = group.querySelector('.is-selected');
        return active ? active.dataset.optionValue : null;
      });
      if (selected.length === 0) return selectedVariant;
      return variants.find(function (v) {
        return v.options.every(function (opt, idx) {
          return selected[idx] === null || opt === selected[idx];
        });
      });
    }

    function updateUI(variant) {
      if (!variant) return;
      selectedVariant = variant;

      priceEls.forEach(function (el) {
        el.textContent = formatMoney(variant.price, moneyFormat);
      });

      if (comparePriceEl) {
        var hasCompare = variant.compare_at_price && variant.compare_at_price > variant.price;
        comparePriceEl.hidden = !hasCompare;
        if (hasCompare) {
          comparePriceEl.textContent = formatMoney(variant.compare_at_price, moneyFormat);
          if (discountBadgeEl) {
            var pct = Math.round(((variant.compare_at_price - variant.price) / variant.compare_at_price) * 100);
            discountBadgeEl.textContent = '-' + pct + '%';
            discountBadgeEl.hidden = false;
          }
        } else if (discountBadgeEl) {
          discountBadgeEl.hidden = true;
        }
      }

      if (availabilityEl) availabilityEl.hidden = variant.available;

      [addToCartBtn].concat(Array.prototype.slice.call(buyNowBtns)).forEach(function (btn) {
        if (btn) btn.disabled = !variant.available;
      });

      if (variantImageEl && variant.featured_image && variant.featured_image.src) {
        variantImageEl.src = variant.featured_image.src;
      }
    }

    optionGroups.forEach(function (group) {
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-option-value]');
        if (!btn) return;
        group.querySelectorAll('[data-option-value]').forEach(function (b) {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
        updateUI(findVariantForSelection());
      });
    });

    if (qtyMinus && qtyPlus && qtyInput) {
      qtyMinus.addEventListener('click', function () {
        qtyInput.value = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
      });
      qtyPlus.addEventListener('click', function () {
        qtyInput.value = (parseInt(qtyInput.value, 10) || 1) + 1;
      });
      qtyInput.addEventListener('change', function () {
        var val = parseInt(qtyInput.value, 10);
        qtyInput.value = val > 0 ? val : 1;
      });
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        thumbs.forEach(function (t) { t.classList.remove('is-active'); });
        thumb.classList.add('is-active');
        if (variantImageEl) variantImageEl.src = thumb.dataset.fullSrc;
      });
    });

    function setStatus(message, type) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.remove('is-success', 'is-error');
      if (type) statusEl.classList.add(type);
    }

    function setLoading(isLoading) {
      [addToCartBtn].concat(Array.prototype.slice.call(buyNowBtns)).forEach(function (btn) {
        if (btn) btn.classList.toggle('is-loading', isLoading);
      });
    }

    function refreshCartCount() {
      return fetch('/cart.js', { headers: { Accept: 'application/json' } })
        .then(function (res) { return res.json(); })
        .then(function (cart) {
          document.querySelectorAll('[data-cart-count]').forEach(function (el) {
            el.textContent = cart.item_count;
          });
          document.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart: cart } }));
          return cart;
        })
        .catch(function () {});
    }

    function addToCart(redirectToCheckout) {
      if (!selectedVariant || !selectedVariant.available) {
        setStatus('This option is currently out of stock.', 'is-error');
        return;
      }
      var quantity = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;

      setLoading(true);
      setStatus('');

      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: [{ id: selectedVariant.id, quantity: quantity }] })
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) {
              throw new Error(data.description || data.message || 'Something went wrong. Please try again.');
            }
            return data;
          });
        })
        .then(function (data) {
          return refreshCartCount().then(function () { return data; });
        })
        .then(function (data) {
          if (redirectToCheckout) {
            window.location.href = '/checkout';
            return;
          }
          if (cartBehavior === 'redirect_cart') {
            window.location.href = '/cart';
            return;
          }
          setStatus((data.product_title || product.title) + ' added to cart.', 'is-success');
        })
        .catch(function (err) {
          setStatus(err.message, 'is-error');
        })
        .finally(function () {
          setLoading(false);
        });
    }

    if (addToCartBtn) {
      addToCartBtn.addEventListener('click', function () { addToCart(false); });
    }
    buyNowBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { addToCart(true); });
    });

    updateUI(selectedVariant);
  }

  function initStickyBar(root, buyBox) {
    var bar = root.querySelector('[data-sticky-bar]');
    if (!bar || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          bar.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
          bar.hidden = false;
        });
      },
      { threshold: 0 }
    );
    observer.observe(buyBox);
  }

  function initAll() {
    document.querySelectorAll('[data-landing-page]').forEach(initLandingPage);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  document.addEventListener('shopify:section:load', function (e) {
    var root = e.target.querySelector('[data-landing-page]');
    if (root) initLandingPage(root);
  });
})();
