# Shopify Sales Landing Page

A drop-in Shopify theme section for a high-converting, fully optimized landing
page that lets customers order directly via JavaScript (AJAX) — no page
reloads, and the buy buttons stay working through storefront and theme-editor
updates.

## What's included

```
sections/landing-page.liquid        # markup + schema (settings/blocks)
assets/section-landing-page.css     # scoped styling, mobile-first
assets/section-landing-page.js      # AJAX cart logic, variant picker, countdown
templates/page.landing-page.json    # optional page template
```

## Features

- **Orders via JS, no reload**: Add to Cart / Order Now call Shopify's
  native `/cart/add.js` endpoint with `fetch`. Errors (out of stock,
  network issues) are caught and shown to the customer instead of breaking
  the page.
- **Variant picker**: auto-generated from the product's options; price,
  image, and availability update live as the customer picks options.
- **Buy Now**: adds to cart then sends the customer straight to
  `/checkout`.
- **Sticky mobile buy bar**: appears once the customer scrolls past the
  main buy box, so the CTA is always reachable.
- **Countdown timer, trust badges, features, testimonials, FAQ** — all
  editable as theme-editor blocks, no code changes needed.
- **SEO**: `Product` JSON-LD structured data, semantic headings, descriptive
  `alt` text pulled from the product/images.
- **Performance**: no external JS libraries, responsive `srcset` images,
  `loading="lazy"` on everything except the hero image, deferred script
  tag, CSS scoped to the section so it can't clash with your theme.
- **Accessibility**: keyboard-operable option pickers, `aria-live` status
  messages, native `<details>` FAQ accordion, visible focus states.

## Install (Shopify admin)

1. Go to **Online Store → Themes → Edit code** on the theme you want to add
   this to.
2. Under **Sections**, click **Add a new section**, name it
   `landing-page`, and paste in the contents of
   `sections/landing-page.liquid`.
3. Under **Assets**, add two new assets named `section-landing-page.css`
   and `section-landing-page.js`, and paste in the matching files from
   this folder.
4. (Optional) Under **Templates**, add a new **JSON template** for pages
   named `page.landing-page.json` and paste in the contents of
   `templates/page.landing-page.json`. This lets you assign the "Landing
   page" template to any Shopify page in **Online Store → Pages**.
5. In the theme customizer, add the **"Landing Page (Sales)"** section to
   any page (or open your new `page.landing-page` page) and:
   - Pick the **Product** to sell in the section settings.
   - Set your heading, hero image, colors, and countdown.
   - Add/edit **Trust badge**, **Feature**, **Testimonial**, and **FAQ**
     blocks from the block list.
6. Save and preview — the Add to Cart / Order Now buttons work
   immediately since they call Shopify's own cart API on your store's
   domain (no API keys or app setup required).

## Notes

- Works with any product, including ones with multiple variants
  (size/color/etc.) — the picker and price update automatically.
- If your theme's header shows a cart item count, add a `data-cart-count`
  attribute to that element and it will update automatically after each
  add-to-cart; otherwise listen for the `cart:updated` custom event
  dispatched on `document`.
- For best Core Web Vitals, also add
  `<link rel="preconnect" href="https://cdn.shopify.com">` to your
  theme's `<head>` (in `theme.liquid`) if it isn't already there.
