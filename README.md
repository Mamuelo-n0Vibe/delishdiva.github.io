# DelishDiva site

A two-act site: it loads as a bland, generic bakery page, then glitches into
the real Y2K-styled DelishDiva brand after ~4 seconds (or immediately if you
click "Ordenar" or the "¿Ya nos conoces?" link in the corner). Returning
visitors skip straight to the real site.

## Files

- `index.html` — all page content (both phases)
- `style.css` — all styling, including the glitch transition
- `script.js` — **the only file you need to edit week to week**
- `assets/` — your logo files
- `CNAME` — your custom domain (delishdiva.com)

## Before you publish, edit `script.js`

At the top there's a `CONFIG` object with everything you'll touch weekly:

```js
dropEndsAt: "2026-11-30T20:00:00",   // when requests close this week

pickup: {
  where: "...",                      // where people pick up their boxes
  when: "..."                        // date/time window for pickup
},

flavors: {
  "Chocolate y Almendras": { total: 10, claimed: 0 },
  "Pistacho":              { total: 10, claimed: 0 },
  "Caja Mixta (6+6)":      { total: 5,  claimed: 0 }
},

googleFormUrl: "...",   // TODO: your real Google Form link
whatsappNumber: "...",  // TODO: your real WhatsApp, intl format, digits only
didiLink: "...",        // TODO: your real DiDi storefront/order link
contactEmail: "..."     // general contact email shown in the footer only
```

Every week before you announce a new drop: update `dropEndsAt`, the pickup
info, and reset each flavor's `total`/`claimed`. As requests come in during
the week, bump `claimed` up by hand for whichever flavor was picked — the
stock bar and "quedan X" text on each flavor card update automatically.

Before you go live the first time, replace the three placeholder links
(`googleFormUrl`, `whatsappNumber`, `didiLink`) with your real ones.

## How ordering works (no backend needed)

There's no cart and no custom form on the page itself — "Llenar formulario
de pedido" links straight to a Google Form you build and own, so your
responses land in a Google Sheet automatically. There's also a direct
WhatsApp link, and a separate DiDi link for anyone who'd rather have it
delivered through DiDi (at the DiDi price, since that's a different
ordering channel entirely).

## Pricing shown on the site

Each flavor card shows two final prices side by side — "Directo" (pickup
or WhatsApp-coordinated orders) and "DiDi" (orders placed through DiDi,
where the higher price already covers DiDi's commission). No cost
breakdowns are shown anywhere on the public site — just the two prices a
customer actually pays.
