// Enzo Studios · Admin-Bereich
// Liest und schreibt assets/produkte.js direkt im GitHub-Repo (GitHub Contents API).
// Nur wer einen Zugangsschlüssel mit Schreibrechten hat und als OWNER angemeldet ist, kommt hinein.

(() => {
  const OWNER = "jonahkru";
  const REPO = "jonahkru/enzostudios";
  const BRANCH = "main";
  const DATA_PATH = "assets/produkte.js";
  const API = "https://api.github.com";

  let token = sessionStorage.getItem("enzo-admin-token") || "";
  let data = null, original = "", sha = null, selected = 0;
  const pendingImages = {}; // Pfad -> base64

  const gh = async (path, opts = {}) => {
    const r = await fetch(API + path, {
      ...opts,
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28", ...(opts.headers || {}) }
    });
    if (!r.ok) {
      let msg = `GitHub antwortet mit ${r.status}`;
      try { const j = await r.json(); if (j.message) msg += `: ${j.message}`; } catch (e) {}
      throw new Error(msg);
    }
    return r.status === 204 ? null : r.json();
  };
  const toB64 = str => { const bytes = new TextEncoder().encode(str); let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); };
  const fromB64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), c => c.charCodeAt(0)));
  const msg = (el, cls, html) => { el.className = "notice " + cls; el.innerHTML = html; };

  // ---------- Daten lesen und schreiben ----------
  function parseData(text) {
    const res = new Function(`${text}\n;return { SETS: SETS, PRODUCTS: PRODUCTS };`)();
    if (!res.SETS || !Array.isArray(res.PRODUCTS)) throw new Error("Unbekanntes Format in produkte.js");
    return JSON.parse(JSON.stringify(res));
  }
  const ORDER = ["id", "set", "name", "price", "status", "featured", "release", "image", "short", "contents", "box"];
  function serialize(d) {
    const prods = d.PRODUCTS.map(p => "  " + JSON.stringify(Object.fromEntries(ORDER.map(k => [k, p[k] ?? (k === "contents" ? [] : k === "box" ? {} : k === "featured" ? false : k === "price" ? 0 : "")]))));
    return [
      "// Enzo Studios · Produktdaten für den Shop",
      "// Wird vom Admin-Bereich (admin.html) geschrieben. Von Hand ändern geht auch,",
      "// das Format muss aber gleich bleiben: zwei Konstanten SETS und PRODUCTS als JSON.",
      "// status: \"nicht-verfuegbar\" | \"ausverkauft\" | \"verfuegbar\" · Preise erscheinen nur bei \"verfuegbar\".",
      "",
      "const SETS = " + JSON.stringify(d.SETS, null, 2) + ";",
      "",
      "const PRODUCTS = [",
      prods.join(",\n"),
      "];",
      ""
    ].join("\n");
  }
  const dirty = () => data && (serialize(data) !== original || Object.keys(pendingImages).length > 0);

  async function login(t) {
    token = t.trim();
    const user = await gh("/user");
    if (user.login.toLowerCase() !== OWNER) throw new Error("Dieser Bereich ist nur für den Inhaber.");
    const repo = await gh(`/repos/${REPO}`);
    if (!repo.permissions || !repo.permissions.push) throw new Error("Der Schlüssel hat keine Schreibrechte auf das Repo.");
    await load();
  }
  async function load() {
    const file = await gh(`/repos/${REPO}/contents/${DATA_PATH}?ref=${BRANCH}&t=${Date.now()}`);
    sha = file.sha;
    data = parseData(fromB64(file.content));
    original = serialize(data);
    Object.keys(pendingImages).forEach(k => delete pendingImages[k]);
    selected = 0;
    showAdmin();
  }

  // ---------- Ansicht ----------
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STATUS = { "ausverkauft": "Ausverkauft", "nicht-verfuegbar": "Nicht verfügbar", "verfuegbar": "Verfügbar" };
  const imgSrc = path => pendingImages[path] ? `data:image/*;base64,${pendingImages[path]}` : path;

  function showAdmin() {
    $("loginView").hidden = true;
    $("adminView").hidden = false;
    $("adminLead").textContent = "Änderungen werden erst mit „Veröffentlichen“ gespeichert und sind danach nach etwa einer Minute live.";
    renderList(); renderForm(); renderSets(); updateBar();
  }

  function renderList() {
    const q = $("adminSearch").value.toLowerCase();
    $("adminList").innerHTML = data.PRODUCTS.map((p, i) => ({ p, i }))
      .filter(({ p }) => !q || (p.name + " " + p.id).toLowerCase().includes(q))
      .map(({ p, i }) => `<button type="button" class="admin-item${i === selected ? " active" : ""}" data-i="${i}">
        <span class="thumb">${p.image ? `<img src="${esc(imgSrc(p.image))}" alt="">` : "Box"}</span>
        <span style="min-width:0"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name || "Neues Produkt")}</span>
        <small>${esc((data.SETS[p.set] || {}).name || p.set)} · ${STATUS[p.status] || p.status}${p.featured ? " · Startseite" : ""}</small></span>
      </button>`).join("") || `<p class="muted small">Keine Treffer.</p>`;
  }

  function renderForm() {
    const f = $("productForm");
    const p = data.PRODUCTS[selected];
    f.hidden = !p;
    if (!p) return;
    f.elements.set.innerHTML = Object.entries(data.SETS).map(([k, s]) => `<option value="${esc(k)}">${esc(s.name)}</option>`).join("");
    $("formTitle").textContent = p.name || "Neues Produkt";
    f.elements.name.value = p.name || "";
    f.elements.id.value = p.id || "";
    f.elements.set.value = p.set;
    f.elements.price.value = p.price ?? "";
    f.elements.status.value = p.status;
    f.elements.release.value = p.release || "";
    f.elements.featured.checked = !!p.featured;
    f.elements.short.value = p.short || "";
    f.elements.contents.value = (p.contents || []).join("\n");
    f.elements.image.value = p.image || "";
    f.elements.boxLabel.value = (p.box || {}).label || "";
    f.elements.boxShape.value = (p.box || {}).shape || "";
    f.elements.boxTone.value = (p.box || {}).tone || "light";
    renderPreview();
  }

  function renderPreview() {
    const p = data.PRODUCTS[selected];
    if (!p) return;
    const shown = { ...p, image: p.image ? imgSrc(p.image) : "" };
    $("adminPreview").innerHTML = productBox(shown) + stamp(shown);
  }

  function readForm() {
    const f = $("productForm"), p = data.PRODUCTS[selected];
    p.name = f.elements.name.value.trim();
    p.id = f.elements.id.value.trim().toLowerCase();
    p.set = f.elements.set.value;
    p.price = Math.round(parseFloat(f.elements.price.value || "0") * 100) / 100;
    p.status = f.elements.status.value;
    p.release = f.elements.release.value.trim();
    p.featured = f.elements.featured.checked;
    p.short = f.elements.short.value.trim();
    p.contents = f.elements.contents.value.split("\n").map(s => s.trim()).filter(Boolean);
    p.image = f.elements.image.value.trim();
    p.box = { label: f.elements.boxLabel.value.trim(), shape: f.elements.boxShape.value, tone: f.elements.boxTone.value };
    $("formTitle").textContent = p.name || "Neues Produkt";
    renderList(); renderPreview(); updateBar();
  }

  function renderSets() {
    const used = k => data.PRODUCTS.filter(p => p.set === k).length;
    $("setList").innerHTML = Object.entries(data.SETS).map(([k, s]) => `<div class="list-row" style="align-items:flex-start">
      <div class="fields" style="flex:1">
        <div class="field"><label>Kürzel</label><input class="input" value="${esc(k)}" disabled></div>
        <div class="field"><label>Name</label><input class="input" data-set="${esc(k)}" data-f="name" value="${esc(s.name)}"></div>
        <div class="field full"><label>Voller Name</label><input class="input" data-set="${esc(k)}" data-f="full" value="${esc(s.full)}"></div>
        <div class="field full"><label>Info</label><input class="input" data-set="${esc(k)}" data-f="info" value="${esc(s.info || "")}"></div>
      </div>
      <div class="acts" style="padding-top:26px"><button class="btn btn-ghost btn-sm" data-delset="${esc(k)}" ${used(k) ? `disabled title="Wird von ${used(k)} Produkten genutzt"` : ""}>Entfernen</button></div>
    </div>`).join("");
    $("setList").querySelectorAll("[data-set]").forEach(inp => inp.oninput = () => { data.SETS[inp.dataset.set][inp.dataset.f] = inp.value; updateBar(); });
    $("setList").querySelectorAll("[data-delset]").forEach(b => b.onclick = () => { delete data.SETS[b.dataset.delset]; renderSets(); updateBar(); });
  }

  function problems() {
    const ids = data.PRODUCTS.map(p => p.id);
    const out = [];
    data.PRODUCTS.forEach(p => {
      if (!p.name) out.push("Ein Produkt hat keinen Namen.");
      if (!/^[a-z0-9-]+$/.test(p.id || "")) out.push(`Ungültige ID bei „${p.name || "?"}“.`);
      if (!data.SETS[p.set]) out.push(`Unbekanntes Set bei „${p.name}“.`);
    });
    if (new Set(ids).size !== ids.length) out.push("Zwei Produkte haben dieselbe ID.");
    return [...new Set(out)];
  }

  function updateBar() {
    const d = dirty(), errs = problems();
    $("publishBtn").disabled = !d || errs.length > 0;
    $("publishState").innerHTML = errs.length ? `<span style="color:#f0b4b4">${esc(errs[0])}</span>`
      : d ? `<span class="dirty-dot"></span>&nbsp; Ungespeicherte Änderungen` : "Keine ungespeicherten Änderungen.";
  }

  async function publish() {
    const btn = $("publishBtn");
    btn.disabled = true; btn.textContent = "Wird veröffentlicht …";
    try {
      for (const [path, b64] of Object.entries(pendingImages)) {
        let existing;
        try { existing = await gh(`/repos/${REPO}/contents/${path}?ref=${BRANCH}`); } catch (e) { existing = null; }
        await gh(`/repos/${REPO}/contents/${path}`, { method: "PUT", body: JSON.stringify({ message: `Produktbild ${path.split("/").pop()}`, content: b64, branch: BRANCH, ...(existing ? { sha: existing.sha } : {}) }) });
        delete pendingImages[path];
      }
      const text = serialize(data);
      const res = await gh(`/repos/${REPO}/contents/${DATA_PATH}`, { method: "PUT", body: JSON.stringify({ message: "Shop: Produkte aktualisiert (Admin)", content: toB64(text), sha, branch: BRANCH }) });
      sha = res.content.sha; original = text;
      $("publishState").innerHTML = "Veröffentlicht ✓ In etwa einer Minute ist alles live.";
    } catch (e) {
      $("publishState").innerHTML = `<span style="color:#f0b4b4">${esc(e.message)}. Bei einem Konflikt bitte „Verwerfen“ wählen und neu laden.</span>`;
    }
    btn.textContent = "Veröffentlichen";
    btn.disabled = !dirty();
  }

  // ---------- Ereignisse ----------
  $("loginForm").onsubmit = async e => {
    e.preventDefault();
    const m = $("loginMsg");
    msg(m, "", "Wird geprüft …");
    try {
      await login($("tokenInput").value);
      if ($("rememberToken").checked) sessionStorage.setItem("enzo-admin-token", token);
      $("tokenInput").value = "";
    } catch (err) { token = ""; msg(m, "err", esc(err.message)); }
  };
  $("logoutBtn").onclick = () => {
    if (dirty() && !confirm("Ungespeicherte Änderungen verwerfen und abmelden?")) return;
    sessionStorage.removeItem("enzo-admin-token"); token = ""; location.reload();
  };
  $("discardBtn").onclick = async () => { if (confirm("Alle ungespeicherten Änderungen verwerfen und neu laden?")) await load(); };
  $("publishBtn").onclick = publish;
  $("adminSearch").oninput = renderList;
  $("adminList").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { selected = +b.dataset.i; renderList(); renderForm(); } };
  $("productForm").addEventListener("input", readForm);
  $("productForm").addEventListener("change", readForm);
  $("productForm").onsubmit = e => e.preventDefault();
  $("addProduct").onclick = () => {
    const firstSet = Object.keys(data.SETS)[0] || "";
    data.PRODUCTS.unshift({ id: "neu-" + Date.now().toString(36), set: firstSet, name: "", price: 0, status: "nicht-verfuegbar", featured: false, release: "", image: "", short: "", contents: [], box: { label: "", shape: "", tone: "light" } });
    selected = 0; renderList(); renderForm(); updateBar();
    $("productForm").elements.name.focus();
  };
  $("dupProduct").onclick = () => {
    const p = JSON.parse(JSON.stringify(data.PRODUCTS[selected]));
    p.id += "-kopie"; p.name += " (Kopie)";
    data.PRODUCTS.splice(selected + 1, 0, p); selected++;
    renderList(); renderForm(); updateBar();
  };
  $("delProduct").onclick = () => {
    const p = data.PRODUCTS[selected];
    if (!confirm(`„${p.name || p.id}“ entfernen? Wirksam erst nach „Veröffentlichen“.`)) return;
    data.PRODUCTS.splice(selected, 1);
    selected = Math.max(0, selected - 1);
    renderList(); renderForm(); updateBar();
  };
  const move = dir => {
    const j = selected + dir;
    if (j < 0 || j >= data.PRODUCTS.length) return;
    [data.PRODUCTS[selected], data.PRODUCTS[j]] = [data.PRODUCTS[j], data.PRODUCTS[selected]];
    selected = j; renderList(); updateBar();
  };
  $("moveUp").onclick = () => move(-1);
  $("moveDown").onclick = () => move(1);
  $("allUnavailable").onclick = () => { data.PRODUCTS.forEach(p => p.status = "nicht-verfuegbar"); renderList(); renderForm(); updateBar(); };
  $("addSet").onclick = () => {
    const k = (prompt("Kürzel für das neue Set (z. B. „pf“):") || "").trim().toLowerCase();
    if (!k) return;
    if (data.SETS[k]) return alert("Dieses Kürzel gibt es schon.");
    data.SETS[k] = { name: k.toUpperCase(), full: "", info: "" };
    renderSets(); renderForm(); updateBar();
  };
  $("imageFile").onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { $("imageNote").textContent = "Das Bild ist größer als 3 MB. Bitte vorher verkleinern."; return; }
    const p = data.PRODUCTS[selected];
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace("jpeg", "jpg");
    const path = `img/produkte/${p.id}.${ext}`;
    const reader = new FileReader();
    reader.onload = () => {
      pendingImages[path] = String(reader.result).split(",")[1];
      p.image = path;
      $("productForm").elements.image.value = path;
      $("imageNote").textContent = `Wird beim Veröffentlichen als ${path} hochgeladen.`;
      renderList(); renderPreview(); updateBar();
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };
  document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
    document.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("active", x === b));
    $("tabProducts").hidden = b.dataset.tab !== "products";
    $("tabSets").hidden = b.dataset.tab !== "sets";
  });
  addEventListener("beforeunload", e => { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

  if (token) login(token).catch(err => { sessionStorage.removeItem("enzo-admin-token"); token = ""; msg($("loginMsg"), "err", esc(err.message)); });
})();
