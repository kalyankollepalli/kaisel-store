/**
 * KAISEL Full Brand Website Configuration
 * --------------------------------------------------------------
 * Edit this file to swap product photos, update pricing/copy,
 * add your Instagram handle, connect live Razorpay payments,
 * or link an order/contact webhook.
 */
window.KAISEL_CONFIG = {
  brand: {
    name: 'KAISEL',
    eyebrow: 'DROP 01 · 2026',
    tagline: 'Minimal oversized essentials designed for everyday wear.',
    supportEmail: 'orders@kaisel.in',
    location: 'India · Pan-India Delivery',
    instagramHandle: '@kaisel',
    instagramUrl: 'https://instagram.com/', // Replace with your real Instagram profile URL
    copyrightYear: 2026
  },

  hero: {
    eyebrow: 'ESSENTIAL DROP · 01',
    headline: 'Essentials,\noversized.',
    subtitle: 'Heavyweight matte silhouettes crafted for quiet confidence. Flat pricing, delivered across India.',
    image: 'assets/hero-banner.jpg',
    imageAlt: 'KAISEL campaign lookbook featuring the oversized matte black t-shirt against warm architectural concrete',
    primaryCta: 'Shop Drop 01',
    secondaryCta: 'View Lookbook'
  },

  /**
   * Store Catalog
   * Add, edit, or reorder products here. Replace files in /assets
   * with your own product photos (keeping the same filenames).
   */
  catalog: [
    {
      id: 'kaisel-oversized-black-01',
      name: 'Oversized Black T-Shirt',
      shortName: 'Oversized Black Tee',
      badge: 'Flagship',
      colorName: 'Obsidian Black',
      colorHex: '#121212',
      price: 399,
      compareAtPrice: null,
      featured: true,
      description:
        'Cut in a relaxed drop-shoulder silhouette with a wide boxy torso and structured ribbed collar. Built for effortless everyday wear with understated KAISEL branding on the chest and upper back.',
      images: [
        { src: 'assets/tee-front.jpg', alt: 'KAISEL Oversized Black T-Shirt — front lookbook view', label: 'Front' },
        { src: 'assets/tee-back.jpg', alt: 'KAISEL Oversized Black T-Shirt — back lookbook view', label: 'Back' },
        { src: 'assets/tee-flatlay.jpg', alt: 'KAISEL Oversized Black T-Shirt — flat-lay studio view', label: 'Flat Lay' },
        { src: 'assets/tee-detail.jpg', alt: 'KAISEL Oversized Black T-Shirt — collar and woven neck label close-up', label: 'Detail' }
      ]
    },
    {
      id: 'kaisel-oversized-bone-01',
      name: 'Oversized Bone T-Shirt',
      shortName: 'Oversized Bone Tee',
      badge: 'New',
      colorName: 'Warm Bone',
      colorHex: '#EAE3D6',
      price: 399,
      compareAtPrice: null,
      featured: false,
      description:
        'Our signature boxy drop-shoulder silhouette in a warm alabaster bone tone with a crisp black minimalist chest mark.',
      images: [
        { src: 'assets/tee-bone.jpg', alt: 'KAISEL Oversized Bone T-Shirt — front studio view', label: 'Bone Front' },
        { src: 'assets/tee-detail.jpg', alt: 'KAISEL ribbed collar and woven neck label detail', label: 'Detail' }
      ]
    },
    {
      id: 'kaisel-duo-pack-01',
      name: 'Essential Duo Pack',
      shortName: 'Duo Pack (Black + Bone)',
      badge: 'Save ₹49',
      colorName: 'Obsidian + Bone',
      colorHex: 'linear-gradient(135deg, #121212 50%, #EAE3D6 50%)',
      price: 749,
      compareAtPrice: 798,
      featured: false,
      splitImages: ['assets/tee-front.jpg', 'assets/tee-bone.jpg'],
      description:
        'Both core Drop 01 tees in one bundle — one Obsidian Black and one Warm Bone oversized tee in your chosen size.',
      images: [
        { src: 'assets/tee-front.jpg', alt: 'KAISEL Essential Duo Pack — Obsidian Black tee', label: 'Black' },
        { src: 'assets/tee-bone.jpg', alt: 'KAISEL Essential Duo Pack — Warm Bone tee', label: 'Bone' }
      ]
    }
  ],

  lookbook: [
    { src: 'assets/hero-banner.jpg', alt: 'Concrete daylight campaign — Obsidian Black tee', caption: '01 · Campaign Study', span: 'wide' },
    { src: 'assets/tee-front.jpg', alt: 'Studio front silhouette — Obsidian Black', caption: '02 · Front Silhouette', span: 'tall' },
    { src: 'assets/tee-bone.jpg', alt: 'Studio front silhouette — Warm Bone', caption: '03 · Warm Bone Edition', span: 'tall' },
    { src: 'assets/tee-back.jpg', alt: 'Studio back drape — subtle KAISEL upper back mark', caption: '04 · Back Drape', span: 'normal' },
    { src: 'assets/tee-flatlay.jpg', alt: 'Flat-lay construction view showing boxy cut', caption: '05 · Flat Construction', span: 'normal' },
    { src: 'assets/tee-detail.jpg', alt: 'Macro ribbed collar and woven KAISEL neck label', caption: '06 · Label & Rib Detail', span: 'wide-short' }
  ],

  about: {
    eyebrow: 'About KAISEL',
    title: 'Stripped back to what stays.',
    paragraphs: [
      'KAISEL started with a simple standard: an oversized t-shirt should hold its shape, feel substantial on the shoulder, and cost what it should — without loud graphics or inflated markups.',
      'Every Drop 01 piece is cut with a relaxed boxy drape, dense ribbed crew collar, and understated wordmark branding. Designed to pair effortlessly with everything already in your rotation.'
    ],
    image: 'assets/tee-detail.jpg',
    imageAlt: 'Close-up of the woven KAISEL neck label and ribbed cotton collar'
  },

  shared: {
    currency: '₹',
    currencyCode: 'INR',
    shippingFee: 0,
    maxQuantity: 10,
    defaultSize: 'L',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    sizeChart: {
      note: 'Relaxed oversized fit. Stick to your regular size for a boxy drape, or size down one for a closer fit.',
      rows: [
        { size: 'S', chestIn: '42', lengthIn: '27', shoulderIn: '20.5', chestCm: '107', lengthCm: '69', shoulderCm: '52' },
        { size: 'M', chestIn: '44', lengthIn: '28', shoulderIn: '21.5', chestCm: '112', lengthCm: '71', shoulderCm: '55' },
        { size: 'L', chestIn: '46', lengthIn: '29', shoulderIn: '22.5', chestCm: '117', lengthCm: '74', shoulderCm: '57' },
        { size: 'XL', chestIn: '48', lengthIn: '30', shoulderIn: '23.5', chestCm: '122', lengthCm: '76', shoulderCm: '60' },
        { size: 'XXL', chestIn: '50', lengthIn: '31', shoulderIn: '24.5', chestCm: '127', lengthCm: '79', shoulderCm: '62' }
      ]
    },
    details: [
      {
        title: 'Fabric & Fit',
        items: [
          'Heavyweight 100% combed cotton jersey',
          'Boxy oversized fit with dropped shoulders',
          'High-density ribbed crew neck collar',
          'Minimal front chest & upper-back KAISEL print',
          'Pre-shrunk, bio-washed matte finish'
        ]
      },
      {
        title: 'Shipping & Delivery',
        items: [
          'Complimentary shipping across India',
          'Orders dispatch within 24–48 business hours',
          'Estimated delivery: 3–6 business days depending on pincode',
          'Tracking details shared via phone once dispatched'
        ]
      },
      {
        title: 'Care & Exchange',
        items: [
          'Machine wash cold, inside out with similar colors',
          'Do not bleach or tumble dry high',
          'Do not iron directly on printed marks',
          '7-day easy size exchange on unworn items with tag intact'
        ]
      }
    ]
  },

  /**
   * Live Online Payments & Order Routing
   * Paste your Razorpay Key ID (e.g. "rzp_live_xxxxx") to activate live payments.
   * Note: Verify Razorpay payment signatures on a server before fulfilling orders.
   */
  payments: {
    razorpayKeyId: '',
    merchantName: 'KAISEL',
    themeColor: '#0D0D0D',
    upiId: '',
    whatsappNumber: '',
    orderWebhookUrl: '',
    contactWebhookUrl: ''
  }
};
