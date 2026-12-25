/**
 * KAISEL — Full Brand Website & E-Commerce Logic
 * Vanilla JS, zero build step, works seamlessly on GitHub Pages.
 */
(function () {
  'use strict';

  const cfg = window.KAISEL_CONFIG;
  if (!cfg) return;

  const { brand, hero, catalog, lookbook, about, shared, payments } = cfg;
  const STORAGE_KEY_LAST_ORDER = 'kaisel_last_order_v1';
  const STORAGE_KEY_BAG = 'kaisel_bag_v1';

  const state = {
    featuredId: (catalog.find((p) => p.featured) || catalog[0]).id,
    activeSlide: 0,
    selectedSize: shared.defaultSize || shared.sizes[0],
    qty: 1,
    cardSizes: {}, // { productId: 'L' }
    bag: loadBag(),
    checkoutItems: [],
    checkoutFromBag: false,
    sizeUnit: 'in',
    checkoutStep: 1,
    paymentMethod: 'upi',
    selectedUpiApp: 'GPay',
    orderDraft: { name: '', phone: '', address: '', pincode: '', city: '' },
    lastOrder: loadLastOrder(),
    isProcessing: false,
    lightboxItems: [],
    lightboxIndex: 0
  };

  catalog.forEach((p) => {
    state.cardSizes[p.id] = shared.defaultSize || shared.sizes[0];
  });

  /* ----------------------------------------------------------------
     DOM References
     ---------------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const el = {
    brandWordmark: $('brand-wordmark'),
    openLastOrderBtn: $('open-last-order-btn'),
    openBagBtn: $('open-bag-btn'),
    bagCount: $('bag-count'),
    openMenuBtn: $('open-menu-btn'),
    closeMenuBtn: $('close-menu-btn'),
    navDrawer: $('nav-drawer'),
    navDrawerBackdrop: $('nav-drawer-backdrop'),
    drawerEmail: $('drawer-email'),
    drawerIg: $('drawer-ig'),

    heroImg: $('hero-img'),
    heroEyebrow: $('hero-eyebrow'),
    heroHeadline: $('hero-headline'),
    heroSub: $('hero-sub'),
    heroPrimaryCta: $('hero-primary-cta'),
    heroSecondaryCta: $('hero-secondary-cta'),

    shopSection: $('shop'),
    galleryTrack: $('gallery-track'),
    galleryPrevBtn: $('gallery-prev-btn'),
    galleryNextBtn: $('gallery-next-btn'),
    galleryCounter: $('gallery-counter'),
    galleryProgress: $('gallery-progress'),
    galleryThumbs: $('gallery-thumbs'),

    productEyebrow: $('product-eyebrow'),
    productTitle: $('product-title'),
    productPrice: $('product-price'),
    productComparePrice: $('product-compare-price'),
    productDesc: $('product-desc'),
    productColorName: $('product-color-name'),
    productColorLabel: $('product-color-label'),
    productColorSwatch: $('product-color-swatch'),
    selectedSizeLabel: $('selected-size-label'),
    sizeGrid: $('size-grid'),
    qtyDecBtn: $('qty-dec-btn'),
    qtyIncBtn: $('qty-inc-btn'),
    qtyValue: $('qty-value'),
    buyNowBtn: $('buy-now-btn'),
    buyNowLabel: $('buy-now-label'),
    addToBagBtn: $('add-to-bag-btn'),
    accordionGroup: $('accordion-group'),

    collectionGrid: $('collection-grid'),
    lookbookGrid: $('lookbook-grid'),

    aboutImg: $('about-img'),
    aboutEyebrow: $('about-eyebrow'),
    aboutTitle: $('about-title'),
    aboutParagraphs: $('about-paragraphs'),

    contactIgCard: $('contact-ig-card'),
    contactIgHandle: $('contact-ig-handle'),
    contactEmailCard: $('contact-email-card'),
    contactEmailValue: $('contact-email-value'),
    contactLocation: $('contact-location'),
    contactForm: $('contact-form'),
    contactName: $('contact-name'),
    contactReply: $('contact-reply'),
    contactMsg: $('contact-msg'),
    contactSuccess: $('contact-success'),

    footerBrand: $('footer-brand'),
    footerTagline: $('footer-tagline'),
    footerEmailLink: $('footer-email-link'),
    footerIgLink: $('footer-ig-link'),
    footerCopy: $('footer-copy'),
    footerSizeGuideBtn: $('footer-size-guide-btn'),
    footerShippingBtn: $('footer-shipping-btn'),
    footerReturnsBtn: $('footer-returns-btn'),

    stickyBar: $('sticky-bar'),
    stickyTitle: $('sticky-title'),
    stickySub: $('sticky-sub'),
    stickyBuyBtn: $('sticky-buy-btn'),

    bagBackdrop: $('bag-backdrop'),
    bagDrawer: $('bag-drawer'),
    closeBagBtn: $('close-bag-btn'),
    bagBody: $('bag-body'),
    bagFooter: $('bag-footer'),
    bagSubtotal: $('bag-subtotal'),
    bagCheckoutBtn: $('bag-checkout-btn'),

    checkoutModal: $('checkout-modal'),
    checkoutTitle: $('checkout-title'),
    checkoutBackBtn: $('checkout-back-btn'),
    checkoutCloseBtn: $('checkout-close-btn'),
    checkoutBody: $('checkout-body'),
    checkoutFooter: $('checkout-footer'),
    checkoutActionBtn: $('checkout-action-btn'),
    secureFooterText: $('secure-footer-text'),
    checkoutItemsBox: $('checkout-items-box'),
    stepPills: [$('step-pill-1'), $('step-pill-2'), $('step-pill-3')],

    orderForm: $('order-form'),
    nameInput: $('customer-name'),
    phoneInput: $('customer-phone'),
    addressInput: $('customer-address'),
    pincodeInput: $('customer-pincode'),
    cityInput: $('customer-city'),
    pincodeHint: $('pincode-hint'),

    paymentStep: $('payment-step'),
    demoPaymentNotice: $('demo-payment-notice'),
    recapNamePhone: $('recap-name-phone'),
    recapAddressPin: $('recap-address-pin'),
    editAddressBtn: $('edit-address-btn'),
    payMethods: $('pay-methods'),
    upiIdInput: $('upi-id-input'),
    cardNumInput: $('card-num-input'),
    cardExpInput: $('card-exp-input'),
    cardCvvInput: $('card-cvv-input'),
    bankSelect: $('bank-select'),
    breakdownItemLabel: $('breakdown-item-label'),
    breakdownSubtotal: $('breakdown-subtotal'),
    breakdownTotal: $('breakdown-total'),

    confirmStep: $('confirm-step'),
    confirmTitle: $('confirm-title'),
    confirmSub: $('confirm-sub'),
    confirmOrderId: $('confirm-order-id'),
    copyOrderIdBtn: $('copy-order-id-btn'),
    confirmDetails: $('confirm-details'),
    confirmDemoPill: $('confirm-demo-pill'),
    whatsappOrderBtn: $('whatsapp-order-btn'),
    continueShoppingBtn: $('continue-shopping-btn'),

    openSizeGuideBtn: $('open-size-guide-btn'),
    sizeGuideModal: $('size-guide-modal'),
    sizeGuideCloseBtn: $('size-guide-close-btn'),
    sizeGuideTbody: $('size-guide-tbody'),
    sizeGuideNote: $('size-guide-note'),
    unitInBtn: $('unit-in-btn'),
    unitCmBtn: $('unit-cm-btn'),

    lightbox: $('lightbox'),
    lightboxImg: $('lightbox-img'),
    lightboxCaption: $('lightbox-caption'),
    lightboxCloseBtn: $('lightbox-close-btn'),
    lightboxPrevBtn: $('lightbox-prev-btn'),
    lightboxNextBtn: $('lightbox-next-btn'),

    toast: $('toast')
  };

  /* ----------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------- */
  function getProduct(id) {
    return catalog.find((p) => p.id === id) || catalog[0];
  }

  function getFeaturedProduct() {
    return getProduct(state.featuredId);
  }

  function formatMoney(amount) {
    return `${shared.currency}${Number(amount).toLocaleString('en-IN')}`;
  }

  function getCheckoutTotal() {
    const subtotal = state.checkoutItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    return subtotal + (shared.shippingFee || 0);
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
    } catch {}
    syncHeaderOrderDot();
  }

  function loadBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BAG);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    try {
      localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(state.bag));
    } catch {}
    renderBag();
  }

  function syncHeaderOrderDot() {
    el.openLastOrderBtn.classList.toggle('has-order', Boolean(state.lastOrder));
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncBodyLock() {
    const anyOpen =
      el.checkoutModal.classList.contains('open') ||
      el.sizeGuideModal.classList.contains('open') ||
      el.lightbox.classList.contains('open') ||
      el.bagDrawer.classList.contains('open') ||
      el.navDrawer.classList.contains('open');
    document.body.classList.toggle('modal-open', anyOpen);
  }

  /* ----------------------------------------------------------------
     Render Sections
     ---------------------------------------------------------------- */
  function initBrandAndHero() {
    el.brandWordmark.textContent = brand.name;
    el.heroImg.src = hero.image;
    el.heroImg.alt = hero.imageAlt;
    el.heroEyebrow.textContent = hero.eyebrow;
    el.heroSub.textContent = hero.subtitle;
    el.heroPrimaryCta.textContent = hero.primaryCta;
    el.heroSecondaryCta.textContent = hero.secondaryCta;
    const heroIgLink = $('hero-ig-link');
    const heroIgText = $('hero-ig-text');
    if (heroIgLink) heroIgLink.href = brand.instagramUrl;
    if (heroIgText) heroIgText.textContent = brand.instagramHandle;

    el.aboutImg.src = about.image;
    el.aboutImg.alt = about.imageAlt;
    el.aboutEyebrow.textContent = about.eyebrow;
    el.aboutTitle.textContent = about.title;
    el.aboutParagraphs.innerHTML = about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');

    el.contactIgCard.href = brand.instagramUrl;
    el.contactIgHandle.textContent = brand.instagramHandle;
    el.contactEmailCard.href = `mailto:${brand.supportEmail}`;
    el.contactEmailValue.textContent = brand.supportEmail;
    el.contactLocation.textContent = brand.location;
    el.drawerEmail.href = `mailto:${brand.supportEmail}`;
    el.drawerEmail.textContent = brand.supportEmail;
    el.drawerIg.href = brand.instagramUrl;
    el.drawerIg.textContent = `Instagram ${brand.instagramHandle}`;

    if (!el.footerBrand.querySelector('img')) {
      el.footerBrand.textContent = brand.name;
    }
    el.footerTagline.textContent = brand.tagline;
    el.footerEmailLink.href = `mailto:${brand.supportEmail}`;
    el.footerEmailLink.textContent = brand.supportEmail;
    el.footerIgLink.href = brand.instagramUrl;
    el.footerIgLink.textContent = `Instagram (${brand.instagramHandle})`;
    el.footerCopy.textContent = `© ${brand.copyrightYear} ${brand.name}. All rights reserved.`;

    if (hasLiveRazorpay()) {
      el.demoPaymentNotice.classList.add('hidden');
      el.secureFooterText.textContent = 'Secured by Razorpay · UPI, Cards & Netbanking';
    } else {
      el.secureFooterText.textContent = 'Preview online checkout · Razorpay ready';
    }
    syncHeaderOrderDot();
  }

  function renderFeaturedProduct() {
    const product = getFeaturedProduct();
    state.activeSlide = 0;

    el.productEyebrow.textContent = `${brand.eyebrow} · ${product.badge || 'Featured'}`;
    el.productTitle.textContent = product.name;
    el.productPrice.textContent = formatMoney(product.price);
    if (product.compareAtPrice && product.compareAtPrice > product.price) {
      el.productComparePrice.textContent = formatMoney(product.compareAtPrice);
      el.productComparePrice.classList.remove('hidden');
    } else {
      el.productComparePrice.classList.add('hidden');
    }
    el.productDesc.textContent = product.description;
    el.productColorName.textContent = product.colorName;
    el.productColorLabel.textContent = product.colorName;
    el.productColorSwatch.style.background = product.colorHex;
    el.stickyTitle.textContent = product.shortName;

    const imgs = product.images;
    el.galleryTrack.innerHTML = imgs
      .map(
        (img, i) => `
      <div class="gallery-slide">
        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="${i === 0 ? 'eager' : 'lazy'}" />
        <button type="button" class="gallery-zoom-trigger" data-zoom-index="${i}" aria-label="Zoom ${escapeHtml(img.label)} photo"></button>
      </div>`
      )
      .join('');
    el.galleryTrack.scrollTo({ left: 0, behavior: 'auto' });

    el.galleryProgress.innerHTML = imgs
      .map((_, i) => `<span class="progress-seg${i === 0 ? ' active' : ''}"></span>`)
      .join('');
    el.galleryProgress.classList.toggle('hidden', imgs.length <= 1);

    el.galleryThumbs.innerHTML = imgs
      .map(
        (img, i) => `
      <button type="button" class="thumb-btn${i === 0 ? ' active' : ''}" data-thumb="${i}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="View ${escapeHtml(img.label)}">
        <img src="${escapeHtml(img.src)}" alt="" loading="lazy" />
      </button>`
      )
      .join('');
    el.galleryThumbs.style.gridTemplateColumns = `repeat(${Math.min(4, Math.max(2, imgs.length))}, 1fr)`;
    el.galleryThumbs.classList.toggle('hidden', imgs.length <= 1);
    el.galleryCounter.textContent = `1 / ${imgs.length}`;

    renderSizes();
    syncFeaturedUI();
  }

  function renderSizes() {
    el.sizeGrid.innerHTML = shared.sizes
      .map(
        (size) => `
      <button type="button"
        class="size-btn${size === state.selectedSize ? ' selected' : ''}"
        role="radio"
        aria-checked="${size === state.selectedSize ? 'true' : 'false'}"
        data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`
      )
      .join('');
  }

  function syncFeaturedUI() {
    const product = getFeaturedProduct();
    const total = product.price * state.qty;
    el.selectedSizeLabel.textContent = state.selectedSize;
    el.qtyValue.textContent = String(state.qty);
    el.qtyDecBtn.disabled = state.qty <= 1;
    el.qtyIncBtn.disabled = state.qty >= shared.maxQuantity;
    el.buyNowLabel.textContent = `Buy Now — ${formatMoney(total)}`;
    el.stickySub.textContent = `Size ${state.selectedSize} · Qty ${state.qty} · ${formatMoney(total)}`;

    el.sizeGrid.querySelectorAll('.size-btn').forEach((btn) => {
      const active = btn.dataset.size === state.selectedSize;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-checked', String(active));
    });
    renderSizeGuideRows();
  }

  function updateGalleryIndicators(index) {
    const imgs = getFeaturedProduct().images;
    state.activeSlide = index;
    el.galleryCounter.textContent = `${index + 1} / ${imgs.length}`;
    el.galleryProgress.querySelectorAll('.progress-seg').forEach((seg, i) => seg.classList.toggle('active', i === index));
    el.galleryThumbs.querySelectorAll('.thumb-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
      btn.setAttribute('aria-selected', String(i === index));
    });
  }

  function setActiveSlide(index, smooth = true) {
    const count = getFeaturedProduct().images.length;
    const target = ((index % count) + count) % count;
    const slideWidth = el.galleryTrack.clientWidth;
    el.galleryTrack.scrollTo({ left: target * slideWidth, behavior: smooth ? 'smooth' : 'auto' });
    updateGalleryIndicators(target);
  }

  function renderAccordions() {
    el.accordionGroup.innerHTML = shared.details
      .map(
        (sec, i) => `
      <div class="accordion-item">
        <button type="button" class="accordion-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="acc-panel-${i}" id="acc-trigger-${i}">
          <span>${escapeHtml(sec.title)}</span>
          <span class="accordion-icon" aria-hidden="true"></span>
        </button>
        <div class="accordion-panel" id="acc-panel-${i}" role="region" aria-labelledby="acc-trigger-${i}">
          <div class="accordion-content">
            <ul>${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          </div>
        </div>
      </div>`
      )
      .join('');
    const first = $('acc-panel-0');
    if (first) first.style.maxHeight = `${first.scrollHeight}px`;
  }

  function toggleAccordion(trigger, forceOpen) {
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    const next = typeof forceOpen === 'boolean' ? forceOpen : !expanded;
    const panel = $(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(next));
    if (panel) panel.style.maxHeight = next ? `${panel.scrollHeight}px` : '0px';
  }

  function renderCollection() {
    el.collectionGrid.innerHTML = catalog
      .map((p) => {
        const selected = state.cardSizes[p.id];
        const mediaHtml = p.splitImages
          ? `<div class="card-split">
              <img src="${escapeHtml(p.splitImages[0])}" alt="${escapeHtml(p.name)} black" loading="lazy" />
              <img src="${escapeHtml(p.splitImages[1])}" alt="${escapeHtml(p.name)} bone" loading="lazy" />
            </div>`
          : `<img src="${escapeHtml(p.images[0].src)}" alt="${escapeHtml(p.images[0].alt)}" loading="lazy" />`;

        return `
      <article class="product-card" data-card-id="${escapeHtml(p.id)}">
        <div class="card-media">
          ${mediaHtml}
          ${p.badge ? `<span class="card-tag">${escapeHtml(p.badge)}</span>` : ''}
        </div>
        <div class="card-info">
          <div>
            <h3 class="card-title">${escapeHtml(p.name)}</h3>
            <p class="card-color">${escapeHtml(p.colorName)}</p>
          </div>
          <div class="card-prices tabular">
            <span class="card-price">${formatMoney(p.price)}</span>
            ${p.compareAtPrice ? `<span class="card-compare">${formatMoney(p.compareAtPrice)}</span>` : ''}
          </div>
        </div>
        <div class="card-sizes" role="radiogroup" aria-label="Choose size for ${escapeHtml(p.name)}">
          ${shared.sizes
            .map(
              (s) =>
                `<button type="button" class="mini-size-btn${s === selected ? ' selected' : ''}" data-card-size="${escapeHtml(s)}" data-product-id="${escapeHtml(p.id)}">${escapeHtml(s)}</button>`
            )
            .join('')}
        </div>
        <div class="card-actions">
          <button type="button" class="btn-secondary" data-view-product="${escapeHtml(p.id)}" style="flex: 0 0 auto;">View</button>
          <button type="button" class="btn-primary" data-add-card="${escapeHtml(p.id)}">Add to Bag</button>
        </div>
      </article>`;
      })
      .join('');
  }

  function renderLookbook() {
    el.lookbookGrid.innerHTML = lookbook
      .map(
        (item, i) => `
      <button type="button" class="look-tile ${escapeHtml(item.span || '')}" data-look-index="${i}" aria-label="Open ${escapeHtml(item.caption)}">
        <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
        <span class="look-caption">${escapeHtml(item.caption)}</span>
      </button>`
      )
      .join('');
  }

  function renderSizeGuideRows() {
    const isIn = state.sizeUnit === 'in';
    const suffix = isIn ? '"' : ' cm';
    el.sizeGuideTbody.innerHTML = shared.sizeChart.rows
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
    el.sizeGuideNote.textContent = shared.sizeChart.note;
  }

  /* ----------------------------------------------------------------
     Shopping Bag (Multi-Item Cart)
     ---------------------------------------------------------------- */
  function addToBag(productId, size, qty = 1, openDrawerAfter = true) {
    const product = getProduct(productId);
    const existing = state.bag.find((item) => item.id === product.id && item.size === size);
    if (existing) {
      existing.qty = Math.min(shared.maxQuantity, existing.qty + qty);
    } else {
      state.bag.push({
        id: product.id,
        name: product.name,
        shortName: product.shortName,
        colorName: product.colorName,
        price: product.price,
        image: product.images[0].src,
        size,
        qty: Math.min(shared.maxQuantity, qty)
      });
    }
    saveBag();
    showToast(`Added ${product.shortName} (${size}) to bag`);
    if (openDrawerAfter) openBagDrawer();
  }

  function getBagCount() {
    return state.bag.reduce((sum, item) => sum + item.qty, 0);
  }

  function getBagSubtotal() {
    return state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function renderBag() {
    const count = getBagCount();
    const subtotal = getBagSubtotal();
    el.bagCount.textContent = String(count);
    el.bagCount.classList.toggle('empty', count === 0);

    if (state.bag.length === 0) {
      el.bagBody.innerHTML = `
        <div class="bag-empty">
          <p>Your bag is currently empty.</p>
          <a href="#collection" class="btn-secondary" id="bag-browse-link">Explore Drop 01</a>
        </div>`;
      const browse = $('bag-browse-link');
      if (browse) browse.addEventListener('click', closeBagDrawer);
      el.bagFooter.classList.add('hidden');
      return;
    }

    el.bagFooter.classList.remove('hidden');
    el.bagSubtotal.textContent = formatMoney(subtotal);
    el.bagCheckoutBtn.textContent = `Checkout — ${formatMoney(subtotal)}`;

    el.bagBody.innerHTML = state.bag
      .map(
        (item, idx) => `
      <div class="bag-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="bag-thumb" />
        <div class="bag-info">
          <div>
            <p class="bag-name">${escapeHtml(item.name)}</p>
            <p class="bag-meta">${escapeHtml(item.colorName)} · Size ${escapeHtml(item.size)}</p>
          </div>
          <div class="bag-controls">
            <div class="bag-qty">
              <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
            </div>
            <div style="text-align: right;">
              <div class="bag-price tabular">${formatMoney(item.price * item.qty)}</div>
              <button type="button" class="bag-remove" data-bag-remove="${idx}">Remove</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  function openBagDrawer() {
    el.bagBackdrop.classList.add('open');
    el.bagDrawer.classList.add('open');
    el.bagDrawer.setAttribute('aria-hidden', 'false');
    syncBodyLock();
  }

  function closeBagDrawer() {
    el.bagBackdrop.classList.remove('open');
    el.bagDrawer.classList.remove('open');
    el.bagDrawer.setAttribute('aria-hidden', 'true');
    syncBodyLock();
  }

  /* ----------------------------------------------------------------
     Navigation Drawer & Modals
     ---------------------------------------------------------------- */
  function openNavDrawer() {
    el.navDrawerBackdrop.classList.add('open');
    el.navDrawer.classList.add('open');
    el.navDrawer.setAttribute('aria-hidden', 'false');
    el.openMenuBtn.setAttribute('aria-expanded', 'true');
    syncBodyLock();
  }

  function closeNavDrawer() {
    el.navDrawerBackdrop.classList.remove('open');
    el.navDrawer.classList.remove('open');
    el.navDrawer.setAttribute('aria-hidden', 'true');
    el.openMenuBtn.setAttribute('aria-expanded', 'false');
    syncBodyLock();
  }

  function openModal(modalEl) {
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    syncBodyLock();
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    syncBodyLock();
  }

  function openLightbox(items, index) {
    state.lightboxItems = items;
    state.lightboxIndex = index;
    const item = items[index];
    el.lightboxImg.src = item.src;
    el.lightboxImg.alt = item.alt || '';
    el.lightboxCaption.textContent = `${item.caption || item.label || ''} · ${index + 1} / ${items.length}`;
    openModal(el.lightbox);
  }

  function stepLightbox(delta) {
    if (!state.lightboxItems.length) return;
    const count = state.lightboxItems.length;
    openLightbox(state.lightboxItems, ((state.lightboxIndex + delta) % count + count) % count);
  }

  /* ----------------------------------------------------------------
     Checkout Flow
     ---------------------------------------------------------------- */
  function openCheckout(items, fromBag = false, step = 1) {
    state.checkoutItems = items;
    state.checkoutFromBag = fromBag;
    renderCheckoutItems();
    setCheckoutStep(step);
    openModal(el.checkoutModal);
    if (step === 1) {
      setTimeout(() => el.nameInput.focus({ preventScroll: true }), 180);
    }
  }

  function renderCheckoutItems() {
    const totalQty = state.checkoutItems.reduce((s, i) => s + i.qty, 0);
    const total = getCheckoutTotal();

    el.checkoutItemsBox.innerHTML = state.checkoutItems
      .map(
        (item) => `
      <div class="checkout-item-row">
        <img src="${escapeHtml(item.image)}" alt="" class="mini-thumb" />
        <div class="mini-info">
          <p class="mini-name">${escapeHtml(item.name)}</p>
          <p class="mini-meta">${escapeHtml(item.colorName)} · Size ${escapeHtml(item.size)} · Qty ${item.qty}</p>
        </div>
        <span class="mini-price tabular">${formatMoney(item.price * item.qty)}</span>
      </div>`
      )
      .join('');

    el.breakdownItemLabel.textContent = `Items (${totalQty})`;
    el.breakdownSubtotal.textContent = formatMoney(total);
    el.breakdownTotal.textContent = formatMoney(total);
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

    const totalStr = formatMoney(getCheckoutTotal());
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
    } else {
      el.checkoutTitle.textContent = 'Order Receipt';
    }
  }

  function setFieldError(fieldId, isError, message) {
    const field = $(fieldId);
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

    if (valid) state.orderDraft = { name, phone, address, pincode, city };
    return valid;
  }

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
        if (!el.cityInput.value.trim()) el.cityInput.value = `${po.District}, ${po.State}`;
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
    return `KSL-${Math.floor(100000 + Math.random() * 900000)}`;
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
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = () => resolve(window.Razorpay);
      s.onerror = () => reject(new Error('Failed to load Razorpay'));
      document.head.appendChild(s);
    });
  }

  async function processPayment() {
    if (state.isProcessing || !validatePaymentSelection()) return;
    const total = getCheckoutTotal();
    const orderId = generateOrderId();
    const summaryDesc = state.checkoutItems.map((i) => `${i.shortName} (${i.size}×${i.qty})`).join(', ');

    if (hasLiveRazorpay()) {
      setActionLoading(true, 'Opening Razorpay...');
      try {
        const Razorpay = await loadRazorpayScript();
        const rzp = new Razorpay({
          key: payments.razorpayKeyId.trim(),
          amount: total * 100,
          currency: shared.currencyCode,
          name: payments.merchantName || brand.name,
          description: summaryDesc,
          prefill: { name: state.orderDraft.name, contact: state.orderDraft.phone },
          notes: {
            order_id: orderId,
            items: summaryDesc,
            address: state.orderDraft.address,
            pincode: state.orderDraft.pincode
          },
          theme: { color: payments.themeColor || '#0D0D0D' },
          handler: (response) => {
            finalizeOrder({
              orderId,
              paymentRef: response.razorpay_payment_id,
              paymentMethod: 'Razorpay Online',
              isDemo: false
            });
          },
          modal: {
            ondismiss: () => setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`)
          }
        });
        rzp.on('payment.failed', () => {
          setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`);
          showToast('Payment failed or cancelled. Please retry.');
        });
        rzp.open();
      } catch {
        setActionLoading(false, `Pay ${formatMoney(total)} via Razorpay`);
        showToast('Could not connect to payment gateway.');
      }
      return;
    }

    setActionLoading(true, 'Processing payment...');
    await new Promise((r) => setTimeout(r, 900));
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
      items: state.checkoutItems.map((i) => ({ name: i.name, size: i.size, qty: i.qty, price: i.price })),
      total: getCheckoutTotal(),
      customer: { ...state.orderDraft }
    };

    if (state.checkoutFromBag) {
      state.bag = [];
      saveBag();
    }

    saveLastOrder(order);
    state.isProcessing = false;
    el.cardNumInput.value = '';
    el.cardExpInput.value = '';
    el.cardCvvInput.value = '';

    if (payments.orderWebhookUrl) {
      fetch(payments.orderWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      }).catch(() => {});
    }

    renderConfirmation(order);
    setCheckoutStep(3);
  }

  function renderConfirmation(order) {
    el.confirmTitle.textContent = order.isDemo ? 'Order Preview Confirmed' : 'Order Confirmed';
    el.confirmSub.textContent = order.isDemo
      ? 'This is how customers view their receipt after online payment.'
      : `Thank you, ${order.customer.name.split(' ')[0]}. We’ll dispatch your KAISEL order soon.`;
    el.confirmOrderId.textContent = order.orderId;
    el.confirmDemoPill.classList.toggle('hidden', !order.isDemo);

    const itemsText = Array.isArray(order.items)
      ? order.items.map((i) => `${i.name} (${i.size} × ${i.qty})`).join(', ')
      : `${order.item} (${order.size} × ${order.qty})`;
    const cityPart = order.customer.city ? `, ${order.customer.city}` : '';
    const rows = [
      ['Items', itemsText],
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
        `Hi KAISEL! Confirming order ${order.orderId}\nItems: ${itemsText}\nTotal: ${formatMoney(order.total)}\nName: ${order.customer.name}\nPhone: +91 ${order.customer.phone}\nAddress: ${order.customer.address}${cityPart} - ${order.customer.pincode}`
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
    // Mobile nav drawer
    el.openMenuBtn.addEventListener('click', openNavDrawer);
    el.closeMenuBtn.addEventListener('click', closeNavDrawer);
    el.navDrawerBackdrop.addEventListener('click', closeNavDrawer);
    el.navDrawer.querySelectorAll('[data-close-drawer]').forEach((a) => a.addEventListener('click', closeNavDrawer));

    // Shopping Bag drawer
    el.openBagBtn.addEventListener('click', openBagDrawer);
    el.closeBagBtn.addEventListener('click', closeBagDrawer);
    el.bagBackdrop.addEventListener('click', closeBagDrawer);

    el.bagBody.addEventListener('click', (e) => {
      const dec = e.target.closest('[data-bag-dec]');
      const inc = e.target.closest('[data-bag-inc]');
      const rem = e.target.closest('[data-bag-remove]');
      if (dec) {
        const idx = Number(dec.dataset.bagDec);
        if (state.bag[idx].qty > 1) state.bag[idx].qty -= 1;
        else state.bag.splice(idx, 1);
        saveBag();
      } else if (inc) {
        const idx = Number(inc.dataset.bagInc);
        state.bag[idx].qty = Math.min(shared.maxQuantity, state.bag[idx].qty + 1);
        saveBag();
      } else if (rem) {
        state.bag.splice(Number(rem.dataset.bagRemove), 1);
        saveBag();
      }
    });

    el.bagCheckoutBtn.addEventListener('click', () => {
      if (!state.bag.length) return;
      closeBagDrawer();
      openCheckout([...state.bag], true, 1);
    });

    // Gallery scroll tracking
    let scrollRaf = null;
    el.galleryTrack.addEventListener(
      'scroll',
      () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        scrollRaf = requestAnimationFrame(() => {
          const w = el.galleryTrack.clientWidth || 1;
          const idx = Math.round(el.galleryTrack.scrollLeft / w);
          const count = getFeaturedProduct().images.length;
          if (idx !== state.activeSlide && idx >= 0 && idx < count) updateGalleryIndicators(idx);
        });
      },
      { passive: true }
    );

    el.galleryPrevBtn.addEventListener('click', () => setActiveSlide(state.activeSlide - 1));
    el.galleryNextBtn.addEventListener('click', () => setActiveSlide(state.activeSlide + 1));
    el.galleryTrack.addEventListener('click', (e) => {
      const t = e.target.closest('[data-zoom-index]');
      if (t) openLightbox(getFeaturedProduct().images, Number(t.dataset.zoomIndex));
    });
    el.galleryThumbs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-thumb]');
      if (b) setActiveSlide(Number(b.dataset.thumb));
    });

    // Flagship sizes, qty, Buy Now, Add to Bag
    el.sizeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-size]');
      if (!btn) return;
      state.selectedSize = btn.dataset.size;
      syncFeaturedUI();
    });
    el.qtyDecBtn.addEventListener('click', () => {
      if (state.qty > 1) {
        state.qty -= 1;
        syncFeaturedUI();
      }
    });
    el.qtyIncBtn.addEventListener('click', () => {
      if (state.qty < shared.maxQuantity) {
        state.qty += 1;
        syncFeaturedUI();
      }
    });

    const triggerDirectBuy = () => {
      const p = getFeaturedProduct();
      openCheckout(
        [{ id: p.id, name: p.name, shortName: p.shortName, colorName: p.colorName, price: p.price, image: p.images[0].src, size: state.selectedSize, qty: state.qty }],
        false,
        1
      );
    };
    el.buyNowBtn.addEventListener('click', triggerDirectBuy);
    el.stickyBuyBtn.addEventListener('click', triggerDirectBuy);
    el.addToBagBtn.addEventListener('click', () => addToBag(state.featuredId, state.selectedSize, state.qty, true));

    // Collection cards
    el.collectionGrid.addEventListener('click', (e) => {
      const sizeBtn = e.target.closest('[data-card-size]');
      if (sizeBtn) {
        const pid = sizeBtn.dataset.productId;
        state.cardSizes[pid] = sizeBtn.dataset.cardSize;
        sizeBtn.closest('.card-sizes').querySelectorAll('.mini-size-btn').forEach((b) => {
          b.classList.toggle('selected', b === sizeBtn);
        });
        return;
      }
      const addBtn = e.target.closest('[data-add-card]');
      if (addBtn) {
        const pid = addBtn.dataset.addCard;
        addToBag(pid, state.cardSizes[pid], 1, true);
        return;
      }
      const viewBtn = e.target.closest('[data-view-product]');
      if (viewBtn) {
        state.featuredId = viewBtn.dataset.viewProduct;
        state.selectedSize = state.cardSizes[state.featuredId];
        state.qty = 1;
        renderFeaturedProduct();
        el.shopSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Lookbook lightbox
    el.lookbookGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-look-index]');
      if (tile) openLightbox(lookbook, Number(tile.dataset.lookIndex));
    });

    // Accordions & footer links
    el.accordionGroup.addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion-trigger');
      if (trigger) toggleAccordion(trigger);
    });
    el.footerSizeGuideBtn.addEventListener('click', () => openModal(el.sizeGuideModal));
    el.footerShippingBtn.addEventListener('click', () => {
      const t = $('acc-trigger-1');
      if (t) {
        toggleAccordion(t, true);
        t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    el.footerReturnsBtn.addEventListener('click', () => {
      const t = $('acc-trigger-2');
      if (t) {
        toggleAccordion(t, true);
        t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Recent Order shortcut
    el.openLastOrderBtn.addEventListener('click', () => {
      if (state.lastOrder) {
        renderConfirmation(state.lastOrder);
        setCheckoutStep(3);
        openModal(el.checkoutModal);
      } else {
        showToast('No recent order yet');
      }
    });

    // Sticky bar only while browsing inside #shop
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const rect = el.buyNowBtn.getBoundingClientRect();
          const show = !entries[0].isIntersecting && rect.bottom < 0;
          const pastShop = el.shopSection.getBoundingClientRect().bottom < 120;
          const visible = show && !pastShop;
          el.stickyBar.classList.toggle('visible', visible);
          el.stickyBar.setAttribute('aria-hidden', String(!visible));
        },
        { threshold: 0.05 }
      );
      observer.observe(el.buyNowBtn);
      window.addEventListener(
        'scroll',
        () => {
          const rect = el.buyNowBtn.getBoundingClientRect();
          const shopRect = el.shopSection.getBoundingClientRect();
          const visible = rect.bottom < 0 && shopRect.bottom > 120;
          el.stickyBar.classList.toggle('visible', visible);
          el.stickyBar.setAttribute('aria-hidden', String(!visible));
        },
        { passive: true }
      );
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
      if (state.checkoutStep === 1 && validateOrderForm()) setCheckoutStep(2);
      else if (state.checkoutStep === 2) processPayment();
    });

    // Checkout form live formatting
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
      if (/^[1-9]\d{5}$/.test(clean)) lookupPincode(clean);
      else {
        el.pincodeHint.textContent = '6-digit postal code';
        el.pincodeHint.classList.remove('ok');
      }
    });

    // Payment methods
    el.payMethods.addEventListener('click', (e) => {
      const appChip = e.target.closest('[data-upi-app]');
      if (appChip) {
        state.selectedUpiApp = appChip.dataset.upiApp;
        el.payMethods.querySelectorAll('.upi-chip').forEach((c) => c.classList.toggle('active', c === appChip));
        return;
      }
      const row = e.target.closest('.pay-radio-row');
      if (!row) return;
      const option = row.closest('.pay-option');
      state.paymentMethod = option.dataset.method;
      el.payMethods.querySelectorAll('.pay-option').forEach((opt) => {
        const sel = opt === option;
        opt.classList.toggle('selected', sel);
        const r = opt.querySelector('.pay-radio-row');
        if (r) r.setAttribute('aria-checked', String(sel));
      });
    });
    el.cardNumInput.addEventListener('input', () => {
      const digits = el.cardNumInput.value.replace(/\D/g, '').slice(0, 16);
      el.cardNumInput.value = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
      setFieldError('field-card-num', false);
    });
    el.cardExpInput.addEventListener('input', () => {
      const d = el.cardExpInput.value.replace(/\D/g, '').slice(0, 4);
      el.cardExpInput.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    });
    el.cardCvvInput.addEventListener('input', () => {
      el.cardCvvInput.value = el.cardCvvInput.value.replace(/\D/g, '').slice(0, 4);
    });
    el.upiIdInput.addEventListener('input', () => setFieldError('field-upi-id', false));

    el.copyOrderIdBtn.addEventListener('click', () => {
      const text = el.confirmOrderId.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(`Copied ${text}`), () => showToast(text));
      } else showToast(text);
    });

    // Contact form
    el.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.contactName.value.trim();
      const reply = el.contactReply.value.trim();
      const msg = el.contactMsg.value.trim();
      const okName = name.length >= 2;
      const okReply = reply.length >= 5;
      const okMsg = msg.length >= 5;
      setFieldError('cfield-name', !okName);
      setFieldError('cfield-reply', !okReply);
      setFieldError('cfield-msg', !okMsg);
      if (!okName || !okReply || !okMsg) return;

      if (payments.contactWebhookUrl) {
        fetch(payments.contactWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, reply, msg, sentAt: new Date().toISOString() })
        }).catch(() => {});
      }
      el.contactForm.reset();
      el.contactSuccess.classList.remove('hidden');
      showToast('Message received!');
    });

    // Size Guide modal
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

    // Lightbox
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
        else if (el.bagDrawer.classList.contains('open')) closeBagDrawer();
        else if (el.navDrawer.classList.contains('open')) closeNavDrawer();
      } else if (el.lightbox.classList.contains('open')) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
      }
    });
  }

  /* ----------------------------------------------------------------
     Boot
     ---------------------------------------------------------------- */
  initBrandAndHero();
  renderFeaturedProduct();
  renderAccordions();
  renderCollection();
  renderLookbook();
  renderBag();
  bindEvents();
})();
