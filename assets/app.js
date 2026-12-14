// Enzo Studios · gemeinsame Funktionen für alle Seiten

const SHIPPING = 4.95;
const CONTACT_EMAIL = "info@enzostudios.de";
// Optional: Adresse eines Formulardienstes (z. B. Web3Forms oder Formspree).
// Leer = das Kontaktformular öffnet das E-Mail-Programm mit der fertigen Nachricht.
const CONTACT_ENDPOINT = "";

const euro = n => Number(n || 0).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const STATUS = { "ausverkauft": "Ausverkauft", "nicht-verfuegbar": "Derzeit nicht verfügbar", "verfuegbar": "Verfügbar" };
const isAvailable = p => p.status === "verfuegbar";
const setOf = p => (typeof SETS !== "undefined" && SETS[p.set]) || { name: p.set || "", full: p.set || "" };
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const ICON = {
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`
};

// ---------- Kopf- und Fußbereich ----------
function renderLayout() {
  const page = document.body.dataset.page || "";
  const link = (href, label, key) => `<a href="${href}"${page === key ? ' class="active" aria-current="page"' : ""}>${label}</a>`;
  const head = $("site-header");
  if (head) head.outerHTML = `
    <div class="progress" id="progress"></div>
    <header class="site" id="siteHeader"><div class="wrap nav">
      <a class="logo" href="./" aria-label="Enzo Studios, zur Startseite"><span class="brand"><img src="img/splash_screen.png" alt="Enzo Studios"></span></a>
      <nav class="nav-links" id="navLinks" aria-label="Hauptnavigation">
        ${link("digitalloesungen.html", "Digitallösungen", "digital")}
        ${link("development.html", "Development", "dev")}
        ${link("shop.html", "Shop", "shop")}
        ${link("ueber-uns.html", "Wer wir sind", "about")}
        ${link("kontakt.html", "Kontakt", "kontakt")}
      </nav>
      <div class="nav-right">
        <a class="account-btn${page === "konto" ? " active" : ""}" href="konto.html" aria-label="Mein Profil">${ICON.user}<span class="label">Profil</span></a>
        <button class="cart-btn" id="cartBtn" aria-label="Warenkorb öffnen">${ICON.bag}<span class="cart-count" id="cartCount">0</span></button>
        <button class="menu-btn" id="menuBtn" aria-label="Menü" aria-expanded="false">☰</button>
      </div>
    </div></header>`;
  const foot = $("site-footer");
  if (foot) foot.outerHTML = `
    <footer class="site"><div class="wrap">
      <div class="foot">
        <div>© ${new Date().getFullYear()} Enzo Studios · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div>
        <div><a href="digitalloesungen.html">Digitallösungen</a> · <a href="development.html">Development</a> · <a href="shop.html">Shop</a> · <a href="ueber-uns.html">Wer wir sind</a> · <a href="kontakt.html">Kontakt</a> · <a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a></div>
      </div>
      <p class="legal">Pokémon ist eine Marke von Nintendo, Creatures Inc. und GAME FREAK Inc. Enzo Studios steht in keiner Verbindung zu The Pokémon Company. Apple und App Store sind Marken von Apple Inc. Google Play und das Google Play-Logo sind Marken von Google LLC. Steam und das Steam-Logo sind Marken der Valve Corporation.</p>
    </div></footer>
    <div class="overlay" id="overlay"></div>
    <aside class="drawer" id="drawer" aria-label="Warenkorb">
      <div class="drawer-head"><h3>Warenkorb</h3><button class="icon-btn" id="closeDrawer" aria-label="Schließen">×</button></div>
      <div class="drawer-items" id="drawerItems"></div>
      <div class="drawer-foot">
        <div class="sum"><span>Zwischensumme</span><span id="subtotal">0,00 €</span></div>
        <div class="muted small">zzgl. Versand · keine USt. gem. § 19 UStG</div>
        <button class="btn btn-primary" id="checkoutBtn" style="width:100%;margin-top:16px">Zur Kasse</button>
      </div>
    </aside>
    <div class="modal" id="checkout" role="dialog" aria-modal="true"><div class="modal-card" id="checkoutCard"></div></div>`;
  const mb = $("menuBtn");
  if (mb) mb.onclick = () => { const open = $("navLinks").classList.toggle("open"); mb.setAttribute("aria-expanded", open); };
}

// ---------- Produktdarstellung ----------
function productBox(p) {
  if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`;
  const b = p.box || {};
  const light = b.tone !== "dark";
  const bg = light ? "linear-gradient(160deg,#f5f5f7,#a1a1a6)" : "linear-gradient(160deg,#3a3a3f,#141416)";
  const mark = p.set === "30" ? `30<small>JAHRE</small>` : p.set === "dh" ? `MEGA<small>DELTA</small>` : esc(setOf(p).name).slice(0, 8);
  return `<div class="box ${esc(b.shape || "")} ${light ? "" : "dark"}" style="background:${bg}"><span class="mark">${mark}</span><span>${esc(b.label || "")}</span></div>`;
}
const stamp = p => isAvailable(p) ? "" : `<span class="stamp">${STATUS[p.status] || "Nicht verfügbar"}</span>`;

