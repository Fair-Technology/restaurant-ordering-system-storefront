# Storefront header

The top of every shop page (menu, checkout, order status, legal, report) is `src/shared/NavBar.tsx`.
Its look depends on `branding.showHero` and the screen width.

## Three states

| State | What shows |
|---|---|
| **Banner on** (`showHero` true) | 64px bar: logo (+name), DE/EN (from `sm`), active-order pill, cart. On the shop page the cover banner and `ShopIntro` (name, address, status badge) follow, unchanged. |
| **Banner off, desktop/tablet** (from `md`) | One 64px row: logo (+name) · divider · address · status badge, then DE/EN (from `sm`) and cart on the right. `ShopIntro` is not rendered. |
| **Banner off, phone** (below `md`) | Row 1: logo (+name), cart, hamburger. Row 2 (thin line, scrolls away; only row 1 is sticky): address left, status badge right. No DE/EN in the bar. |

Between `sm` and `md` the bar has DE/EN and no hamburger, and the address/badge sit on the thin second line.

`CategoryFilterBar` sticks at `top: 64px`, which is the sticky bar's height in every state.

The status badge (`src/features/shop/ShopStatusBadge.tsx`) is shared by `ShopIntro` and the compact bar. Precedence:
offline, then ordering paused, then dated closure, then opening hours.

## Logo and name

`showsShopName(logoUrl, logoIncludesName)` in `src/shared/ShopLogo.tsx`:

| `logoUrl` | `logoIncludesName` | Shows |
|---|---|---|
| set | false / absent | logo and name |
| set | true | logo only |
| none | any | initials badge and name |

In the compact bar on the shop page the name is always the page's `<h1>`; with a logo-only view it is `sr-only`.

On phones (below `sm`) the name wraps onto up to two lines at `text-sm` and is only cut after the second line; an uploaded wide logo is capped at 72px wide so the name keeps room. From `sm` up the name is one line at `text-xl` with an ellipsis. The name is always left-aligned next to the logo/mark.
Other pages keep their own `<h1>`.

## Phone menu (hamburger)

`src/shared/NavMenu.tsx`, phones only (below `sm`), in every banner state, also when `hideCart` is set.
A right-hand side panel with, in order:

1. **Language**: pill buttons for the same languages the desktop switcher offers (shop page only; hidden for one language). Choosing applies it and closes the panel.
2. **Restaurant**: *Opening hours* (scrolls to `#shop-info`, or opens `/shops/:slug#shop-info` from other pages), *Get directions* (the Google Maps route link from `routeUrl`). Each is left out when the shop has no hours / address.
3. **Legal**: Legal notice, Terms, Withdrawal policy, Privacy (`/shops/:slug/legal/:doc`), Report illegal content (`/shops/:slug/report`).

No phone number appears in the panel. `Footer.tsx` is unchanged.

Behaviour comes from `useModalFocus`: Escape closes, a tap on the backdrop closes, choosing any item closes,
Tab/Shift+Tab stay inside, page scroll is locked, and focus returns to the hamburger button.

Test ids: `nav-menu-button`, `nav-menu`, `nav-menu-panel`, `nav-menu-backdrop`, `nav-menu-close`,
`nav-menu-language-<code>`, `nav-menu-hours`, `nav-menu-directions`, `compact-address`, `compact-status`, `compact-info-line`.
(The old phone switcher had no test id of its own.)
