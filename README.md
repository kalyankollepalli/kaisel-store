# KAISEL — Minimalist Streetwear Brand Website

Live website: [kalyankollepalli.github.io/kaisel-store](https://kalyankollepalli.github.io/kaisel-store/)

## Sections & Features
- **Hero Campaign Banner** (`#home`): Full-bleed editorial lookbook lead with quick CTAs (`Shop Drop 01`, `View Lookbook`)
- **Flagship Product Showcase** (`#shop`): Oversized Black T-Shirt (`₹399`, `S`–`XXL`) with 4-photo swipeable gallery, Inches/CM size guide, quantity stepper, `Buy Now`, and `Add to Bag`
- **Drop 01 Collection Grid** (`#collection`): Oversized Black Tee (`₹399`), Oversized Bone Tee (`₹399`), and Essential Duo Pack (`₹749`, save `₹49`) with inline size pickers and 1-tap `Add to Bag`
- **Lookbook Gallery** (`#lookbook`): Asymmetric campaign grid with tap-to-zoom lightbox navigation
- **About KAISEL** (`#about`): Brand story alongside woven neck-label detail & core garment specs
- **Contact & Instagram** (`#contact`): Instagram handle link, email support, India shipping note, and validated message form
- **Shopping Bag Drawer**: Persistent multi-item, multi-size cart (`localStorage`) with quantity controls and checkout
- **2-Step Checkout Modal**: Name, Phone (`+91`), Address, Pincode (with live lookup), online payment selector (UPI / Card / Netbanking, Razorpay-ready), and order receipt (`KSL-XXXXXX`)

## Easy Customization (`config.js`)
Edit `config.js` to:
- Swap product photos (or replace files inside `assets/`)
- Update pricing, sizes, descriptions, or add more products to `catalog`
- Set your real Instagram URL (`brand.instagramUrl` & `brand.instagramHandle`)
- Connect live Razorpay payments (`payments.razorpayKeyId`)
- Add your WhatsApp number (`payments.whatsappNumber`) or webhooks (`orderWebhookUrl` / `contactWebhookUrl`)

> **Security Note:** When accepting real payments, always verify Razorpay payment signatures on a server/edge function using your Razorpay Secret Key before fulfilling orders.
