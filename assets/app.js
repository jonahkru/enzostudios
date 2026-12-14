// Enzo Studios – gemeinsame Funktionen für alle Seiten

const SHIPPING = 4.95;
const euro = n => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const STATUS = { "ausverkauft": "Ausverkauft", "nicht-verfuegbar": "Derzeit nicht verfügbar", "verfuegbar": "Verfügbar" };

// ---------- Kopf- und Fußbereich ----------
function renderLayout() {
  const page = document.body.dataset.page || "";
  const link = (href, label, key) => `<a href="${href}"${page === key ? ' class="active"' : ""}>${label}</a>`;
  const head = $("site-header");
  if (head) head.outerHTML = `
    <div class="preview-banner"><strong>VORSCHAU</strong>Es sind noch keine echten Bestellungen möglich. Inhalte und Preise sind vorläufig.</div>
    <header class="site"><div class="wrap nav">
      <a class="logo" href="./" aria-label="Enzo Studios Startseite"><span class="brand"><img src="img/splash_screen.png" alt="Enzo Studios"></span></a>
      <button class="menu-btn" id="menuBtn" aria-label="Menü">☰</button>
      <nav class="nav-links" id="navLinks" aria-label="Hauptnavigation">
        ${link("./", "Start", "home")}
        ${link("sammelkarten.html", "Sammelkarten", "karten")}
        ${link("spiele.html", "Apps &amp; Spiele", "spiele")}
        ${link("ueber-uns.html", "Wer wir sind", "about")}
        <button class="cart-btn" id="cartBtn" aria-label="Warenkorb öffnen">Warenkorb<span class="cart-count" id="cartCount">0</span></button>
      </nav>
    </div></header>`;
  const foot = $("site-footer");
  if (foot) foot.outerHTML = `
    <footer class="site"><div class="wrap">
      <div class="foot">
        <div>© ${new Date().getFullYear()} Enzo Studios · <a href="mailto:info@enzostudios.de">info@enzostudios.de</a></div>
        <div><a href="sammelkarten.html">Sammelkarten</a> · <a href="spiele.html">Apps &amp; Spiele</a> · <a href="ueber-uns.html">Wer wir sind</a> · <a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a></div>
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
  if (mb) mb.onclick = () => $("navLinks").classList.toggle("open");
}

// ---------- Produktdarstellung ----------
function productBox(p) {
  if (p.image) return `<img src="${esc(p.image)}" alt="${esc(p.name)}">`;
  const b = p.box || {};
  const light = b.tone !== "dark";
  const bg = light ? "linear-gradient(160deg,#f5f5f7,#a1a1a6)" : "linear-gradient(160deg,#3a3a3f,#141416)";
  const mark = p.set === "30" ? `30<small>JAHRE</small>` : `MEGA<small>DELTA</small>`;
  return `<div class="box ${esc(b.shape || "")} ${light ? "" : "dark"}" style="background:${bg}"><span class="mark">${mark}</span><span>${esc(b.label || "")}</span></div>`;
}
function stamp(p) { return p.status === "verfuegbar" ? "" : `<span class="stamp">${STATUS[p.status]}</span>`; }

function productCard(p) {
  return `<a class="card" href="produkt.html?p=${encodeURIComponent(p.id)}">
    <div class="product-visual">${productBox(p)}${stamp(p)}</div>
    <div class="card-body">
      <span class="set">${esc(SETS[p.set].name)}</span>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.short)}</p>
      <div class="price-row"><span class="price">${euro(p.price)}</span><span class="state">${STATUS[p.status]}</span></div>
    </div>
  </a>`;
}

function renderGrid(el, list) { el.innerHTML = list.map(productCard).join(""); }

function initShopPage() {
  const grid = $("productGrid");
  if (!grid) return;
  const chips = document.querySelectorAll("[data-filter]");
  const apply = f => {
    chips.forEach(c => c.classList.toggle("active", c.dataset.filter === f));
    renderGrid(grid, f === "alle" ? PRODUCTS : PRODUCTS.filter(p => p.set === f));
  };
  chips.forEach(c => c.onclick = () => apply(c.dataset.filter));
  apply("alle");
}

function initFeatured() {
  const el = $("featured");
  if (!el) return;
  const ids = (el.dataset.ids || "").split(",");
  renderGrid(el, ids.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean));
}

function initProductPage() {
  const el = $("productDetail");
  if (!el) return;
  const id = new URLSearchParams(location.search).get("p");
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) { el.innerHTML = `<div class="hint">Dieses Produkt wurde nicht gefunden. <a href="sammelkarten.html">Zu allen Sammelkarten</a></div>`; return; }
  const set = SETS[p.set];
  document.title = `${p.name} – ${set.name} – Enzo Studios`;
  const available = p.status === "verfuegbar";
  el.innerHTML = `
    <div class="crumbs"><a href="./">Start</a> / <a href="sammelkarten.html">Sammelkarten</a> / ${esc(set.name)}</div>
    <div class="pd">
      <div class="product-visual large">${productBox(p)}${stamp(p)}</div>
      <div>
        <div class="eyebrow">${esc(set.full)}</div>
        <h1>${esc(p.name)}</h1>
        <div class="price">${euro(p.price)}</div>
        <div class="tax">Keine USt. gem. § 19 UStG · zzgl. Versand</div>
        <div class="status-line"><span class="status-dot"></span>${STATUS[p.status]}</div>
        <div class="btn-row">
          <button class="btn btn-primary" ${available ? `data-add="${esc(p.id)}"` : "disabled"}>${available ? "In den Warenkorb" : STATUS[p.status]}</button>
          <a class="btn btn-ghost" href="mailto:info@enzostudios.de?subject=${encodeURIComponent("Anfrage: " + set.name + " – " + p.name)}">Per E-Mail anfragen</a>
        </div>
        <h2>Inhalt</h2>
        <ul class="contents">${p.contents.map(c => `<li>${esc(c)}</li>`).join("")}</ul>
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
  const more = $("moreProducts");
  if (more) renderGrid(more, PRODUCTS.filter(x => x.set === p.set && x.id !== p.id).slice(0, 4));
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

