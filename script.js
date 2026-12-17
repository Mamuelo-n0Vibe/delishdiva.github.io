/* ======================================================
   EDIT THESE EACH WEEK — this is the only file you should
   need to touch to run a new drop.
   ====================================================== */
const CONFIG = {
  // When this week's drop closes for new requests (local time).
  // Format: "YYYY-MM-DDTHH:MM:SS"
  dropEndsAt: "2026-12-18T23:59:59",

  // Where and when people pick up their boxes (only shown as info.
  // Anyone ordering through DiDi gets theirs delivered instead).
  pickup: {
    where: "Monumento a Abraham Lincoln, Calle Julio Verne, Polanco, Miguel Hidalgo",
    when: "Sabado 19 de diciembre, 10am-1pm"
  },

  // Chocolate y Almendras and Pistacho are tracked by individual cookie
  // (unit: "cookies") since they're single-flavor pools. Caja Mixta is a
  // fixed bundle, so it stays tracked by box (unit: "boxes"). Update
  // "claimed" by hand as requests come in.
  flavors: {
    "Chocolate y Almendras": { unit: "cookies", total: 60, claimed: 32 },
    "Pistacho":              { unit: "cookies", total: 60, claimed: 36 },
    "Caja Mixta (6+6)":      { unit: "boxes",   total: 10,   claimed: 7 }
  },

  // Your Google Form link (Forms → Send → link icon → copy).
  googleFormUrl: "https://forms.gle/Cqq3rc6m7crm2Hju8",

  // WhatsApp number in international format, no symbols, e.g. "5215512345678"
  whatsappNumber: "559616485623",

  // Your DiDi Food storefront link (or app order link).
  didiLink: "https://www.didi-food.com/es-MX/food/search?q=delish%20diva&search_word_source",

  // General contact email, shown only in the footer (not used for orders).
  contactEmail: "contact.delishdiva@gmail.com",

  // ===== MCCI donation tracker =====
  // Update after each of the first three drops. status: "pending" |
  // "raised" (money in, not yet donated) | "donated" (done, proof posted).
  // raised / donated are pesos as plain numbers, or null until known.
  mcciDonation: {
    drops: [
      { label: "Drop 1", status: "pending", raised: null, donated: null, proofUrl: null },
      { label: "Drop 2", status: "pending", raised: null, donated: null, proofUrl: null },
      { label: "Drop 3", status: "pending", raised: null, donated: null, proofUrl: null }
    ]
  },

  // ===== Fish-catch discount game (Hawkes process, see below) =====
  fishGame: {
    // A Firebase Realtime Database REST URL (free tier is plenty).
    // Leave the TODO in place to keep the game off until you set one up.
    dbUrl: "https://console.firebase.google.com/project/delish-diva-database/database/delish-diva-database-default-rtdb/data/~2F",
    pollSeconds: 20,        // how often a visitor's browser checks for a catch
    highStockRatio: 0.6,    // "cookie counter high": remaining/total must exceed this
    lowOrderRatio: 0.25,    // "low current orders": claimed/total must be under this
    maxCatchesPerDay: 5,    // hard safety cap, regardless of the math below
    discountCode: "PEZDORADO15"
  }
};

/* ====================== Glitch transition ====================== */
const SEEN_KEY = "dd_has_seen_glitch";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function enterY2K(instant){
  if (document.body.classList.contains("phase-y2k")) return;
  if (instant || reduceMotion){
    document.body.classList.remove("phase-bland");
    document.body.classList.add("phase-y2k");
    return;
  }
  if (document.body.classList.contains("glitching")) return;
  document.body.classList.add("glitching");
  setTimeout(() => {
    document.body.classList.remove("phase-bland", "glitching");
    document.body.classList.add("phase-y2k");
  }, 650);
}

