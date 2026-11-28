/* ======================================================
   EDIT THESE EACH WEEK — this is the only file you should
   need to touch to run a new drop.
   ====================================================== */
const CONFIG = {
  // When this week's drop closes for new requests (local time).
  // Format: "YYYY-MM-DDTHH:MM:SS"
  dropEndsAt: "2026-11-30T20:00:00",

  // Where and when people pick up their boxes (only shown as info —
  // anyone ordering through DiDi gets theirs delivered instead).
  pickup: {
    where: "TODO: ej. Starbucks Av. Nuevo León, Condesa",
    when: "TODO: ej. Domingo 30 de noviembre, 5–7 pm"
  },

  // How many boxes of EACH flavor you're making this week, and how many
  // are already claimed. Update "claimed" by hand as requests come in.
  flavors: {
    "Chocolate y Almendras": { total: 10, claimed: 0 },
    "Pistacho":              { total: 10, claimed: 0 },
    "Caja Mixta (6+6)":      { total: 5,  claimed: 0 }
  },

  // Your Google Form link (Forms → Send → link icon → copy).
  googleFormUrl: "https://forms.gle/TODO-REPLACE-WITH-YOUR-FORM-LINK",

  // WhatsApp number in international format, no symbols, e.g. "5215512345678"
  whatsappNumber: "5215500000000",

  // Your DiDi Food storefront link (or app order link).
  didiLink: "https://TODO-REPLACE-WITH-YOUR-DIDI-LINK",

  // General contact email, shown only in the footer (not used for orders).
  contactEmail: "hello@delishdiva.com"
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
  initBackendGlitch();
  initRaptureGlitch();
  document.getElementById("last-updated").textContent =
    new Date().toLocaleDateString("es-MX", { day:"numeric", month:"long", year:"numeric" });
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

/* ====================== Per-flavor stock ====================== */
function initFlavorStock(){
  let anyLeft = false;

  Object.entries(CONFIG.flavors).forEach(([flavor, info]) => {
    const left = Math.max(info.total - info.claimed, 0);
    if (left > 0) anyLeft = true;
    const pct = Math.min((info.claimed / info.total) * 100, 100);

    const wrap = document.querySelector(`.y-flavor-stock[data-flavor="${flavor}"]`);
    const pickBtn = document.querySelector(`.y-pick[data-flavor="${flavor}"]`);
    if (!wrap) return;

    wrap.querySelector(".y-stock-fill").style.width = pct + "%";
    const label = wrap.querySelector(".y-stock-label");

    if (left <= 0){
      label.textContent = `Se agotaron las ${info.total} cajas de este sabor.`;
      if (pickBtn){ pickBtn.disabled = true; pickBtn.textContent = "Agotado"; }
    } else {
      label.textContent = `Haciendo ${info.total} cajas esta semana — quedan ${left}.`;
    }
  });

  if (!anyLeft){
    document.getElementById("google-form-link").style.display = "none";
    document.getElementById("order-closed-note").hidden = false;
  }
}

/* ====================== Flavor card → scroll to order ====================== */
function initFlavorPicks(){
  document.querySelectorAll(".y-pick").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      document.getElementById("pedir").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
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
  document.getElementById("google-form-link").href = CONFIG.googleFormUrl;
}

/* ====================== WhatsApp quick link ====================== */
function initWhatsapp(){
  const msg = encodeURIComponent("Hola! Quiero pedir una caja de DelishDiva");
  document.getElementById("whatsapp-link").href =
    `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
}

/* ====================== DiDi link ====================== */
function initDidi(){
  document.getElementById("didi-link").href = CONFIG.didiLink;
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

/* ====================== Ambient "hacked backend" flicker ======================
   A rare, brief flicker on the status clock — a wink that this pretty little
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
   Fires once, 1–2 minutes after the real site loads: cracks, a low-poly fish
   flying past, a big warning box — then it just stops. Skipped entirely for
   reduced motion, and only once per page load (not recurring). */
function initRaptureGlitch(){
  if (reduceMotion) return;

  const delay = 60000 + Math.random() * 60000; // 60–120s
  setTimeout(() => {
    document.body.classList.add("rapture-active");
    setTimeout(() => document.body.classList.remove("rapture-active"), 10000);
  }, delay);
}