function productCard(p) {
  return `<a class="card spot" href="produkt.html?p=${encodeURIComponent(p.id)}">
    <div class="product-visual">${productBox(p)}${stamp(p)}</div>
    <div class="card-body">
      <span class="set">${esc(setOf(p).name)}</span>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.short)}</p>
      <div class="price-row">${isAvailable(p) ? `<span class="price">${euro(p.price)}</span>` : `<span class="more">Details ansehen →</span>`}<span class="state">${isAvailable(p) ? "Verfügbar" : p.status === "ausverkauft" ? "Ausverkauft" : "Nicht verfügbar"}</span></div>
    </div>
  </a>`;
}

function renderGrid(el, list) {
  el.innerHTML = list.length ? list.map(productCard).join("") : `<div class="empty-state">Keine Produkte gefunden. Versuchen Sie einen anderen Suchbegriff oder Filter.</div>`;
  reveal(el.querySelectorAll(".card"), true);
}

function initShopPage() {
  const grid = $("productGrid");
  if (!grid) return;
  const chipsEl = $("setChips");
  if (chipsEl) chipsEl.innerHTML = `<button class="chip" data-filter="alle">Alle</button>` +
    Object.entries(SETS).map(([k, s]) => `<button class="chip" data-filter="${esc(k)}">${esc(s.name)}</button>`).join("");
  const params = new URLSearchParams(location.search);
  const state = { set: SETS[params.get("set")] ? params.get("set") : "alle", q: params.get("q") || "", sort: "empfohlen", onlyAvailable: false };
  const q = $("shopSearch"), sort = $("shopSort"), avail = $("shopAvailable");
  q.value = state.q;
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const apply = () => {
    if (chipsEl) chipsEl.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.filter === state.set));
    const words = norm(state.q).split(/\s+/).filter(Boolean);
    let list = PRODUCTS.filter(p =>
      (state.set === "alle" || p.set === state.set) &&
      (!state.onlyAvailable || isAvailable(p)) &&
      words.every(w => norm([p.name, p.short, setOf(p).name, setOf(p).full, (p.contents || []).join(" ")].join(" ")).includes(w)));
    if (state.sort === "preis-auf") list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === "preis-ab") list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "de"));
    $("resultCount").textContent = `${list.length} ${list.length === 1 ? "Produkt" : "Produkte"}`;
    renderGrid(grid, list);
  };
  if (chipsEl) chipsEl.onclick = e => { const c = e.target.closest("[data-filter]"); if (c) { state.set = c.dataset.filter; apply(); } };
  q.oninput = () => { state.q = q.value; apply(); };
  sort.onchange = () => { state.sort = sort.value; apply(); };
  avail.onchange = () => { state.onlyAvailable = avail.checked; apply(); };
  apply();
}

function initFeatured() {
  const el = $("featured");
  if (!el) return;
  let list = PRODUCTS.filter(p => p.featured);
  if (!list.length) list = PRODUCTS;
  renderGrid(el, list.slice(0, 4));
}