document.addEventListener("DOMContentLoaded", () => {
  // Returning visitors skip the bland intro.
  if (localStorage.getItem(SEEN_KEY) === "1"){
    enterY2K(true);
  } else {
    setTimeout(() => enterY2K(false), 4000);
  }
  localStorage.setItem(SEEN_KEY, "1");

  document.getElementById("order-btn-bland").addEventListener("click", (e) => {
    e.preventDefault();
    enterY2K(false);
  });
  document.getElementById("skip-link").addEventListener("click", (e) => {
    e.preventDefault();
    enterY2K(false);
  });

  initClock();
  initDeadline();
  initFlavorStock();
  initFlavorPicks();
  initPickupInfo();
  initGoogleForm();
  initWhatsapp();
  initDidi();
  initFooterContact();
  initMcciTable();
  initBackendGlitch();
  initRaptureGlitch();
  initFishGame();
  document.getElementById("last-updated").textContent =
    new Date().toLocaleDateString("es-MX", { day:"numeric", month:"long", year:"numeric" });

  document.getElementById("fish-modal-close").addEventListener("click", () => {
    document.getElementById("fish-modal").classList.remove("show");
  });
});

/* ====================== Live clock (real, local time) ====================== */
function initClock(){
  const el = document.getElementById("clock");
  function tick(){
    el.textContent = new Date().toLocaleTimeString("es-MX", { hour12:false });
  }
  tick();
  setInterval(tick, 1000);
}

