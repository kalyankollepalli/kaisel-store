# KAISEL — Single-Product Online Store

A clean, mobile-first online store for the **KAISEL Oversized Black T-Shirt** (`₹399`, sizes `S`–`XXL`).

## What's Included
- Swipeable 4-photo editorial gallery with thumbnail strip & zoom lightbox
- Size selector (`S`, `M`, `L`, `XL`, `XXL`) with Inches / CM size guide
- Live quantity stepper & mobile sticky bottom `Buy Now` bar
- 2-step checkout sheet:
  1. Order form: **Name, Phone (+91), Delivery Address, Pincode** (with live Indian pincode lookup)
  2. Online payment: **UPI, Credit/Debit Card, Netbanking** (Razorpay-ready + preview mode out of the box)
  3. Order receipt screen with Order ID, copy button, and optional WhatsApp confirmation

## Swap In Your Own Product Photos
Replace the files in `assets/` with your real product photos (keeping the same filenames), or edit the `images` list in `config.js`:
- `assets/tee-front.jpg`
- `assets/tee-back.jpg`
- `assets/tee-flatlay.jpg`
- `assets/tee-detail.jpg`

## Connect Live Online Payments & Order Tracking
Open `config.js` and fill in:
- `payments.razorpayKeyId`: Your Razorpay Key ID (`rzp_live_...` or `rzp_test_...`). Once added, checkout opens live Razorpay payments automatically.
- `payments.whatsappNumber`: Digits with country code (e.g. `919876543210`) to add a "Send Order on WhatsApp" button on the confirmation screen.
- `payments.orderWebhookUrl`: Optional Google Apps Script / Formspree / Make webhook URL to receive confirmed orders as JSON.

> **Security Note:** For production payments, also verify Razorpay payment signatures on a server/edge function using your Razorpay Secret Key before fulfilling orders. Never put your Razorpay Secret Key inside frontend JavaScript.

## Deploy in Under 2 Minutes (Free Live Link)
- **Netlify Drop (Fastest, no account setup needed via CLI/drag):** Visit [app.netlify.com/drop](https://app.netlify.com/drop) and drag the `kaisel-store` folder onto the page to get an instant HTTPS live URL.
- **Vercel:** Push this folder to GitHub, import into [vercel.com/new](https://vercel.com/new), and click **Deploy** (zero build command needed).
- **GitHub Pages:** Push to a GitHub repo → **Settings → Pages → Deploy from branch (`main`, `/root`)**.