function initProductPage() {
  const el = $("productDetail");
  if (!el) return;
  const id = new URLSearchParams(location.search).get("p");
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) { el.innerHTML = `<div class="hint">Dieses Produkt wurde nicht gefunden. <a href="shop.html">Zum Shop</a></div>`; return; }
  const set = setOf(p);
  document.title = `${p.name} · ${set.name} · Enzo Studios`;
  const available = isAvailable(p);
  const notify = store.get("enzo-notify", []), wish = store.get("enzo-wish", []);
  el.innerHTML = `
    <div class="crumbs"><a href="shop.html">Shop</a> / <a href="shop.html?set=${encodeURIComponent(p.set)}">${esc(set.name)}</a></div>
    <div class="pd">
      <div class="product-visual large rv zoom">${productBox(p)}${stamp(p)}</div>
      <div class="rv">
        <div class="eyebrow">${esc(set.full)}</div>
        <h1>${esc(p.name)}</h1>
        ${available ? `<div class="price">${euro(p.price)}</div><div class="tax">Keine USt. gem. § 19 UStG · zzgl. Versand</div>` : ""}
        <div class="status-line"><span class="status-dot"></span>${STATUS[p.status] || ""}</div>
        <div class="btn-row">
          <button class="btn btn-primary" ${available ? `data-add="${esc(p.id)}"` : "disabled"}>${available ? "In den Warenkorb" : STATUS[p.status]}</button>
          ${available ? "" : `<button class="btn btn-ghost${notify.includes(p.id) ? " on" : ""}" id="notifyBtn">${notify.includes(p.id) ? "Wird vorgemerkt ✓" : "Vormerken"}</button>`}
          <button class="btn btn-ghost${wish.includes(p.id) ? " on" : ""}" id="wishBtn">${wish.includes(p.id) ? "Auf der Merkliste ✓" : "Auf die Merkliste"}</button>
          <a class="btn btn-ghost" href="mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Anfrage: " + p.name + " (" + set.name + ")")}">Anfragen</a>
        </div>
        <h2>Inhalt</h2>
        <ul class="contents">${(p.contents || []).map(c => `<li>${esc(c)}</li>`).join("")}</ul>
        <h2>Details</h2>
        <table>
          <tr><td>Erweiterung</td><td>${esc(set.full)}</td></tr>
          <tr><td>Erscheinung</td><td>${esc(p.release)}</td></tr>
          <tr><td>Sprache</td><td>Deutsch</td></tr>
          <tr><td>Zustand</td><td>Neu, original verschweißt</td></tr>
          <tr><td>Zahlung</td><td>PayPal</td></tr>
        </table>
      </div>
    </div>`;
  const toggle = (key, btnId, on, off) => {
    const b = $(btnId); if (!b) return;
    b.onclick = () => {
      let l = store.get(key, []);
      l = l.includes(p.id) ? l.filter(x => x !== p.id) : [...l, p.id];
      store.set(key, l);
      const active = l.includes(p.id);
      b.classList.toggle("on", active); b.textContent = active ? on : off;
    };
  };
  toggle("enzo-notify", "notifyBtn", "Wird vorgemerkt ✓", "Vormerken");
  toggle("enzo-wish", "wishBtn", "Auf der Merkliste ✓", "Auf die Merkliste");
  const more = $("moreProducts");
  if (more) renderGrid(more, PRODUCTS.filter(x => x.set === p.set && x.id !== p.id).slice(0, 4));
  reveal(el.querySelectorAll(".rv"));
}

// ---------- Spiele: Coming-soon-Feld ----------
function initGames() {
  document.querySelectorAll("[data-soon]").forEach(b => b.addEventListener("click", e => {
    e.preventDefault();
    $(b.dataset.soon).querySelector(".soon").classList.add("open");
  }));
  document.querySelectorAll("[data-close-soon]").forEach(b => b.addEventListener("click", () => b.closest(".soon").classList.remove("open")));
  document.querySelectorAll(".soon").forEach(s => s.addEventListener("click", e => { if (e.target === s) s.classList.remove("open"); }));
}

