/**
 * KAISEL — Single-Product Mobile-First Storefront Logic
 * Vanilla JS, zero build step, works offline & in live hosting.
 */
(function () {
  'use strict';

  const cfg = window.KAISEL_CONFIG;
  if (!cfg) return;

  const { brand, product, payments } = cfg;
  const STORAGE_KEY_LAST_ORDER = 'kaisel_last_order_v1';

  const state = {
    activeSlide: 0,
    selectedSize: product.defaultSize || product.sizes[0],
    qty: 1,
    sizeUnit: 'in',
    checkoutStep: 1, // 1 = address, 2 = payment, 3 = confirmed
    paymentMethod: 'upi',
    selectedUpiApp: 'GPay',
    orderDraft: {
      name: '',
      phone: '',
      address: '',
      pincode: '',
      city: ''
    },
    lastOrder: loadLastOrder(),
    isProcessing: false,
    lightboxIndex: 0
  };

  /* ----------------------------------------------------------------
     DOM References
     ---------------------------------------------------------------- */
  const el = {
    brandWordmark: document.getElementById('brand-wordmark'),
    headerDropLabel: document.getElementById('header-drop-label'),
    openLastOrderBtn: document.getElementById('open-last-order-btn'),
    galleryTrack: document.getElementById('gallery-track'),
    galleryPrevBtn: document.getElementById('gallery-prev-btn'),
    galleryNextBtn: document.getElementById('gallery-next-btn'),
    galleryCounter: document.getElementById('gallery-counter'),
    galleryProgress: document.getElementById('gallery-progress'),
    galleryThumbs: document.getElementById('gallery-thumbs'),

    productEyebrow: document.getElementById('product-eyebrow'),
    productTitle: document.getElementById('product-title'),
    productPrice: document.getElementById('product-price'),
    productComparePrice: document.getElementById('product-compare-price'),
    productDesc: document.getElementById('product-desc'),
    productColorName: document.getElementById('product-color-name'),
    productColorLabel: document.getElementById('product-color-label'),
    productColorSwatch: document.getElementById('product-color-swatch'),

    selectedSizeLabel: document.getElementById('selected-size-label'),
    sizeGrid: document.getElementById('size-grid'),
    fitHint: document.getElementById('fit-hint'),
    qtyDecBtn: document.getElementById('qty-dec-btn'),
    qtyIncBtn: document.getElementById('qty-inc-btn'),
    qtyValue: document.getElementById('qty-value'),
    buyNowBtn: document.getElementById('buy-now-btn'),
    buyNowLabel: document.getElementById('buy-now-label'),
    accordionGroup: document.getElementById('accordion-group'),

    footerBrand: document.getElementById('footer-brand'),
    footerEmailLink: document.getElementById('footer-email-link'),
    footerCopy: document.getElementById('footer-copy'),
    footerSizeGuideBtn: document.getElementById('footer-size-guide-btn'),
    footerShippingBtn: document.getElementById('footer-shipping-btn'),
    footerReturnsBtn: document.getElementById('footer-returns-btn'),

    stickyBar: document.getElementById('sticky-bar'),
    stickyTitle: document.getElementById('sticky-title'),
    stickySub: document.getElementById('sticky-sub'),
    stickyBuyBtn: document.getElementById('sticky-buy-btn'),

    // Checkout Modal
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutTitle: document.getElementById('checkout-title'),
    checkoutBackBtn: document.getElementById('checkout-back-btn'),
    checkoutCloseBtn: document.getElementById('checkout-close-btn'),
    checkoutBody: document.getElementById('checkout-body'),
    checkoutFooter: document.getElementById('checkout-footer'),
    checkoutActionBtn: document.getElementById('checkout-action-btn'),
    secureFooterText: document.getElementById('secure-footer-text'),
    stepPills: [
      document.getElementById('step-pill-1'),
      document.getElementById('step-pill-2'),
      document.getElementById('step-pill-3')
    ],

    checkoutThumb: document.getElementById('checkout-thumb'),
    checkoutItemName: document.getElementById('checkout-item-name'),
    checkoutItemMeta: document.getElementById('checkout-item-meta'),
    checkoutItemPrice: document.getElementById('checkout-item-price'),

    orderForm: document.getElementById('order-form'),
    nameInput: document.getElementById('customer-name'),
    phoneInput: document.getElementById('customer-phone'),
    addressInput: document.getElementById('customer-address'),
    pincodeInput: document.getElementById('customer-pincode'),
    cityInput: document.getElementById('customer-city'),
    pincodeHint: document.getElementById('pincode-hint'),

    paymentStep: document.getElementById('payment-step'),
    demoPaymentNotice: document.getElementById('demo-payment-notice'),
    recapNamePhone: document.getElementById('recap-name-phone'),
    recapAddressPin: document.getElementById('recap-address-pin'),
    editAddressBtn: document.getElementById('edit-address-btn'),
    payMethods: document.getElementById('pay-methods'),
    upiIdInput: document.getElementById('upi-id-input'),
    cardNumInput: document.getElementById('card-num-input'),
    cardExpInput: document.getElementById('card-exp-input'),
    cardCvvInput: document.getElementById('card-cvv-input'),
    bankSelect: document.getElementById('bank-select'),
    breakdownItemLabel: document.getElementById('breakdown-item-label'),
    breakdownSubtotal: document.getElementById('breakdown-subtotal'),
    breakdownTotal: document.getElementById('breakdown-total'),

    confirmStep: document.getElementById('confirm-step'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmSub: document.getElementById('confirm-sub'),
    confirmOrderId: document.getElementById('confirm-order-id'),
    copyOrderIdBtn: document.getElementById('copy-order-id-btn'),
    confirmDetails: document.getElementById('confirm-details'),
    confirmDemoPill: document.getElementById('confirm-demo-pill'),
    whatsappOrderBtn: document.getElementById('whatsapp-order-btn'),
    continueShoppingBtn: document.getElementById('continue-shopping-btn'),

    // Size Guide
    openSizeGuideBtn: document.getElementById('open-size-guide-btn'),
    sizeGuideModal: document.getElementById('size-guide-modal'),
    sizeGuideCloseBtn: document.getElementById('size-guide-close-btn'),
    sizeGuideTbody: document.getElementById('size-guide-tbody'),
    sizeGuideNote: document.getElementById('size-guide-note'),
    unitInBtn: document.getElementById('unit-in-btn'),
    unitCmBtn: document.getElementById('unit-cm-btn'),

    // Lightbox
    lightbox: document.getElementById('lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
    lightboxPrevBtn: document.getElementById('lightbox-prev-btn'),
    lightboxNextBtn: document.getElementById('lightbox-next-btn'),

    toast: document.getElementById('toast')
  };

  /* ----------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------- */
  function formatMoney(amount) {
    return `${product.currency}${Number(amount).toLocaleString('en-IN')}`;
  }

  function getTotal() {
    return product.price * state.qty + (product.shippingFee || 0);
  }

  function hasLiveRazorpay() {
    return Boolean(payments.razorpayKeyId && payments.razorpayKeyId.trim().length > 0);
  }

  function loadLastOrder() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LAST_ORDER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLastOrder(order) {
    state.lastOrder = order;
    try {
      localStorage.setItem(STORAGE_KEY_LAST_ORDER, JSON.stringify(order));
    } catch {
      // Ignore storage quota issues
    }
    syncHeaderOrderDot();
  }

  function syncHeaderOrderDot() {
    if (state.lastOrder) {
      el.openLastOrderBtn.classList.add('has-order');
    } else {
      el.openLastOrderBtn.classList.remove('has-order');
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove('show');
    }, 2400);
  }

  function lockBodyScroll(locked) {
    document.body.classList.toggle('modal-open', locked);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ----------------------------------------------------------------
     Render Storefront
     ---------------------------------------------------------------- */
  function initCopy() {
    el.brandWordmark.textContent = brand.name;
    el.footerBrand.textContent = brand.name;
    el.productEyebrow.textContent = brand.eyebrow;
    el.productTitle.textContent = product.name;
    el.productPrice.textContent = formatMoney(product.price);
    if (product.compareAtPrice && product.compareAtPrice > product.price) {
      el.productComparePrice.textContent = formatMoney(product.compareAtPrice);
      el.productComparePrice.classList.remove('hidden');
    }
    el.productDesc.textContent = product.description;
    el.productColorName.textContent = product.colorName;
    el.productColorLabel.textContent = product.colorName;
    el.productColorSwatch.style.background = product.colorHex;
    el.stickyTitle.textContent = product.shortName;
    el.footerEmailLink.href = `mailto:${brand.supportEmail}`;
    el.footerCopy.textContent = `© ${brand.copyrightYear} ${brand.name}. All rights reserved.`;
    el.checkoutThumb.src = product.images[0].src;
    el.checkoutItemName.textContent = `${brand.name} ${product.name}`;

    if (hasLiveRazorpay()) {
      el.demoPaymentNotice.classList.add('hidden');
      el.secureFooterText.textContent = 'Secured by Razorpay · UPI, Cards & Netbanking';
    } else {
      el.secureFooterText.textContent = 'Preview online checkout · Razorpay ready';
    }
    syncHeaderOrderDot();
  }

  function renderGallery() {
    const imgs = product.images;
    el.galleryTrack.innerHTML = imgs
      .map(
        (img, i) => `
      <div class="gallery-slide">
        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" />
        <button type="button" class="gallery-zoom-trigger" data-zoom-index="${i}" aria-label="Zoom ${escapeHtml(img.label)} photo"></button>
      </div>`
      )
      .join('');

    el.galleryProgress.innerHTML = imgs
      .map((_, i) => `<span class="progress-seg${i === 0 ? ' active' : ''}" data-seg="${i}"></span>`)
      .join('');

    el.galleryThumbs.innerHTML = imgs
      .map(
        (img, i) => `
      <button type="button" class="thumb-btn${i === 0 ? ' active' : ''}" data-thumb="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="View ${escapeHtml(img.label)} photo">
        <img src="${escapeHtml(img.src)}" alt="" loading="lazy" />
      </button>`
      )
      .join('');

    el.galleryCounter.textContent = `1 / ${imgs.length}`;
  }

  function setActiveSlide(index, smooth = true) {
    const count = product.images.length;
    const target = ((index % count) + count) % count;
    state.activeSlide = target;
    const slideWidth = el.galleryTrack.clientWidth;
    el.galleryTrack.scrollTo({
      left: target * slideWidth,
      behavior: smooth ? 'smooth' : 'auto'
    });
    updateGalleryIndicators(target);
  }

  function updateGalleryIndicators(index) {
    state.activeSlide = index;
    el.galleryCounter.textContent = `${index + 1} / ${product.images.length}`;
    el.galleryProgress.querySelectorAll('.progress-seg').forEach((seg, i) => {
      seg.classList.toggle('active', i === index);
    });
    el.galleryThumbs.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      const isActive = i === index;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  }

  function renderSizes() {
    el.sizeGrid.innerHTML = product.sizes
      .map(
        (size) => `
      <button type="button"
        class="size-btn${size === state.selectedSize ? ' selected' : ''}"
        role="radio"
        aria-checked="${size === state.selectedSize ? 'true' : 'false'}"
        data-size="${escapeHtml(size)}"
        id="size-btn-${escapeHtml(size.toLowerCase())}">
        ${escapeHtml(size)}
      </button>`
      )
      .join('');
    syncSelectionUI();
  }

  function syncSelectionUI() {
    const total = getTotal();
    el.selectedSizeLabel.textContent = state.selectedSize;
    el.qtyValue.textContent = String(state.qty);
    el.qtyDecBtn.disabled = state.qty <= 1;
    el.qtyIncBtn.disabled = state.qty >= product.maxQuantity;

    el.buyNowLabel.textContent = `Buy Now — ${formatMoney(total)}`;
    el.stickySub.textContent = `Size ${state.selectedSize} · Qty ${state.qty} · ${formatMoney(total)}`;
    el.checkoutItemMeta.textContent = `${product.colorName} · Size ${state.selectedSize} · Qty ${state.qty}`;
    el.checkoutItemPrice.textContent = formatMoney(total);
    el.breakdownItemLabel.textContent = `${product.shortName} (${state.selectedSize} × ${state.qty})`;
    el.breakdownSubtotal.textContent = formatMoney(total);
    el.breakdownTotal.textContent = formatMoney(total);

    el.sizeGrid.querySelectorAll('.size-btn').forEach((btn) => {
      const active = btn.dataset.size === state.selectedSize;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-checked', String(active));
    });

    renderSizeGuideRows();
  }

  function renderAccordions() {
    el.accordionGroup.innerHTML = product.details
      .map(
        (sec, i) => `
      <div class="accordion-item">
        <button type="button" class="accordion-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="acc-panel-${i}" id="acc-trigger-${i}">
          <span>${escapeHtml(sec.title)}</span>
          <span class="accordion-icon" aria-hidden="true"></span>
        </button>
        <div class="accordion-panel" id="acc-panel-${i}" role="region" aria-labelledby="acc-trigger-${i}">
          <div class="accordion-content">
            <ul>
              ${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>`
      )
      .join('');

    // Open first accordion cleanly
    const firstPanel = document.getElementById('acc-panel-0');
    if (firstPanel) {
      firstPanel.style.maxHeight = `${firstPanel.scrollHeight}px`;
    }
  }

  function toggleAccordion(trigger, forceOpen) {
    const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
    const nextState = typeof forceOpen === 'boolean' ? forceOpen : !isExpanded;
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(nextState));
    if (panel) {
      panel.style.maxHeight = nextState ? `${panel.scrollHeight}px` : '0px';
    }
  }

  function renderSizeGuideRows() {
    const isIn = state.sizeUnit === 'in';
    const suffix = isIn ? '"' : ' cm';
    el.sizeGuideTbody.innerHTML = product.sizeChart.rows
      .map(
        (r) => `
      <tr class="${r.size === state.selectedSize ? 'active-row' : ''}">
        <td>${escapeHtml(r.size)}</td>
        <td>${escapeHtml(isIn ? r.chestIn : r.chestCm)}${suffix}</td>
        <td>${escapeHtml(isIn ? r.lengthIn : r.lengthCm)}${suffix}</td>
        <td>${escapeHtml(isIn ? r.shoulderIn : r.shoulderCm)}${suffix}</td>
      </tr>`
      )
      .join('');
    el.sizeGuideNote.textContent = product.sizeChart.note;
  }

  /* ----------------------------------------------------------------
     Modal & Lightbox Controls
     ---------------------------------------------------------------- */
  function openModal(modalEl) {
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    lockBodyScroll(true);
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    const anyOpen =
      el.checkoutModal.classList.contains('open') ||
      el.sizeGuideModal.classList.contains('open') ||
      el.lightbox.classList.contains('open');
    if (!anyOpen) lockBodyScroll(false);
  }

  function openLightbox(index) {
    state.lightboxIndex = index;
    const img = product.images[index];
    el.lightboxImg.src = img.src;
    el.lightboxImg.alt = img.alt;
    el.lightboxCaption.textContent = `${img.label} · ${index + 1} / ${product.images.length}`;
    openModal(el.lightbox);
  }

  function stepLightbox(delta) {
    const count = product.images.length;
    const next = ((state.lightboxIndex + delta) % count + count) % count;
    openLightbox(next);
  }

  /* ----------------------------------------------------------------
     Checkout Flow (1: Address, 2: Online Payment, 3: Confirmed)
     ---------------------------------------------------------------- */
  function openCheckout(step = 1) {
    syncSelectionUI();
    setCheckoutStep(step);
    openModal(el.checkoutModal);
    if (step === 1) {
      setTimeout(() => el.nameInput.focus({ preventScroll: true }), 180);
    }
  }

  function setCheckoutStep(step) {
    state.checkoutStep = step;
    el.checkoutBody.scrollTop = 0;

    el.orderForm.classList.toggle('hidden', step !== 1);
    el.paymentStep.classList.toggle('hidden', step !== 2);
    el.confirmStep.classList.toggle('hidden', step !== 3);
    el.checkoutFooter.classList.toggle('hidden', step === 3);
    el.checkoutBackBtn.classList.toggle('hidden', step !== 2);

    el.stepPills.forEach((pill, i) => {
      const idx = i + 1;
      pill.classList.toggle('active', idx === step);
      pill.classList.toggle('done', idx < step);
    });

    const totalStr = formatMoney(getTotal());
    if (step === 1) {
      el.checkoutTitle.textContent = 'Order Details';
      el.checkoutActionBtn.disabled = false;
      el.checkoutActionBtn.textContent = `Continue to Payment — ${totalStr}`;
    } else if (step === 2) {
      el.checkoutTitle.textContent = 'Online Payment';
      el.recapNamePhone.textContent = `${state.orderDraft.name} · +91 ${state.orderDraft.phone}`;
      const cityPart = state.orderDraft.city ? `, ${state.orderDraft.city}` : '';
      el.recapAddressPin.textContent = `${state.orderDraft.address}${cityPart} — ${state.orderDraft.pincode}`;
      el.checkoutActionBtn.disabled = false;
      el.checkoutActionBtn.textContent = hasLiveRazorpay()
        ? `Pay ${totalStr} via Razorpay`
        : `Pay ${totalStr} Securely`;
    } else if (step === 3) {
      el.checkoutTitle.textContent = 'Order Receipt';
    }
  }

  function setFieldError(fieldId, isError, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle('has-error', isError);
    if (message) {
      const errSpan = field.querySelector('.field-error');
      if (errSpan) errSpan.textContent = message;
    }
  }

  function validateOrderForm() {
    const name = el.nameInput.value.trim();
    const phone = el.phoneInput.value.replace(/\D/g, '');
    const address = el.addressInput.value.trim();
    const pincode = el.pincodeInput.value.replace(/\D/g, '');
    const city = el.cityInput.value.trim();

    let valid = true;
    const nameBad = name.length < 2;
    setFieldError('field-name', nameBad);
    if (nameBad) valid = false;

    const phoneBad = !/^[6-9]\d{9}$/.test(phone);
    setFieldError('field-phone', phoneBad);
    if (phoneBad) valid = false;

    const addrBad = address.length < 8;
    setFieldError('field-address', addrBad, 'Please enter your complete house/street delivery address.');
    if (addrBad) valid = false;

    const pinBad = !/^[1-9]\d{5}$/.test(pincode);
    setFieldError('field-pincode', pinBad);
    if (pinBad) valid = false;

    if (valid) {
      state.orderDraft = { name, phone, address, pincode, city };
    }
    return valid;
  }

  // Optional live Indian pincode lookup (fails silently offline)
  let pinFetchSeq = 0;
  async function lookupPincode(pin) {
    const seq = ++pinFetchSeq;
    el.pincodeHint.textContent = 'Checking pincode...';
    el.pincodeHint.classList.remove('ok');
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      if (!res.ok) throw new Error('Lookup unavailable');
      const data = await res.json();
      if (seq !== pinFetchSeq) return;
      const info = Array.isArray(data) && data[0];
      if (info && info.Status === 'Success' && info.PostOffice && info.PostOffice.length > 0) {
        const po = info.PostOffice[0];
        const cityState = `${po.District}, ${po.State}`;
        if (!el.cityInput.value.trim()) {
          el.cityInput.value = cityState;
        }
        el.pincodeHint.textContent = `Delivery available · ${po.District}`;
        el.pincodeHint.classList.add('ok');
        setFieldError('field-pincode', false);
      } else {
        el.pincodeHint.textContent = '6-digit postal code';
      }
    } catch {
      if (seq !== pinFetchSeq) return;
      el.pincodeHint.textContent = '6-digit postal code';
    }
  }

  function validatePaymentSelection() {
    if (hasLiveRazorpay()) return true;
    if (state.paymentMethod === 'upi') {
      const upi = el.upiIdInput.value.trim();
      if (upi && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
        setFieldError('field-upi-id', true);
        return false;
      }
      setFieldError('field-upi-id', false);
    } else if (state.paymentMethod === 'card') {
      const digits = el.cardNumInput.value.replace(/\D/g, '');
      if (digits.length > 0 && digits.length < 13) {
        setFieldError('field-card-num', true);
        return false;
      }
      setFieldError('field-card-num', false);
    }
    return true;
  }

  function generateOrderId() {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `KSL-${rand}`;
  }

  function describePaymentMethod() {
    if (state.paymentMethod === 'upi') {
      const upi = el.upiIdInput.value.trim();
      return upi ? `UPI (${upi})` : `UPI (${state.selectedUpiApp})`;
    }
    if (state.paymentMethod === 'card') {
      const digits = el.cardNumInput.value.replace(/\D/g, '');
      return digits.length >= 4 ? `Card (•••• ${digits.slice(-4)})` : 'Credit / Debit Card';
    }
    return `Netbanking (${el.bankSelect.value})`;
  }

  function setActionLoading(loading, label) {
    state.isProcessing = loading;
    el.checkoutActionBtn.disabled = loading;
    if (loading) {
      el.checkoutActionBtn.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${escapeHtml(label)}</span>`;
    } else {
      el.checkoutActionBtn.textContent = label;
    }
  }

  function loadRazorpayScript() {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve(window.Razorpay);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(window.Razorpay);
      script.onerror = () => reject(new Error('Unable to load Razorpay Checkout'));
      document.head.appendChild(script);
    });
  }

  async function processPayment() {
    if (state.isProcessing) return;
    if (!validatePaymentSelection()) return;

    const total = getTotal();
    const orderId = generateOrderId();

    if (hasLiveRazorpay()) {
      setActionLoading(true, 'Opening Razorpay...');
      try {
        const Razorpay = await loadRazorpayScript();
        const rzp = new Razorpay({
          key: payments.razorpayKeyId.trim(),
          amount: total * 100, // paise
          currency: product.currencyCode,
          name: payments.merchantName || brand.name,
          description: `${product.name} · Size ${state.selectedSize} × ${state.qty}`,
          prefill: {
            name: state.orderDraft.name,
            contact: state.orderDraft.phone
          },
          notes: {
            order_id: orderId,
            size: state.selectedSize,
            qty: String(state.qty),
            address: state.orderDraft.address,
            pincode: state.orderDraft.pincode
          },
          theme: { color: payments.themeColor || '#0D0D0D' },
          handler: function (response) {
            finalizeOrder({
              orderId,
              paymentRef: response.razorpay_payment_id,
              paymentMethod: 'Razorpay Online',
              isDemo: false
            });
          },
          modal: {
            ondismiss: function () {
              setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`);
            }
          }
        });
        rzp.on('payment.failed', function () {
          setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`);
          showToast('Payment was cancelled or failed. Please retry.');
        });
        rzp.open();
      } catch {
        setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`);
        showToast('Could not connect to payment gateway.');
      }
      return;
    }

    // Preview / Demo payment flow
    setActionLoading(true, 'Processing payment...');
    await new Promise((r) => setTimeout(r, 950));
    finalizeOrder({
      orderId,
      paymentRef: `DEMO-${Date.now().toString().slice(-6)}`,
      paymentMethod: describePaymentMethod(),
      isDemo: true
    });
  }

  function finalizeOrder({ orderId, paymentRef, paymentMethod, isDemo }) {
    const order = {
      orderId,
      paymentRef,
      paymentMethod,
      isDemo,
      createdAt: new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      item: product.name,
      color: product.colorName,
      size: state.selectedSize,
      qty: state.qty,
      total: getTotal(),
      customer: { ...state.orderDraft }
    };

    saveLastOrder(order);
    state.isProcessing = false;

    // Clear temporary card inputs immediately
    el.cardNumInput.value = '';
    el.cardExpInput.value = '';
    el.cardCvvInput.value = '';

    // Optional webhook forwarding (Google Sheets / Formspree / API)
    if (payments.orderWebhookUrl) {
      fetch(payments.orderWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      }).catch(() => {
        // Silent failure in client-only mode
      });
    }

    renderConfirmation(order);
    setCheckoutStep(3);
  }

  function renderConfirmation(order) {
    el.confirmTitle.textContent = order.isDemo ? 'Order Preview Confirmed' : 'Order Confirmed';
    el.confirmSub.textContent = order.isDemo
      ? 'This is how your customers see their receipt after paying online.'
      : `Thank you, ${order.customer.name.split(' ')[0]}. We’ll dispatch your KAISEL tee soon.`;
    el.confirmOrderId.textContent = order.orderId;
    el.confirmDemoPill.classList.toggle('hidden', !order.isDemo);

    const cityPart = order.customer.city ? `, ${order.customer.city}` : '';
    const rows = [
      ['Item', `${order.item} (${order.size} × ${order.qty})`],
      ['Amount Paid', formatMoney(order.total)],
      ['Payment', order.paymentMethod],
      ['Ref', order.paymentRef],
      ['Customer', `${order.customer.name} · +91 ${order.customer.phone}`],
      ['Address', `${order.customer.address}${cityPart} — ${order.customer.pincode}`],
      ['Placed', order.createdAt]
    ];

    el.confirmDetails.innerHTML = rows
      .map(
        ([k, v]) => `
      <div class="confirm-row">
        <span class="confirm-k">${escapeHtml(k)}</span>
        <span class="confirm-v">${escapeHtml(v)}</span>
      </div>`
      )
      .join('');

    if (payments.whatsappNumber) {
      const waDigits = payments.whatsappNumber.replace(/\D/g, '');
      const text = encodeURIComponent(
        `Hi KAISEL! Confirming my order ${order.orderId}\nItem: ${order.item} (Size ${order.size} x ${order.qty})\nTotal: ${formatMoney(order.total)}\nName: ${order.customer.name}\nPhone: +91 ${order.customer.phone}\nAddress: ${order.customer.address}${cityPart} - ${order.customer.pincode}`
      );
      el.whatsappOrderBtn.href = `https://wa.me/${waDigits}?text=${text}`;
      el.whatsappOrderBtn.classList.remove('hidden');
    } else {
      el.whatsappOrderBtn.classList.add('hidden');
    }
  }

  /* ----------------------------------------------------------------
     Events
     ---------------------------------------------------------------- */
  function bindEvents() {
    // Gallery scroll tracking
    let scrollRaf = null;
    el.galleryTrack.addEventListener('scroll', () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => {
        const w = el.galleryTrack.clientWidth || 1;
        const idx = Math.round(el.galleryTrack.scrollLeft / w);
        if (idx !== state.activeSlide && idx >= 0 && idx < product.images.length) {
          updateGalleryIndicators(idx);
        }
      });
    }, { passive: true });

    el.galleryPrevBtn.addEventListener('click', () => setActiveSlide(state.activeSlide - 1));
    el.galleryNextBtn.addEventListener('click', () => setActiveSlide(state.activeSlide + 1));

    el.galleryTrack.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-zoom-index]');
      if (trigger) openLightbox(Number(trigger.dataset.zoomIndex));
    });

    el.galleryThumbs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-thumb]');
      if (btn) setActiveSlide(Number(btn.dataset.thumb));
    });

    // Keyboard arrow support when gallery focused
    el.galleryTrack.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') setActiveSlide(state.activeSlide + 1);
      if (e.key === 'ArrowLeft') setActiveSlide(state.activeSlide - 1);
    });

    // Sizes
    el.sizeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-size]');
      if (!btn) return;
      state.selectedSize = btn.dataset.size;
      syncSelectionUI();
    });

    // Quantity
    el.qtyDecBtn.addEventListener('click', () => {
      if (state.qty > 1) {
        state.qty -= 1;
        syncSelectionUI();
      }
    });
    el.qtyIncBtn.addEventListener('click', () => {
      if (state.qty < product.maxQuantity) {
        state.qty += 1;
        syncSelectionUI();
      }
    });

    // Accordions
    el.accordionGroup.addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion-trigger');
      if (trigger) toggleAccordion(trigger);
    });

    // Footer shortcut links
    el.footerSizeGuideBtn.addEventListener('click', () => openModal(el.sizeGuideModal));
    el.footerShippingBtn.addEventListener('click', () => {
      const t = document.getElementById('acc-trigger-1');
      if (t) {
        toggleAccordion(t, true);
        t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    el.footerReturnsBtn.addEventListener('click', () => {
      const t = document.getElementById('acc-trigger-2');
      if (t) {
        toggleAccordion(t, true);
        t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Buy Now triggers
    el.buyNowBtn.addEventListener('click', () => openCheckout(1));
    el.stickyBuyBtn.addEventListener('click', () => openCheckout(1));

    // Recent order button
    el.openLastOrderBtn.addEventListener('click', () => {
      if (state.lastOrder) {
        renderConfirmation(state.lastOrder);
        openCheckout(3);
      } else {
        showToast('No recent order yet');
      }
    });

    // Sticky bar observer (mobile)
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const shouldShow = !entry.isIntersecting;
          el.stickyBar.classList.toggle('visible', shouldShow);
          el.stickyBar.setAttribute('aria-hidden', String(!shouldShow));
        },
        { threshold: 0.1 }
      );
      observer.observe(el.buyNowBtn);
    }

    // Checkout modal controls
    el.checkoutCloseBtn.addEventListener('click', () => closeModal(el.checkoutModal));
    el.checkoutBackBtn.addEventListener('click', () => setCheckoutStep(1));
    el.editAddressBtn.addEventListener('click', () => setCheckoutStep(1));
    el.continueShoppingBtn.addEventListener('click', () => closeModal(el.checkoutModal));
    el.checkoutModal.addEventListener('click', (e) => {
      if (e.target === el.checkoutModal) closeModal(el.checkoutModal);
    });

    el.checkoutActionBtn.addEventListener('click', () => {
      if (state.checkoutStep === 1) {
        if (validateOrderForm()) {
          setCheckoutStep(2);
        }
      } else if (state.checkoutStep === 2) {
        processPayment();
      }
    });

    // Form live formatting & error clearing
    el.nameInput.addEventListener('input', () => setFieldError('field-name', false));
    el.addressInput.addEventListener('input', () => setFieldError('field-address', false));
    el.phoneInput.addEventListener('input', () => {
      el.phoneInput.value = el.phoneInput.value.replace(/\D/g, '').slice(0, 10);
      setFieldError('field-phone', false);
    });
    el.pincodeInput.addEventListener('input', () => {
      const clean = el.pincodeInput.value.replace(/\D/g, '').slice(0, 6);
      el.pincodeInput.value = clean;
      setFieldError('field-pincode', false);
      if (/^[1-9]\d{5}$/.test(clean)) {
        lookupPincode(clean);
      } else {
        el.pincodeHint.textContent = '6-digit postal code';
        el.pincodeHint.classList.remove('ok');
      }
    });

    // Payment method selection
    el.payMethods.addEventListener('click', (e) => {
      const appChip = e.target.closest('[data-upi-app]');
      if (appChip) {
        state.selectedUpiApp = appChip.dataset.upiApp;
        el.payMethods.querySelectorAll('.upi-chip').forEach((c) => {
          c.classList.toggle('active', c === appChip);
        });
        return;
      }

      const row = e.target.closest('.pay-radio-row');
      if (!row) return;
      const option = row.closest('.pay-option');
      const method = option.dataset.method;
      state.paymentMethod = method;
      el.payMethods.querySelectorAll('.pay-option').forEach((opt) => {
        const selected = opt === option;
        opt.classList.toggle('selected', selected);
        const r = opt.querySelector('.pay-radio-row');
        if (r) r.setAttribute('aria-checked', String(selected));
      });
    });

    // Card formatting (client-only preview)
    el.cardNumInput.addEventListener('input', () => {
      const digits = el.cardNumInput.value.replace(/\D/g, '').slice(0, 16);
      el.cardNumInput.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
      setFieldError('field-card-num', false);
    });
    el.cardExpInput.addEventListener('input', () => {
      const digits = el.cardExpInput.value.replace(/\D/g, '').slice(0, 4);
      el.cardExpInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });
    el.cardCvvInput.addEventListener('input', () => {
      el.cardCvvInput.value = el.cardCvvInput.value.replace(/\D/g, '').slice(0, 4);
    });
    el.upiIdInput.addEventListener('input', () => setFieldError('field-upi-id', false));

    // Copy Order ID
    el.copyOrderIdBtn.addEventListener('click', () => {
      const text = el.confirmOrderId.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast(`Copied ${text}`),
          () => showToast(text)
        );
      } else {
        showToast(text);
      }
    });

    // Size Guide Modal
    el.openSizeGuideBtn.addEventListener('click', () => openModal(el.sizeGuideModal));
    el.sizeGuideCloseBtn.addEventListener('click', () => closeModal(el.sizeGuideModal));
    el.sizeGuideModal.addEventListener('click', (e) => {
      if (e.target === el.sizeGuideModal) closeModal(el.sizeGuideModal);
    });
    [el.unitInBtn, el.unitCmBtn].forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sizeUnit = btn.dataset.unit;
        el.unitInBtn.classList.toggle('active', state.sizeUnit === 'in');
        el.unitCmBtn.classList.toggle('active', state.sizeUnit === 'cm');
        renderSizeGuideRows();
      });
    });

    // Lightbox controls
    el.lightboxCloseBtn.addEventListener('click', () => closeModal(el.lightbox));
    el.lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    el.lightboxNextBtn.addEventListener('click', () => stepLightbox(1));
    el.lightbox.addEventListener('click', (e) => {
      if (e.target === el.lightbox) closeModal(el.lightbox);
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (el.lightbox.classList.contains('open')) closeModal(el.lightbox);
        else if (el.sizeGuideModal.classList.contains('open')) closeModal(el.sizeGuideModal);
        else if (el.checkoutModal.classList.contains('open')) closeModal(el.checkoutModal);
      } else if (el.lightbox.classList.contains('open')) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
      }
    });
  }

  /* ----------------------------------------------------------------
     Boot
     ---------------------------------------------------------------- */
  initCopy();
  renderGallery();
  renderSizes();
  renderAccordions();
  bindEvents();
})();
