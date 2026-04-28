(function initLanding() {
  renderLogos();
  initStore();
})();

// ─── Logos ────────────────────────────────────────────────────────────────────

function renderLogos() {
  const watermarkCanvas = document.getElementById("logo-watermark-canvas");
  const watermarkFallback = document.getElementById("logo-watermark-fallback");
  const spotlightCanvas = document.getElementById("logo-spotlight-canvas");
  const spotlightFallback = document.getElementById("logo-spotlight-fallback");

  const showFallback = (fallback, canvas) => {
    if (canvas) canvas.style.display = "none";
    if (fallback) fallback.classList.add("visible");
  };

  if (!window.pdfjsLib) {
    [[watermarkFallback, watermarkCanvas], [spotlightFallback, spotlightCanvas]]
      .forEach(([fallback, canvas]) => showFallback(fallback, canvas));
    return;
  }

  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  window.pdfjsLib.getDocument("./CHIRVA%20BARBER%20IMP.pdf").promise
    .then((pdf) => pdf.getPage(1))
    .then(async (page) => {
      await Promise.all([
        renderOptional(page, watermarkCanvas, watermarkFallback, 1100),
        renderOptional(page, spotlightCanvas, spotlightFallback, 560)
      ]);
    })
    .catch(() => {
      [[watermarkFallback, watermarkCanvas], [spotlightFallback, spotlightCanvas]]
        .forEach(([fallback, canvas]) => showFallback(fallback, canvas));
    });

  async function renderOptional(page, canvas, fallback, targetWidth) {
    if (!canvas) return;
    await renderPageToCanvas(page, canvas, targetWidth);
    if (fallback) fallback.classList.remove("visible");
  }
}

async function renderPageToCanvas(page, canvas, targetWidth) {
  const initial = page.getViewport({ scale: 1 });
  const scale = Math.min(targetWidth / initial.width, 4);
  const viewport = page.getViewport({ scale });
  const context = canvas.getContext("2d", { alpha: true });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: context, viewport, background: "rgba(0,0,0,0)" }).promise;
}

// ─── Store admin ──────────────────────────────────────────────────────────────

const STORE_KEY = "chirva-store-v1";
let adminMode = false;
let storeData = [];

function loadStoreData() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return JSON.parse(JSON.stringify(window.storeSections || []));
}

function saveStoreData() {
  localStorage.setItem(STORE_KEY, JSON.stringify(storeData));
}

function initStore() {
  storeData = loadStoreData();
  renderStoreUI();
  setupAdminToggle();

  const note = document.querySelector(".shop-admin-note");
  if (note) {
    note.innerHTML = "<strong>Tienda configurable:</strong> usa el panel de administrador para agregar, editar y reordenar secciones y productos en tiempo real.";
  }
}

function setupAdminToggle() {
  const tiendaSection = document.getElementById("tienda");
  if (!tiendaSection) return;
  const sectionTitle = tiendaSection.querySelector(".section-title");
  if (!sectionTitle) return;

  const adminBtn = document.createElement("button");
  adminBtn.className = "button button-ghost admin-toggle-btn";
  adminBtn.type = "button";
  adminBtn.textContent = "Administrar tienda";
  adminBtn.addEventListener("click", handleAdminToggle);
  sectionTitle.appendChild(adminBtn);
}

function handleAdminToggle() {
  if (adminMode) {
    exitAdminMode();
  } else {
    showPinDialog();
  }
}

// ─── PIN dialog ───────────────────────────────────────────────────────────────