// ---------- Kontaktformular ----------
function initContact() {
  const f = $("contactForm");
  if (!f) return;
  const prof = store.get("enzo-profile", {});
  ["name", "email", "company"].forEach(k => { if (prof[k] && f.elements[k]) f.elements[k].value = prof[k]; });
  const params = new URLSearchParams(location.search);
  if (params.get("thema") && f.elements.topic) f.elements.topic.value = params.get("thema");
  const pid = params.get("produkt");
  const prod = pid && typeof PRODUCTS !== "undefined" && PRODUCTS.find(p => p.id === pid);
  if (prod) f.elements.message.value = `Anfrage zu: ${prod.name} (${setOf(prod).name})\n\n`;
  const out = $("contactResult");
  f.onsubmit = async e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    const topic = f.elements.topic.selectedOptions[0].textContent;
    const subject = `Anfrage über die Website: ${topic}`;
    const body = `Name: ${d.name}\nE-Mail: ${d.email}\n${d.company ? "Unternehmen: " + d.company + "\n" : ""}Thema: ${topic}\n\n${d.message}`;
    if (CONTACT_ENDPOINT) {
      try {
        const r = await fetch(CONTACT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...d, subject }) });
        if (!r.ok) throw new Error(r.status);
        out.className = "notice ok"; out.innerHTML = "<strong>Danke für Ihre Nachricht.</strong> Wir melden uns so schnell wie möglich bei Ihnen.";
        f.reset();
      } catch (err) {
        out.className = "notice err"; out.textContent = `Das Senden hat nicht geklappt. Bitte schreiben Sie uns direkt an ${CONTACT_EMAIL}.`;
      }
      return;
    }
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    out.className = "notice ok";
    out.innerHTML = `<strong>Ihr E-Mail-Programm öffnet sich mit der fertigen Nachricht.</strong> Bitte dort nur noch auf Senden klicken. Falls sich nichts öffnet, schreiben Sie uns an <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`;
  };
}

// ---------- Profil (wird nur im Browser gespeichert) ----------
function initProfile() {
  const f = $("profileForm");
  if (!f) return;
  const prof = store.get("enzo-profile", {});
  Object.entries(prof).forEach(([k, v]) => { if (f.elements[k]) f.elements[k].value = v; });
  const greet = () => { $("profileHello").textContent = prof.name ? `Hallo, ${prof.name.split(" ")[0]}.` : "Ihr Profil."; };
  greet();
  f.onsubmit = e => {
    e.preventDefault();
    Object.assign(prof, Object.fromEntries(new FormData(f)));
    store.set("enzo-profile", prof); greet();
    const n = $("profileSaved"); n.hidden = false; setTimeout(() => n.hidden = true, 2600);
  };
  $("profileDelete").onclick = () => {
    if (!confirm("Profil, Merkliste und Vormerkungen in diesem Browser löschen?")) return;
    ["enzo-profile", "enzo-wish", "enzo-notify"].forEach(k => localStorage.removeItem(k));
    location.reload();
  };
  const list = (key, el, empty) => {
    const render = () => {
      const ids = store.get(key, []);
      const items = ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
      $(el).innerHTML = items.length ? items.map(p => `<div class="list-row"><div><a class="t" href="produkt.html?p=${encodeURIComponent(p.id)}" style="text-decoration:none">${esc(p.name)}</a><div class="s">${esc(setOf(p).name)} · ${STATUS[p.status] || ""}</div></div><div class="acts"><button class="btn btn-ghost btn-sm" data-rm="${esc(p.id)}">Entfernen</button></div></div>`).join("") : `<p class="muted" style="margin:0">${empty}</p>`;
      $(el).querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { store.set(key, store.get(key, []).filter(x => x !== b.dataset.rm)); render(); });
    };
    render();
  };
  list("enzo-wish", "wishList", "Noch nichts gemerkt. Im Shop können Sie Produkte auf Ihre Merkliste setzen.");
  list("enzo-notify", "notifyList", "Keine Vormerkungen. Bei nicht verfügbaren Produkten können Sie „Vormerken“ wählen.");
}