/* ====================== Deadline: readable date + live countdown ====================== */
function initDeadline(){
  const end = new Date(CONFIG.dropEndsAt).getTime();

  document.getElementById("deadline-readable").textContent =
    new Date(end).toLocaleString("es-MX", {
      weekday: "long", day: "numeric", month: "long",
      hour: "numeric", minute: "2-digit", hour12: true
    });

  const dEl = document.getElementById("cd-d"),
        hEl = document.getElementById("cd-h"),
        mEl = document.getElementById("cd-m"),
        sEl = document.getElementById("cd-s");

  function pad(n){ return String(n).padStart(2, "0"); }

  function tick(){
    const diff = end - Date.now();
    if (diff <= 0){
      document.getElementById("countdown").textContent = "Cerrado";
      clearInterval(timer);
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    dEl.textContent = pad(d); hEl.textContent = pad(h);
    mEl.textContent = pad(m); sEl.textContent = pad(s);
  }
  tick();
  const timer = setInterval(tick, 1000);
}

/* ====================== Per-flavor stock (cookies or boxes) ====================== */
function initFlavorStock(){
  let anyLeft = false;

  Object.entries(CONFIG.flavors).forEach(([flavor, info]) => {
    const left = Math.max(info.total - info.claimed, 0);
    if (left > 0) anyLeft = true;
    const pct = Math.min((info.claimed / info.total) * 100, 100);
    const unitWord = info.unit === "cookies" ? "galletas" : "cajas";

    const wrap = document.querySelector(`.y-flavor-stock[data-flavor="${flavor}"]`);
    const pickBtn = document.querySelector(`.y-pick[data-flavor="${flavor}"]`);
    if (!wrap) return;

    wrap.querySelector(".y-stock-fill").style.width = pct + "%";
    const label = wrap.querySelector(".y-stock-label");

    if (left <= 0){
      label.textContent = `Se agotaron las ${info.total} ${unitWord} de este sabor.`;
      if (pickBtn){ pickBtn.disabled = true; pickBtn.textContent = "Agotado"; }
    } else {
      label.textContent = `Haciendo ${info.total} ${unitWord} esta semana. Quedan ${left}.`;
    }
  });

  if (!anyLeft){
    const formLink = document.getElementById("howto-form-link");
    const note = document.getElementById("form-closed-note");
    if (formLink) formLink.style.display = "none";
    if (note) note.hidden = false;
  }
}

/* ====================== Flavor card → scroll to order ====================== */
function initFlavorPicks(){
  document.querySelectorAll(".y-pick").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      document.getElementById("como-pedir").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
}

/* ====================== Pickup info ====================== */
function initPickupInfo(){
  document.getElementById("pickup-where").textContent = CONFIG.pickup.where;
  document.getElementById("pickup-when").textContent = CONFIG.pickup.when;
}

/* ====================== Google Form link ====================== */
function initGoogleForm(){
  document.getElementById("howto-form-link").href = CONFIG.googleFormUrl;
}

/* ====================== WhatsApp links ====================== */
function initWhatsapp(){
  const specialtyMsg = encodeURIComponent("Hola! Quiero platicar sobre un pedido especial de DelishDiva");
  document.getElementById("howto-whatsapp-link").href =
    `https://wa.me/${CONFIG.whatsappNumber}?text=${specialtyMsg}`;
}

/* ====================== DiDi link ====================== */
function initDidi(){
  document.getElementById("howto-didi-link").href = CONFIG.didiLink;
}

/* ====================== Footer contact ====================== */
function initFooterContact(){
  const emailLink = document.getElementById("footer-email");
  emailLink.href = `mailto:${CONFIG.contactEmail}`;
  emailLink.textContent = CONFIG.contactEmail;

  const msg = encodeURIComponent("Hola, tengo una pregunta sobre DelishDiva");
  document.getElementById("footer-whatsapp").href =
    `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
}

/* ====================== MCCI donation tracker ======================
   Renders honestly from CONFIG: everything starts as "pending" until you
   update it after a real drop. Never fill this in with numbers that
   haven't actually happened yet. */
function initMcciTable(){
  const container = document.getElementById("mcci-table");
  if (!container) return;

  const statusLabel = {
    pending: "Pendiente",
    raised: "Recaudado, donación pendiente",
    donated: "Donado"
  };

  const headRow = `<div class="y-mcci-row y-mcci-head">
    <span>Drop</span><span>Estado</span><span>Recaudado</span><span>Donado</span><span>Comprobante</span>
  </div>`;

  const rows = CONFIG.mcciDonation.drops.map(d => {
    const raisedText = d.raised != null ? `$${d.raised}` : "—";
    const donatedText = d.donated != null ? `$${d.donated}` : "—";
    const proofText = d.proofUrl
      ? `<a href="${d.proofUrl}" target="_blank" rel="noopener">ver</a>`
      : "—";
    return `<div class="y-mcci-row">
      <span>${d.label}</span>
      <span>${statusLabel[d.status] || d.status}</span>
      <span>${raisedText}</span>
      <span>${donatedText}</span>
      <span>${proofText}</span>
    </div>`;
  }).join("");

  container.innerHTML = headRow + rows;
}

/* ====================== Ambient "hacked backend" flicker ======================
   A rare, brief flicker on the status clock, a wink that this pretty little
   site is held together with duct tape. Off entirely for reduced motion. */
function initBackendGlitch(){
  if (reduceMotion) return;

  const lines = [
    "SELECT * FROM cajas;",
    "stock.json synced",
    "greenwashing_filter: OFF",
    "patched by hand, no VC money"
  ];
  const widget = document.getElementById("status-widget");
  const glitchLine = widget.querySelector(".status-glitch-line");

  function flicker(){
    glitchLine.textContent = lines[Math.floor(Math.random() * lines.length)];
    widget.classList.add("status-glitching");
    setTimeout(() => widget.classList.remove("status-glitching"), 900);
  }

  function schedule(){
    const delay = 20000 + Math.random() * 15000; // every 20–35s
    setTimeout(() => { flicker(); schedule(); }, delay);
  }
  schedule();
}

/* ====================== Rare 10s "rapture" glitch easter egg ======================
   Fires once, 1–2 minutes after the real site loads: cracks, the fish
   flying past, a big warning box, then it just stops. Skipped entirely
   for reduced motion, and only once per page load (not recurring). */
function initRaptureGlitch(){
  if (!CONFIG.raptureGlitchEnabled) return;
  if (reduceMotion) return;

  const delay = 60000 + Math.random() * 60000; // 60–120s
  setTimeout(() => {
    document.body.classList.add("rapture-active");
    setTimeout(() => document.body.classList.remove("rapture-active"), 10000);
  }, delay);
}

/* ======================================================================
   FISH-CATCH DISCOUNT GAME — a Hawkes process (self-exciting point process)

   Honesty check first: a plain static site has no shared memory between
   different visitors' browsers. For one person catching the fish to
   actually raise the odds for three real other people (not just the same
   browser), everyone's browser needs to read and write ONE shared,
   public counter somewhere. That's what dbUrl below is: a free Firebase
   Realtime Database, talked to directly over its REST API (no SDK, no
   backend code to write). Until you set one up and paste its URL in,
   this feature quietly does nothing.

   The math: intensity λ(t) = μ + Σ α·exp(-β·(t - t_i)) over past catches
   t_i. μ is a tiny constant baseline (the "very, very low" rate). Each
   past catch adds a temporary bump that decays over a couple of minutes,
   so a catch makes the NEXT few catches more likely, then the excitement
   fades. The branching ratio (α/β, the expected number of "child"
   catches a single catch triggers) is tuned to a high-but-stable ~0.65:
   a true Hawkes process with a ratio at or above 1 never settles down,
   so this keeps the cascade real without letting it run away forever.
   maxCatchesPerDay is a second, simpler backstop on top of that.
   ====================================================================== */
function initFishGame(){
  const cfg = CONFIG.fishGame;
  if (!cfg.dbUrl || cfg.dbUrl.includes("TODO")) return; // not set up yet
  if (localStorage.getItem("dd_fish_caught") === "1") return; // one win per browser

  const MU = 0.00003;                 // baseline intensity per second
  const BETA = Math.log(2) / 150;     // excitation half-life: 150s
  const ALPHA = BETA * 0.65;          // branching ratio ≈ 0.65 (stable, not explosive)

  function stockSnapshot(){
    const pools = Object.values(CONFIG.flavors).filter(f => f.unit === "cookies");
    const total = pools.reduce((s, f) => s + f.total, 0);
    const claimed = pools.reduce((s, f) => s + f.claimed, 0);
    if (total === 0) return null;
    return { remainingRatio: (total - claimed) / total, claimedRatio: claimed / total };
  }

  async function poll(){
    const snap = stockSnapshot();
    if (!snap) return;
    if (snap.remainingRatio < cfg.highStockRatio) return;  // cookie counter not high enough
    if (snap.claimedRatio > cfg.lowOrderRatio) return;      // orders aren't low right now

    try {
      const res = await fetch(`${cfg.dbUrl}/fishEvents.json?orderBy="$key"&limitToLast=200`);
      const data = await res.json();
      const now = Date.now();
      const allTimes = data ? Object.values(data) : [];

      const todayCount = allTimes.filter(t => now - t < 24 * 60 * 60 * 1000).length;
      if (todayCount >= cfg.maxCatchesPerDay) return; // safety cap, no matter the math

      const recent = allTimes.filter(t => now - t < 20 * 60 * 1000); // last 20 min feed the intensity
      let lambda = MU;
      for (const t of recent){
        lambda += ALPHA * Math.exp(-BETA * ((now - t) / 1000));
      }

      const pCatch = 1 - Math.exp(-lambda * cfg.pollSeconds);
      if (Math.random() < pCatch){
        await fetch(`${cfg.dbUrl}/fishEvents.json`, {
          method: "POST",
          body: JSON.stringify(now)
        });
        localStorage.setItem("dd_fish_caught", "1");
        showFishCatch();
      }
    } catch (e) {
      // offline, misconfigured, or blocked: fail quietly, never break the page
    }
  }

  poll();
  setInterval(poll, cfg.pollSeconds * 1000);
}

function showFishCatch(){
  const modal = document.getElementById("fish-modal");
  document.getElementById("fish-code").textContent = CONFIG.fishGame.discountCode;
  const msg = encodeURIComponent(`Pesqué al pez. Código: ${CONFIG.fishGame.discountCode}`);
  document.getElementById("fish-whatsapp").href =
    `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
  modal.classList.add("show");
}
