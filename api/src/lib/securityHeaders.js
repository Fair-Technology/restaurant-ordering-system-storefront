// Security headers for every storefront HTML response.
//
// This is the ONE hand-written copy. `staticwebapp.config.json`'s `globalHeaders` is GENERATED from it
// (scripts/generate-staticwebapp-config.mjs) and `shell.js` imports it directly, so the two are never edited
// independently. Azure SWA applies globalHeaders to static files but NOT to managed-Function responses.

export const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://js.stripe.com https://*.js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.azurewebsites.net https://api.stripe.com; frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
};

// Lowercase keys, for Node / Azure Functions response objects.
export const SECURITY_HEADERS_LOWER = Object.fromEntries(
  Object.entries(SECURITY_HEADERS).map(([k, v]) => [k.toLowerCase(), v]),
);
