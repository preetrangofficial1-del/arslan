# Virrora Add-to-Cart Fix

Record of the fix applied directly to the Virrora.pk Shopify store
(`cp0ie1-63.myshopify.com`) on 2026-08-13.

## What was wrong

The store's real product landing page design lives in the default
`templates/product.json` template, inside a Custom Liquid section
(`custom_liquid_FY7LVM`). It already matched the store's brand
(maroon/gold/cream) and had a working "Buy It Now" (AJAX) button, but
the "Add to Cart" button was a plain HTML form submit — clicking it
caused a full page reload instead of adding to cart via JavaScript.

Separately, an earlier attempt at this task added a different, generic
custom landing-page section (see `../sections/landing-page.liquid`) and
assigned it to the AMBERLINE-2PC(EMB) product via a template override.
That was a regression: it replaced the store's real, on-brand design
with a plainer one. This was reverted by clearing the product's
`templateSuffix` back to the default.

## What was fixed

In `templates_product.json` (the store's real `templates/product.json`),
inside the `custom_liquid_FY7LVM` section's `custom_liquid` setting:

- Added a `<p id="vpStatus">` status element under the buy buttons.
- Added a `submit` event listener on `#vpForm` that calls
  `preventDefault()` and posts to `/cart/add.js` via `fetch`, updating
  the cart count and showing an inline success/error message — matching
  the AJAX behavior "Buy It Now" already had, with no page reload.

This was pushed to a duplicated, unpublished preview theme
(`Virrora – Add to Cart Fix (Preview)`) — the live/published theme was
never written to directly. The store owner reviewed the preview and
published it themselves via Shopify admin.