// ---------- Warenkorb und Kasse ----------
let cart = store.get("enzo-cart", {});
const save = () => store.set("enzo-cart", cart);
const items = () => typeof PRODUCTS === "undefined" ? [] : Object.entries(cart).map(([id, qty]) => ({ ...PRODUCTS.find(p => p.id === id), qty })).filter(i => i.name && isAvailable(i));
const subtotal = () => items().reduce((s, i) => s + i.price * i.qty, 0);

function renderCart() {
  if (!$("cartCount")) return;
  const list = items();
  $("cartCount").textContent = list.reduce((s, i) => s + i.qty, 0);
  $("subtotal").textContent = euro(subtotal());
  $("checkoutBtn").disabled = list.length === 0;
  $("drawerItems").innerHTML = list.length ? list.map(i => `<div class="line">
      <div><strong>${esc(i.name)}</strong><div class="muted small">${esc(setOf(i).name)} · ${euro(i.price)}</div>
        <div class="qty"><button data-dec="${esc(i.id)}" aria-label="Weniger">−</button><span>${i.qty}</span><button data-inc="${esc(i.id)}" aria-label="Mehr">+</button></div></div>
      <div><strong>${euro(i.price * i.qty)}</strong></div>
    </div>`).join("") : `<div class="empty">Ihr Warenkorb ist leer.</div>`;
}
function openDrawer(open) { $("drawer").classList.toggle("open", open); $("overlay").classList.toggle("open", open); }
function closeCheckout() { $("checkout").classList.remove("open"); $("overlay").classList.remove("open"); }
function openCheckout() {
  openDrawer(false);
  const list = items(), total = subtotal() + SHIPPING;
  $("checkoutCard").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Kasse</h3><button class="icon-btn" onclick="closeCheckout()" aria-label="Schließen">×</button></div>
    <div class="hint"><strong>Demo:</strong> Hier wird nichts bestellt und kein Geld abgebucht.</div>
    ${list.map(i => `<div class="summary-line"><span>${i.qty} × ${esc(i.name)}</span><span>${euro(i.price * i.qty)}</span></div>`).join("")}
    <div class="summary-line"><span>Versand</span><span>${euro(SHIPPING)}</span></div>
    <div class="summary-line total"><span>Gesamt</span><span>${euro(total)}</span></div>
    <div class="muted small">Keine USt. gem. § 19 UStG</div>
    <button class="btn btn-primary" id="demoPay" style="width:100%;margin-top:18px">Mit PayPal bezahlen (Demo)</button>`;
  $("checkout").classList.add("open");
  $("overlay").classList.add("open");
  $("demoPay").onclick = () => {
    cart = {}; save(); renderCart();
    $("checkoutCard").innerHTML = `<div class="success"><div class="check-mark">✓</div><h3>Demo abgeschlossen</h3>
      <p class="muted">Im Live-Betrieb würden Sie jetzt zu PayPal weitergeleitet. In dieser Demo wurde nichts bestellt und nichts bezahlt.</p>
      <button class="btn btn-primary" onclick="closeCheckout()">Weiter stöbern</button></div>`;
  };
}

function initCart() {
  if (!$("cartBtn")) return;
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-add],[data-inc],[data-dec]");
    if (!t) return;
    if (t.dataset.add) { cart[t.dataset.add] = (cart[t.dataset.add] || 0) + 1; openDrawer(true); }
    if (t.dataset.inc) cart[t.dataset.inc]++;
    if (t.dataset.dec && --cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec];
    save(); renderCart();
  });
  $("cartBtn").onclick = () => openDrawer(true);
  $("closeDrawer").onclick = () => openDrawer(false);
  $("overlay").onclick = () => { openDrawer(false); closeCheckout(); };
  $("checkoutBtn").onclick = openCheckout;
  renderCart();
}

// =========================================================
// Bewegung: Einblenden, Linien, Parallax, Lichtkegel
// =========================================================
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let revealObserver;
function reveal(nodes, stagger) {
  if (!revealObserver) revealObserver = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  [...nodes].forEach((n, i) => {
    if (n.classList.contains("in")) return;
    n.classList.add("rv");
    if (stagger) n.style.setProperty("--d", `${Math.min(i % 4, 3) * 0.08}s`);
    revealObserver.observe(n);
  });
}

function initReveal() {
  document.querySelectorAll("main section").forEach(sec => {
    reveal(sec.querySelectorAll(":scope .wrap > .eyebrow, :scope .wrap > h1, :scope .wrap > h2, :scope .wrap > .lead, :scope .wrap > .section-intro, .section-head, .chips, .shop-tools, .cta, .founder, .form-card, .panel, .split > div:not(.enzo-photo)"));
    reveal(sec.querySelectorAll(".service, .game, .tl, .station"), true);
    sec.querySelectorAll(".enzo-photo").forEach(n => { n.classList.add("from-left"); reveal([n]); });
  });
  document.querySelectorAll(".game, .panel, .cta, .station, .form-card").forEach(n => n.classList.add("spot"));
}

// Linien im Hintergrund: nur waagerecht und senkrecht, mit runden Ecken.
// Sie laufen auf einem Raster nur durch freie Flächen, nie über Texte, Bilder oder Karten.
// Sichtbar ist immer nur ein kurzes Stück, das beim Scrollen wandert; die Strecke selbst bleibt unsichtbar.
// Pro Bild wird nur dieses kurze Stück neu gezeichnet, damit das Scrollen flüssig bleibt.
function initSnakes() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "snakes");
  svg.setAttribute("aria-hidden", "true");
  document.body.prepend(svg);
  const G = 24;            // Rastergröße in px
  const PAD = 14;          // Abstand zu Inhalten
  const FADE = [.42]; // eine einfarbige Linie pro Schlange
  const BLOCK = "main h1, main h2, main h3, main p, main li, main a, main button, main label, main input, main select, main textarea, main img, main table, main svg, .eyebrow, .crumbs, .brand, .card, .service, .game, .panel, .cta, .form-card, .station, .enzo-photo, .founder-photo, .product-visual, .notice, .hint, .tag, .chip, .app-badge, .stores, .result-count, footer.site .wrap > *";
  let snakes = [], W = 0, H = 0;

  function measureBlocked(cols, rows) {
    const grid = new Uint8Array(cols * rows);
    const root = document.documentElement;
    root.classList.add("measuring");
    const sy = scrollY;
    document.querySelectorAll(BLOCK).forEach(el => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x0 = Math.max(0, Math.floor((r.left - PAD) / G)), x1 = Math.min(cols - 1, Math.floor((r.right + PAD) / G));
      const y0 = Math.max(0, Math.floor((r.top + sy - PAD) / G)), y1 = Math.min(rows - 1, Math.floor((r.bottom + sy + PAD) / G));
      for (let y = y0; y <= y1; y++) grid.fill(1, y * cols + x0, y * cols + x1 + 1);
    });
    root.classList.remove("measuring");
    // Kopfbereich oben freihalten
    grid.fill(1, 0, cols * Math.ceil(80 / G));
    return grid;
  }

  function samplePath(corners, R) {
    // Ecken in eine dicht abgetastete Linie mit runden Kurven verwandeln
    const pts = [];
    const push = (x, y) => pts.push([x, y]);
    push(...corners[0]);
    for (let i = 1; i < corners.length; i++) {
      const [x, y] = corners[i];
      if (i === corners.length - 1) { push(x, y); break; }
      const [px, py] = corners[i - 1], [nx, ny] = corners[i + 1];
      const r = Math.min(R, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
      const ax = x - Math.sign(x - px) * r, ay = y - Math.sign(y - py) * r;
      const bx = x + Math.sign(nx - x) * r, by = y + Math.sign(ny - y) * r;
      push(ax, ay);
      for (let k = 1; k <= 6; k++) {
        const t = k / 6, u = 1 - t;
        push(u * u * ax + 2 * u * t * x + t * t * bx, u * u * ay + 2 * u * t * y + t * t * by);
      }
    }
    // gleichmäßig neu abtasten (alle 4 px)
    const out = [pts[0]], cum = [0];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const seg = Math.hypot(x1 - x0, y1 - y0);
      if (!seg) continue;
      const steps = Math.max(1, Math.ceil(seg / 4));
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
        cum.push(total + seg * t);
      }
      total += seg;
    }
    let minY = Infinity, maxY = -Infinity;
    out.forEach(p => { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    return { pts: out, cum, L: total, minY, maxY };
  }

  function build() {
    W = document.documentElement.clientWidth;
    H = document.documentElement.scrollHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.textContent = "";
    snakes = [];
    const cols = Math.ceil(W / G), rows = Math.ceil(H / G);
    const grid = measureBlocked(cols, rows);
    const free = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !grid[y * cols + x];
    let seed = 20240801;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const want = Math.max(4, Math.min(16, Math.round(H / 480)));
    for (let tries = 0; tries < want * 40 && snakes.length < want; tries++) {
      const sx = Math.floor(rnd() * cols), sy = Math.floor(((snakes.length + rnd()) / want) * rows);
      if (!free(sx, sy)) continue;
      let x = sx, y = sy, d = Math.floor(rnd() * 4);
      const used = [];
      const corners = [[x, y]];
      let cells = 0;
      for (let leg = 0; leg < 14; leg++) {
        const want = 4 + Math.floor(rnd() * 16);
        let n = 0;
        while (n < want && free(x + DIRS[d][0], y + DIRS[d][1])) {
          x += DIRS[d][0]; y += DIRS[d][1]; n++;
          grid[y * cols + x] = 2; used.push(y * cols + x);
        }
        cells += n;
        if (n) corners.push([x, y]);
        const turns = rnd() < .5 ? [(d + 1) % 4, (d + 3) % 4] : [(d + 3) % 4, (d + 1) % 4];
        const next = turns.find(t => free(x + DIRS[t][0], y + DIRS[t][1]) && free(x + 2 * DIRS[t][0], y + 2 * DIRS[t][1]));
        if (next === undefined) break;
        d = next;
      }
      if (cells < 22 || corners.length < 3) { used.forEach(i => grid[i] = 0); continue; }
      // Nachbarzellen sperren, damit Linien nicht direkt nebeneinander laufen
      used.forEach(i => { [-1, 1, -cols, cols].forEach(o => { if (grid[i + o] === 0) grid[i + o] = 3; }); });
      const path = samplePath(corners.map(([cx, cy]) => [cx * G + G / 2, cy * G + G / 2]), 16);
      const els = FADE.map((o, k) => {
        const el = document.createElementNS(NS, "path");
        el.setAttribute("class", k === FADE.length - 1 ? "snake head" : "snake");
        el.style.opacity = o;
        svg.appendChild(el);
        return el;
      });
      snakes.push({ ...path, els, len: 140 + rnd() * 200, speed: (.6 + rnd() * .8) * (rnd() < .5 ? 1 : -1), idle: 8 + rnd() * 14, start: rnd() * path.L, shown: false });
    }
  }

  const idxAt = (cum, v) => { let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < v) lo = m + 1; else hi = m; } return lo; };
  // exakter Punkt auf der Linie (zwischen zwei Abtastpunkten interpoliert), damit nichts in 4-px-Schritten springt
  const pointAt = (s, v) => {
    const i = Math.max(1, idxAt(s.cum, v)), c0 = s.cum[i - 1], c1 = s.cum[i];
    const t = c1 > c0 ? (v - c0) / (c1 - c0) : 0, p0 = s.pts[i - 1], p1 = s.pts[i];
    return [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
  };
  const f2 = n => n.toFixed(2);
  function subPath(s, a, b) {
    a = Math.max(0, a); b = Math.min(s.L, b);
    if (b - a < .5) return "";
    const pa = pointAt(s, a), pb = pointAt(s, b);
    let d = `M${f2(pa[0])} ${f2(pa[1])}`;
    for (let i = idxAt(s.cum, a); i < s.pts.length && s.cum[i] < b; i++) if (s.cum[i] > a) d += `L${f2(s.pts[i][0])} ${f2(s.pts[i][1])}`;
    return d + `L${f2(pb[0])} ${f2(pb[1])}`;
  }

  let cur = scrollY, t0 = performance.now(), last = t0;
  function frame(now) {
    const dt = Math.min(64, now - last); last = now;
    cur += (scrollY - cur) * (1 - Math.pow(.85, dt / 16.7));
    const t = (now - t0) / 1000;
    const top = scrollY - 200, bottom = scrollY + innerHeight + 200;
    for (const s of snakes) {
      const visible = s.maxY > top && s.minY < bottom;
      if (!visible) { if (s.shown) { s.els.forEach(e => e.setAttribute("d", "")); s.shown = false; } continue; }
      const period = s.L + s.len;
      let head = (s.start + cur * s.speed + t * s.idle) % period;
      if (head < 0) head += period;
      const tail = head - s.len, part = s.len / s.els.length;
      s.els.forEach((e, k) => e.setAttribute("d", subPath(s, tail + k * part, tail + (k + 1) * part + 1)));
      s.shown = true;
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  const start = () => { build(); requestAnimationFrame(frame); };
  // erst messen, wenn Einblend-Animationen und Bilder stehen
  if (document.readyState === "complete") setTimeout(start, 50); else addEventListener("load", () => setTimeout(start, 50));
  let timer, lastW = 0, lastH = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const w = document.documentElement.clientWidth, h = document.documentElement.scrollHeight;
      if (Math.abs(w - lastW) > 20 || Math.abs(h - lastH) > 40) { lastW = w; lastH = h; build(); if (reduceMotion) frame(performance.now()); }
    }, 300);
  }).observe(document.body);
}

// Weiches Scrollen mit dem Mausrad bzw. Trackpad (wie bei Lenis): Das Rad setzt ein Ziel,
// die Seite gleitet in jedem Bild ein Stück dorthin. Touch-Geräte und reduzierte Bewegung behalten das normale Scrollen.
function initSmoothScroll() {
  if (reduceMotion || matchMedia("(pointer: coarse)").matches) return;
  const root = document.documentElement;
  let target = scrollY, current = scrollY, running = false, last = 0;
  const maxY = () => root.scrollHeight - innerHeight;
  const innerScrolls = (el, dy) => {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1)
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };
  const step = now => {
    const dt = Math.min(64, now - (last || now)); last = now;
    current += (target - current) * (1 - Math.pow(.88, dt / 16.7));
    if (Math.abs(target - current) < .4) { current = target; running = false; }
    scrollTo({ top: current, behavior: "instant" });
    if (running) requestAnimationFrame(step); else last = 0;
  };
  addEventListener("wheel", e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector(".drawer.open, .modal.open, .nav-links.open")) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    if (innerScrolls(e.target, dy)) return;
    e.preventDefault();
    if (!running) target = current = scrollY;
    target = Math.max(0, Math.min(maxY(), target + dy));
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: false });
  // Tastatur, Scrollbalken, Anker: dann übernimmt der Browser, wir folgen nur
  addEventListener("scroll", () => { if (!running) target = current = scrollY; }, { passive: true });
  root.style.scrollBehavior = "auto";
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const el = document.querySelector(a.getAttribute("href"));
    if (!el) return;
    e.preventDefault();
    target = Math.max(0, Math.min(maxY(), el.getBoundingClientRect().top + scrollY - 80));
    current = scrollY;
    if (!running) { running = true; requestAnimationFrame(step); }
  });
}

function initScrollEffects() {
  const header = $("siteHeader"), bar = $("progress");
  const hero = document.querySelector(".hero .wrap");
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduceMotion) return;
    if (hero && y < innerHeight * 1.2) hero.style.opacity = String(Math.max(0, 1 - y / (innerHeight * .9)));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(".spot");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}

{
  renderLayout();
  initReveal();
  if (typeof PRODUCTS !== "undefined") { initShopPage(); initFeatured(); initProductPage(); }
  initGames();
  initContact();
  if (typeof PRODUCTS !== "undefined") initProfile();
  initCart();
  initSnakes();
  initSmoothScroll();
  initScrollEffects();
}