// ---------- Warenkorb und Kasse ----------
let cart = {};
try { cart = JSON.parse(localStorage.getItem("enzo-cart") || "{}"); } catch (e) { cart = {}; }
const save = () => { try { localStorage.setItem("enzo-cart", JSON.stringify(cart)); } catch (e) {} };
const items = () => Object.entries(cart).map(([id, qty]) => ({ ...PRODUCTS.find(p => p.id === id), qty })).filter(i => i.name && i.status === "verfuegbar");
const subtotal = () => items().reduce((s, i) => s + i.price * i.qty, 0);

function renderCart() {
  if (!$("cartCount")) return;
  const list = items();
  $("cartCount").textContent = list.reduce((s, i) => s + i.qty, 0);
  $("subtotal").textContent = euro(subtotal());
  $("checkoutBtn").disabled = list.length === 0;
  $("drawerItems").innerHTML = list.length ? list.map(i => `<div class="line">
      <div><strong>${esc(i.name)}</strong><div class="muted small">${esc(SETS[i.set].name)} · ${euro(i.price)}</div>
        <div class="qty"><button data-dec="${i.id}" aria-label="Weniger">−</button><span>${i.qty}</span><button data-inc="${i.id}" aria-label="Mehr">+</button></div></div>
      <div><strong>${euro(i.price * i.qty)}</strong></div>
    </div>`).join("") : `<div class="empty">Dein Warenkorb ist leer.</div>`;
}
function openDrawer(open) { $("drawer").classList.toggle("open", open); $("overlay").classList.toggle("open", open); }
function closeCheckout() { $("checkout").classList.remove("open"); $("overlay").classList.remove("open"); }
function openCheckout() {
  openDrawer(false);
  const list = items(), total = subtotal() + SHIPPING;
  $("checkoutCard").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Kasse</h3><button class="icon-btn" onclick="closeCheckout()" aria-label="Schließen">×</button></div>
    <div class="hint"><strong>Vorschau:</strong> Hier wird nichts bestellt und kein Geld abgebucht.</div>
    ${list.map(i => `<div class="summary-line"><span>${i.qty} × ${esc(i.name)}</span><span>${euro(i.price * i.qty)}</span></div>`).join("")}
    <div class="summary-line"><span>Versand</span><span>${euro(SHIPPING)}</span></div>
    <div class="summary-line total"><span>Gesamt</span><span>${euro(total)}</span></div>
    <div class="muted small">Keine USt. gem. § 19 UStG</div>
    <button class="btn btn-primary" id="demoPay" style="width:100%;margin-top:18px">Mit PayPal bezahlen</button>`;
  $("checkout").classList.add("open");
  $("overlay").classList.add("open");
  $("demoPay").onclick = () => {
    cart = {}; save(); renderCart();
    $("checkoutCard").innerHTML = `<div class="success"><div class="check">✓</div><h3>Vorschau abgeschlossen</h3>
      <p class="muted">Im Live-Betrieb würdest du jetzt zu PayPal weitergeleitet. In dieser Vorschau wurde nichts bestellt und nichts bezahlt.</p>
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

renderLayout();
initShopPage();
initFeatured();
initProductPage();
initGames();
initCart();