function showPinDialog() {
  closePinDialog();

  const overlay = document.createElement("div");
  overlay.className = "admin-modal-overlay";
  overlay.id = "admin-pin-dialog";
  overlay.innerHTML = `
    <div class="admin-modal admin-pin-modal" role="dialog" aria-modal="true">
      <p class="eyebrow">Acceso administrador</p>
      <p class="admin-pin-hint">Ingresa el PIN para activar el modo de edicion de la tienda.</p>
      <div class="pin-input-row">
        <input class="pin-input" id="admin-pin-input" type="password" placeholder="PIN" maxlength="12" autocomplete="off">
      </div>
      <p class="pin-error" id="pin-error"></p>
      <div class="modal-actions">
        <button class="button button-accent" id="pin-confirm-btn" type="button">Entrar</button>
        <button class="button button-ghost" id="pin-cancel-btn" type="button">Cancelar</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const input = document.getElementById("admin-pin-input");
  setTimeout(() => input.focus(), 50);

  document.getElementById("pin-confirm-btn").addEventListener("click", verifyPin);
  document.getElementById("pin-cancel-btn").addEventListener("click", closePinDialog);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closePinDialog(); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyPin(); });
}

function verifyPin() {
  const input = document.getElementById("admin-pin-input");
  if (!input) return;
  const config = window.shopConfig || {};
  const correctPin = String(config.adminPin || "1234");
  if (input.value === correctPin) {
    closePinDialog();
    enterAdminMode();
  } else {
    const errEl = document.getElementById("pin-error");
    if (errEl) errEl.textContent = "PIN incorrecto. Intenta nuevamente.";
    input.value = "";
    input.focus();
  }
}

function closePinDialog() {
  const overlay = document.getElementById("admin-pin-dialog");
  if (overlay) overlay.remove();
}

function enterAdminMode() {
  adminMode = true;
  document.body.classList.add("admin-mode");
  const btn = document.querySelector(".admin-toggle-btn");
  if (btn) {
    btn.textContent = "Salir del admin";
    btn.classList.add("button-accent");
    btn.classList.remove("button-ghost");
  }
  renderStoreUI();
}

function exitAdminMode() {
  adminMode = false;
  document.body.classList.remove("admin-mode");
  const btn = document.querySelector(".admin-toggle-btn");
  if (btn) {
    btn.textContent = "Administrar tienda";
    btn.classList.remove("button-accent");
    btn.classList.add("button-ghost");
  }
  renderStoreUI();
}

// ─── Render ───────────────────────────────────────────────────────────────────

function renderStoreUI() {
  const mount = document.getElementById("store-sections");
  if (!mount) return;

  if (!storeData.length) {
    mount.innerHTML = adminMode
      ? `<div class="empty-state-admin"><p>No hay secciones todavia.</p></div>`
      : `<p class="empty-state">Aun no hay secciones de tienda configuradas.</p>`;
  } else {
    mount.innerHTML = storeData.map((section, idx) => buildSectionHtml(section, idx)).join("");
  }

  if (adminMode) {
    const addRow = document.createElement("div");
    addRow.className = "add-section-row";
    addRow.innerHTML = `<button class="button button-ghost add-section-btn" type="button" id="add-section-btn">+ Nueva seccion</button>`;
    mount.appendChild(addRow);
    document.getElementById("add-section-btn").addEventListener("click", openAddSectionModal);
    bindStoreEvents(mount);
  }
}

function buildSectionHtml(section, idx) {
  const isFirst = idx === 0;
  const isLast = idx === storeData.length - 1;

  const adminBar = adminMode ? `
    <div class="admin-section-bar">
      <span class="admin-bar-label">Editar seccion</span>
      <div class="admin-bar-actions">
        <button class="admin-btn" type="button" data-action="edit-section" data-sid="${escHtml(section.id)}">Renombrar</button>
        ${!isFirst ? `<button class="admin-btn" type="button" data-action="move-up" data-sid="${escHtml(section.id)}">&#8593; Subir</button>` : ""}
        ${!isLast ? `<button class="admin-btn" type="button" data-action="move-down" data-sid="${escHtml(section.id)}">&#8595; Bajar</button>` : ""}
        <button class="admin-btn admin-btn-danger" type="button" data-action="delete-section" data-sid="${escHtml(section.id)}">Eliminar seccion</button>
      </div>
    </div>
  ` : "";

  const addProductRow = adminMode ? `
    <div class="add-product-row">
      <button class="button button-ghost" type="button" data-action="add-product" data-sid="${escHtml(section.id)}">+ Agregar producto</button>
    </div>
  ` : "";

  const products = (section.products || [])
    .map((p, pIdx) => buildProductHtml(p, section.id, pIdx))
    .join("");

  return `
    <section class="store-section${adminMode ? " store-section-admin" : ""}" id="store-${escHtml(section.id)}">
      ${adminBar}
      <div class="store-section-head">
        <div>
          <p class="eyebrow">Seccion</p>
          <h3>${escHtml(section.title)}</h3>
        </div>
        <p>${escHtml(section.description || "")}</p>
      </div>
      <div class="shop-grid dynamic-grid">
        ${products}
      </div>
      ${addProductRow}
    </section>
  `;
}

function buildProductHtml(product, sectionId, pIdx) {
  const adminOverlay = adminMode ? `
    <div class="product-admin-overlay">
      <button class="admin-icon-btn" type="button"
        data-action="edit-product" data-sid="${escHtml(sectionId)}" data-pidx="${pIdx}"
        title="Editar producto">&#9998;</button>
      <button class="admin-icon-btn admin-icon-danger" type="button"
        data-action="delete-product" data-sid="${escHtml(sectionId)}" data-pidx="${pIdx}"
        title="Eliminar producto">&#10005;</button>
    </div>
  ` : "";

  const imgHtml = product.image
    ? `<img src="${escHtml(product.image)}" alt="${escHtml(product.name)}" loading="lazy">`
    : `<div class="product-no-image">Sin imagen</div>`;

  return `
    <article class="shop-card${adminMode ? " shop-card-admin" : ""}">
      <div class="product-visual">
        ${imgHtml}
        ${product.badge ? `<span class="product-badge">${escHtml(product.badge)}</span>` : ""}
        ${adminOverlay}
      </div>
      <h3>${escHtml(product.name)}</h3>
      <p>${escHtml(product.description || "")}</p>
      <strong>${escHtml(product.price || "")}</strong>
    </article>
  `;
}

// ─── Event binding ────────────────────────────────────────────────────────────

function bindStoreEvents(mount) {
  mount.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", handleStoreAction);
  });
}

function handleStoreAction(e) {
  const btn = e.currentTarget;
  const { action, sid, pidx } = btn.dataset;
  const pIndex = pidx !== undefined ? Number(pidx) : null;

  switch (action) {
    case "edit-section":    openEditSectionModal(sid); break;
    case "delete-section":  deleteSection(sid); break;
    case "move-up":         moveSectionUp(sid); break;
    case "move-down":       moveSectionDown(sid); break;
    case "add-product":     openProductModal(sid, null); break;
    case "edit-product":    openProductModal(sid, pIndex); break;
    case "delete-product":  deleteProduct(sid, pIndex); break;
  }
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

function getSectionById(sid) {
  return storeData.find((s) => s.id === sid);
}

function openAddSectionModal() {
  const tempId = "s" + Date.now();
  openModal(
    `<p class="eyebrow">Nueva seccion</p>
     <div class="field-group">
       <label>Titulo</label>
       <input type="text" id="mf-sec-title" placeholder="Ej: Ropa de marca" autocomplete="off">
     </div>
     <div class="field-group">
       <label>Descripcion (opcional)</label>
       <input type="text" id="mf-sec-desc" placeholder="Breve descripcion visible bajo el titulo">
     </div>`,
    () => {
      const title = document.getElementById("mf-sec-title").value.trim();
      const description = document.getElementById("mf-sec-desc").value.trim();
      if (!title) { showModalError("El titulo es obligatorio."); return false; }
      storeData.push({ id: tempId, title, description, products: [] });
      saveStoreData();
      renderStoreUI();
      return true;
    },
    "Crear seccion"
  );
}

function openEditSectionModal(sid) {
  const section = getSectionById(sid);
  if (!section) return;
  openModal(
    `<p class="eyebrow">Editar seccion</p>
     <div class="field-group">
       <label>Titulo</label>
       <input type="text" id="mf-sec-title" value="${escHtml(section.title)}" autocomplete="off">
     </div>
     <div class="field-group">
       <label>Descripcion</label>
       <input type="text" id="mf-sec-desc" value="${escHtml(section.description || "")}">
     </div>`,
    () => {
      const title = document.getElementById("mf-sec-title").value.trim();
      const description = document.getElementById("mf-sec-desc").value.trim();
      if (!title) { showModalError("El titulo es obligatorio."); return false; }
      section.title = title;
      section.description = description;
      saveStoreData();
      renderStoreUI();
      return true;
    },
    "Guardar cambios"
  );
}

function openProductModal(sid, pIdx) {
  const section = getSectionById(sid);
  if (!section) return;
  const isEdit = pIdx !== null && pIdx !== undefined;
  const product = isEdit ? (section.products[pIdx] || {}) : {};

  openModal(
    `<p class="eyebrow">${isEdit ? "Editar producto" : "Nuevo producto"}</p>
     <div class="field-group">
       <label>Nombre del producto</label>
       <input type="text" id="mf-p-name" value="${escHtml(product.name || "")}" placeholder="Ej: Cera mate premium" autocomplete="off">
     </div>
     <div class="field-group">
       <label>Descripcion</label>
       <input type="text" id="mf-p-desc" value="${escHtml(product.description || "")}" placeholder="Descripcion corta del producto">
     </div>
     <div class="field-grid">
       <div class="field-group">
         <label>Precio</label>
         <input type="text" id="mf-p-price" value="${escHtml(product.price || "")}" placeholder="$38.000 COP">
       </div>
       <div class="field-group">
         <label>Badge (opcional)</label>
         <input type="text" id="mf-p-badge" value="${escHtml(product.badge || "")}" placeholder="Top ventas">
       </div>
     </div>
     <div class="field-group">
       <label>URL de imagen</label>
       <input type="text" id="mf-p-image" value="${escHtml(product.image || "")}" placeholder="https://...">
     </div>
     <div class="modal-img-preview" id="mf-img-preview" style="${product.image ? "display:block" : "display:none"}">
       <img id="mf-img-tag" src="${escHtml(product.image || "")}" alt="preview">
     </div>`,
    () => {
      const name = document.getElementById("mf-p-name").value.trim();
      const description = document.getElementById("mf-p-desc").value.trim();
      const price = document.getElementById("mf-p-price").value.trim();
      const badge = document.getElementById("mf-p-badge").value.trim();
      const image = document.getElementById("mf-p-image").value.trim();
      if (!name) { showModalError("El nombre es obligatorio."); return false; }
      const productData = { name, description, price, badge, image };
      if (!section.products) section.products = [];
      if (isEdit) {
        section.products[pIdx] = productData;
      } else {
        section.products.push(productData);
      }
      saveStoreData();
      renderStoreUI();
      return true;
    },
    isEdit ? "Guardar cambios" : "Agregar producto"
  );

  // Live image preview
  setTimeout(() => {
    const imgInput = document.getElementById("mf-p-image");
    if (!imgInput) return;
    imgInput.addEventListener("input", () => {
      const preview = document.getElementById("mf-img-preview");
      const tag = document.getElementById("mf-img-tag");
      if (imgInput.value.trim()) {
        tag.src = imgInput.value.trim();
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
      }
    });
  }, 50);
}

function deleteSection(sid) {
  if (!confirm("Eliminar esta seccion y todos sus productos?\nEsta accion no se puede deshacer.")) return;
  storeData = storeData.filter((s) => s.id !== sid);
  saveStoreData();
  renderStoreUI();
}

function moveSectionUp(sid) {
  const idx = storeData.findIndex((s) => s.id === sid);
  if (idx <= 0) return;
  [storeData[idx - 1], storeData[idx]] = [storeData[idx], storeData[idx - 1]];
  saveStoreData();
  renderStoreUI();
}

function moveSectionDown(sid) {
  const idx = storeData.findIndex((s) => s.id === sid);
  if (idx < 0 || idx >= storeData.length - 1) return;
  [storeData[idx], storeData[idx + 1]] = [storeData[idx + 1], storeData[idx]];
  saveStoreData();
  renderStoreUI();
}

function deleteProduct(sid, pIdx) {
  const section = getSectionById(sid);
  if (!section) return;
  if (!confirm("Eliminar este producto?")) return;
  section.products.splice(pIdx, 1);
  saveStoreData();
  renderStoreUI();
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function openModal(bodyHtml, onConfirm, confirmLabel) {
  closeModal();
  const overlay = document.createElement("div");
  overlay.className = "admin-modal-overlay";
  overlay.id = "admin-modal-overlay";
  overlay.innerHTML = `
    <div class="admin-modal" role="dialog" aria-modal="true">
      <div class="admin-modal-body">${bodyHtml}</div>
      <p class="modal-error" id="modal-error"></p>
      <div class="modal-actions">
        <button class="button button-accent" id="modal-confirm-btn" type="button">${escHtml(confirmLabel || "Guardar")}</button>
        <button class="button button-ghost" id="modal-cancel-btn" type="button">Cancelar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector("#modal-confirm-btn").addEventListener("click", () => {
    if (onConfirm() !== false) closeModal();
  });
  overlay.querySelector("#modal-cancel-btn").addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });

  setTimeout(() => {
    const first = overlay.querySelector("input");
    if (first) first.focus();
  }, 50);
}

function closeModal() {
  const overlay = document.getElementById("admin-modal-overlay");
  if (overlay) overlay.remove();
}

function showModalError(msg) {
  const el = document.getElementById("modal-error");
  if (el) el.textContent = msg;
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
