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
  chipsEl.innerHTML = `<button class="chip" data-filter="alle">Alle</button>` +
    Object.entries(SETS).map(([k, s]) => `<button class="chip" data-filter="${esc(k)}">${esc(s.name)}</button>`).join("");
  const params = new URLSearchParams(location.search);
  const state = { set: SETS[params.get("set")] ? params.get("set") : "alle", q: params.get("q") || "", sort: "empfohlen", onlyAvailable: false };
  const q = $("shopSearch"), sort = $("shopSort"), avail = $("shopAvailable");
  q.value = state.q;
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const apply = () => {
    chipsEl.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.filter === state.set));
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
  chipsEl.onclick = e => { const c = e.target.closest("[data-filter]"); if (c) { state.set = c.dataset.filter; apply(); } };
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
          <a class="btn btn-ghost" href="kontakt.html?thema=shop&produkt=${encodeURIComponent(p.id)}">Anfragen</a>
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
    reveal(sec.querySelectorAll(":scope .wrap > .eyebrow, :scope .wrap > h1, :scope .wrap > h2, :scope .wrap > .lead, :scope .wrap > .section-intro, .section-head, .chips, .shop-tools, .cta, .founder, .form-card, .panel, .split > div:not(.enzo-photo), .services"));
    reveal(sec.querySelectorAll(".game, .tl, .station"), true);
    sec.querySelectorAll(".enzo-photo").forEach(n => { n.classList.add("from-left"); reveal([n]); });
  });
  document.querySelectorAll(".service, .game, .panel, .cta, .station, .form-card").forEach(n => n.classList.add("spot"));
}

// Linien im Hintergrund: nur waagerecht und senkrecht, mit runden Ecken.
// Ein heller Abschnitt wandert beim Scrollen über jede Bahn.
function initSnakes() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "snakes");
  svg.setAttribute("aria-hidden", "true");
  document.body.prepend(svg);
  let snakes = [], W = 0, H = 0;

  function pathD(pts, R) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
      const inLen = Math.hypot(x - px, y - py), outLen = Math.hypot(nx - x, ny - y);
      const r = Math.min(R, inLen / 2, outLen / 2);
      const ax = x - Math.sign(x - px) * r, ay = y - Math.sign(y - py) * r;
      const bx = x + Math.sign(nx - x) * r, by = y + Math.sign(ny - y) * r;
      d += ` L${ax},${ay} Q${x},${y} ${bx},${by}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L${last[0]},${last[1]}`;
  }

  function build() {
    W = document.documentElement.clientWidth;
    H = document.documentElement.scrollHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    snakes = [];
    const G = 56, R = 26;
    let seed = 20240801;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const count = Math.max(4, Math.min(14, Math.round(H / 620)));
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      let x = fromLeft ? -30 : W + 30;
      let y = Math.round(((i + .2 + rnd() * .6) * H / count) / G) * G;
      const pts = [[x, y]];
      let horiz = true, hdir = fromLeft ? 1 : -1;
      for (let s = 0; s < 18; s++) {
        let len;
        if (horiz) {
          len = (3 + Math.floor(rnd() * 9)) * G;
          x += hdir * len;
          if (x < -30 || x > W + 30) { x = hdir > 0 ? W + 30 : -30; pts.push([x, y]); break; }
        } else {
          const vdir = rnd() < .72 ? 1 : -1;
          len = (2 + Math.floor(rnd() * 5)) * G;
          y = Math.max(G, Math.min(H - G, y + vdir * len));
        }
        if (pts.length && pts[pts.length - 1][0] === x && pts[pts.length - 1][1] === y) continue;
        pts.push([x, y]);
        horiz = !horiz;
        if (horiz) hdir = x < W * .25 ? 1 : x > W * .75 ? -1 : (rnd() < .5 ? 1 : -1);
      }
      if (pts.length < 2) continue;
      const d = pathD(pts, R);
      const mk = cls => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("class", cls); svg.appendChild(p); return p; };
      mk("track");
      const halo = mk("halo"), snake = mk("snake");
      const L = snake.getTotalLength();
      const sl = 140 + rnd() * 260;
      [halo, snake].forEach(p => p.style.strokeDasharray = `${sl} ${L + sl}`);
      snakes.push({ halo, snake, L, sl, speed: (.7 + rnd() * .9) * (rnd() < .5 ? 1 : -1), idle: 6 + rnd() * 14, start: rnd() * L });
    }
  }

  let cur = scrollY, t0 = performance.now();
  function frame(now) {
    cur += (scrollY - cur) * .09;
    const t = (now - t0) / 1000;
    for (const s of snakes) {
      const period = s.L + s.sl;
      let head = (s.start + cur * s.speed + t * s.idle) % period;
      if (head < 0) head += period;
      const off = s.sl - head;
      s.snake.style.strokeDashoffset = off;
      s.halo.style.strokeDashoffset = off;
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  build();
  requestAnimationFrame(frame);
  let timer, lastW = W, lastH = H;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const w = document.documentElement.clientWidth, h = document.documentElement.scrollHeight;
      if (Math.abs(w - lastW) > 40 || Math.abs(h - lastH) > 120) { lastW = w; lastH = h; build(); if (reduceMotion) frame(performance.now()); }
    }, 250);
  }).observe(document.body);
}

function initScrollEffects() {
  const header = $("siteHeader"), bar = $("progress");
  const hero = document.querySelector(".hero .wrap");
  const marquee = document.querySelector(".marquee-track");
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (reduceMotion) return;
    if (hero && y < innerHeight * 1.2) { hero.style.transform = `translateY(${y * .28}px)`; hero.style.opacity = String(Math.max(0, 1 - y / (innerHeight * .9))); }
    if (marquee) marquee.style.transform = `translateX(${-(y * .45) % (marquee.scrollWidth / 2)}px)`;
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
  initScrollEffects();
}
