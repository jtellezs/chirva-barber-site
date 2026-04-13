(function initLanding() {
  renderLogos();
  renderStoreSections();
})();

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
    [ [watermarkFallback, watermarkCanvas], [spotlightFallback, spotlightCanvas] ]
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
      [ [watermarkFallback, watermarkCanvas], [spotlightFallback, spotlightCanvas] ]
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

  await page.render({
    canvasContext: context,
    viewport,
    background: "rgba(0,0,0,0)"
  }).promise;
}

function renderStoreSections() {
  const mount = document.getElementById("store-sections");
  const sections = Array.isArray(window.storeSections) ? window.storeSections : [];

  if (!mount) return;

  if (!sections.length) {
    mount.innerHTML = '<p class="empty-state">Aun no hay secciones de tienda configuradas.</p>';
    return;
  }

  mount.innerHTML = sections.map((section) => `
    <section class="store-section" id="store-${section.id}">
      <div class="store-section-head">
        <div>
          <p class="eyebrow">Seccion</p>
          <h3>${section.title}</h3>
        </div>
        <p>${section.description || ""}</p>
      </div>
      <div class="shop-grid dynamic-grid">
        ${(section.products || []).map(renderProductCard).join("")}
      </div>
    </section>
  `).join("");
}

function renderProductCard(product) {
  return `
    <article class="shop-card">
      <div class="product-visual">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      </div>
      <h3>${product.name}</h3>
      <p>${product.description || ""}</p>
      <strong>${product.price || ""}</strong>
    </article>
  `;
}
