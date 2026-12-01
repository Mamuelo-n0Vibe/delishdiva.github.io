# DelishDiva site

A two-act site: it loads as a bland, generic bakery page, then glitches into
the real Y2K-styled DelishDiva brand after ~4 seconds (or immediately if you
click "Ordenar" or the "¿Ya nos conoces?" link in the corner). Returning
visitors skip straight to the real site.

## Files

- `index.html` — all page content (both phases)
- `style.css` — all styling, including the glitch transitions
- `script.js` — **the only file you need to edit week to week**
- `assets/` — your logos and the fish gif
- `CNAME` — your custom domain (delishdiva.com)

## Page order (phase 2, the real site)

Hero → **Cómo pedir** (the three ordering channels: Formulario, DiDi,
WhatsApp) → **Drop de esta semana** (flavors, prices, stock, pickup info)
→ **Sobre DelishDiva** (the long version: greenwashing, the MCCI pledge,
the donation tracker) → footer.

## Before you publish, edit `script.js`

At the top there's a `CONFIG` object with everything you'll touch regularly:

```js
dropEndsAt: "...",   // when requests close this week

pickup: { where: "...", when: "..." },

flavors: {
  "Chocolate y Almendras": { unit: "cookies", total: 150, claimed: 0 },
  "Pistacho":              { unit: "cookies", total: 150, claimed: 0 },
  "Caja Mixta (6+6)":      { unit: "boxes",   total: 5,   claimed: 0 }
},

googleFormUrl: "...",   // TODO: your real Google Form link
whatsappNumber: "...",  // TODO: your real WhatsApp, intl format, digits only
didiLink: "...",        // TODO: your real DiDi storefront/order link
contactEmail: "..."     // general contact email, footer only
```

Chocolate and Pistacho are tracked by **individual cookie**, since they're
single-flavor pools (`unit: "cookies"`). Caja Mixta is tracked by **box**
(`unit: "boxes"`), since it's a fixed 6+6 bundle, not a flavor you can count
cookie by cookie. Every week: update `dropEndsAt`, the pickup info, and
reset each flavor's `claimed` to 0 and `total` to whatever you're actually
making. As requests come in, bump `claimed` up for whichever flavor was
picked.

## The MCCI donation tracker

```js
mcciDonation: {
  drops: [
    { label: "Drop 1", status: "pending", raised: null, donated: null, proofUrl: null },
    { label: "Drop 2", status: "pending", raised: null, donated: null, proofUrl: null },
    { label: "Drop 3", status: "pending", raised: null, donated: null, proofUrl: null }
  ]
}
```

This renders the public table in the "Sobre DelishDiva" section. It starts
completely honest (everything "pending", no numbers) and stays that way
until something has actually happened. After each of the first three
drops: change that drop's `status` to `"raised"` once you know the total,
fill in `raised`, then flip it to `"donated"` and fill in `donated` and
`proofUrl` (a link to a receipt, screenshot, or transfer confirmation)
once the donation is actually sent. Never fill in numbers for something
that hasn't happened yet, the whole point of this table is that it's true.

## The fish-catch discount game

A real Hawkes process (self-exciting point process), explained in detail
in the comments above `initFishGame()` in `script.js`. Short version: a
visitor can very rarely "catch the fish" and get a discount code for a
specialty WhatsApp order, and each catch temporarily raises the odds for
other visitors too, only while the cookie counter is high and orders are
low. This genuinely needs one piece of shared infrastructure a static
site doesn't have on its own: somewhere all visitors' browsers can read
and write the same small log of "someone just caught it" timestamps. The
fix is a free Firebase Realtime Database, talked to directly over its web
address (no coding, no backend to maintain):

1. Go to firebase.google.com, sign in, and click "Add project" (the free
   Spark plan is enough). Give it any name.
2. In the left sidebar, open "Build" → "Realtime Database", click "Create
   Database", pick a location, and start in **test mode**. Test mode means
   anyone can read and write it. That's fine here since the only thing
   stored is a list of timestamps, nothing private, but don't reuse this
   same database for anything sensitive later.
3. Once it's created, copy the URL shown at the top (it looks like
   `https://your-project-default-rtdb.firebaseio.com`).
4. Paste that into `CONFIG.fishGame.dbUrl` in `script.js`, replacing the
   `TODO` placeholder.

Until that URL is filled in, the game silently does nothing, no errors,
no broken page. `maxCatchesPerDay` in the same config block is a hard
cap: however the math works out, no more than that many discounts go out
in a rolling 24 hours.

## How ordering works (no backend needed otherwise)

"Cómo pedir" links straight to a Google Form you build and own (so
responses land in a Google Sheet automatically), your real WhatsApp
number for specialty orders, and your DiDi storefront. There's no cart
and no custom form on the page itself.

## Pricing shown on the site

Each flavor card shows two final prices side by side: **Drop** (through
the form, cheaper, and the price that counts toward the MCCI donation)
and **DiDi** (pricier, since DiDi takes a cut, but delivered right away
with no waiting for the drop). No cost breakdowns are shown anywhere on
the public site, just the two prices a customer actually pays.
