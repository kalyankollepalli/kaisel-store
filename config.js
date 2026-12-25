/**
 * KAISEL Store Configuration
 * --------------------------------------------------------------
 * Edit this file to swap product photos, update pricing/copy,
 * connect live Razorpay payments, or link an order webhook.
 */
window.KAISEL_CONFIG = {
  brand: {
    name: 'KAISEL',
    eyebrow: 'ESSENTIAL DROP · 01',
    tagline: 'Minimal oversized essentials.',
    supportEmail: 'orders@kaisel.in',
    copyrightYear: 2026
  },

  product: {
    id: 'kaisel-oversized-black-01',
    name: 'Oversized Black T-Shirt',
    shortName: 'KAISEL Oversized Tee',
    colorName: 'Obsidian Black',
    colorHex: '#121212',
    price: 399,
    compareAtPrice: null, // Optional: e.g. 699 to show subtle strike-through MRP
    currency: '₹',
    currencyCode: 'INR',
    shippingFee: 0,
    shippingLabel: 'Free',
    maxQuantity: 10,
    defaultSize: 'L',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Cut in a relaxed drop-shoulder silhouette with a wide boxy torso and structured ribbed collar. Built for effortless everyday wear with understated KAISEL branding on the chest and upper back.',
    /**
     * Product photos — replace the files inside /assets with your own photos
     * (keeping the same filenames) or update these paths directly.
     */
    images: [
      {
        src: 'assets/tee-front.jpg',
        alt: 'KAISEL Oversized Black T-Shirt — front lookbook view',
        label: 'Front'
      },
      {
        src: 'assets/tee-back.jpg',
        alt: 'KAISEL Oversized Black T-Shirt — back lookbook view',
        label: 'Back'
      },
      {
        src: 'assets/tee-flatlay.jpg',
        alt: 'KAISEL Oversized Black T-Shirt — flat-lay studio view',
        label: 'Flat Lay'
      },
      {
        src: 'assets/tee-detail.jpg',
        alt: 'KAISEL Oversized Black T-Shirt — collar and woven neck label close-up',
        label: 'Detail'
      }
    ],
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
          'Pre-shrunk, bio-washed matte black finish'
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
   * --------------------------------------------------------------
   * 1. razorpayKeyId: Paste your live or test Razorpay Key ID (e.g. "rzp_live_xxxxx").
   *    When empty, checkout runs in interactive Demo Mode so you can preview the full flow.
   * 2. upiId: Optional merchant UPI ID (e.g. "kaisel@oksbi") to show direct UPI pay intent.
   * 3. whatsappNumber: Optional digits with country code (e.g. "919876543210") to let
   *    customers send their order receipt straight to your WhatsApp after checkout.
   * 4. orderWebhookUrl: Optional endpoint (Formspree, Google Apps Script, Make, or API)
   *    that receives a JSON POST for every confirmed order.
   */
  payments: {
    razorpayKeyId: '',
    merchantName: 'KAISEL',
    themeColor: '#0D0D0D',
    upiId: '',
    whatsappNumber: '',
    orderWebhookUrl: ''
  }
};
