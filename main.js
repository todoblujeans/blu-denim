/* ========= CONFIG GLOBAL ========= */

// Año en footer
document.addEventListener("DOMContentLoaded", () => {
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
});

// WhatsApp principal
window.WHATSAPP_NUM = "56969196225";

// Formato CLP
function cl(n) { return Number(n).toLocaleString("es-CL"); }

/* ========= TALLAS ========= */

function leerTallaDesde(rootEl) {
  const sel = rootEl.querySelector(".size-select");
  return sel ? sel.value.trim() : "";
}

function crearSizePicker(sizesCSV) {
  const wrap = document.createElement("div");
  wrap.className = "size-picker";
  wrap.innerHTML = `
    <label for="">Talla</label>
    <select class="size-select">
      <option value="">Selecciona talla</option>
      ${sizesCSV.split(",").map(s => `<option value="${s.trim()}">${s.trim()}</option>`).join("")}
    </select>
  `;
  return wrap;
}

function initSizePickers() {
  // Categorías (.product con data-sizes)
  document.querySelectorAll(".product").forEach(card => {
    const sizes = card.dataset.sizes;
    if (!sizes) return;
    if (card.dataset.sizeInit === "1") return;

    if (!card.querySelector(".size-picker")) {
      const actions = card.querySelector(".product-actions");
      const picker = crearSizePicker(sizes);
      if (actions) actions.insertAdjacentElement("beforebegin", picker);
      else card.appendChild(picker);
    }
    card.dataset.sizeInit = "1";
  });

  // Fichas: insertar antes del precio si hay data-sizes
  document.querySelectorAll(".price[data-sizes]").forEach(p => {
    if (p.dataset.sizeInit === "1") return;
    if (!(p.previousElementSibling && p.previousElementSibling.classList.contains("size-picker"))) {
      const sizes = p.dataset.sizes;
      const picker = crearSizePicker(sizes);
      p.insertAdjacentElement("beforebegin", picker);
    }
    p.dataset.sizeInit = "1";
  });

  // Notifica cuando cambie la talla (para recomponer links si hace falta)
  document.addEventListener("change", (e) => {
    if (e.target && e.target.classList.contains("size-select")) {
      document.dispatchEvent(new Event("talla-cambiada"));
    }
  }, { once: true });
}

/* ========= COMPRA WHATSAPP ========= */

// Categorías
function comprarCard(el) {
  const card = el.closest(".product");
  if (!card) return;

  const talla = leerTallaDesde(card);
  if (!talla) { alert("Por favor, selecciona tu talla."); return; }

  const nombre = card.dataset.name || "Producto";

  const msg = `¡Hola! Me gustaría saber si está disponible el modelo ${nombre} en la talla ${talla}. Me interesa comprarlo.`;
  el.href = `https://wa.me/${window.WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
}
window.comprarCard = comprarCard;

// Fichas
function comprarDesdeFicha(buyBtnSelector, priceSelector, nombre, sku) {
  const buyEl = document.querySelector(buyBtnSelector);
  const priceEl = document.querySelector(priceSelector);
  if (!buyEl || !priceEl) return;

  function updateBuyLink() {
    const contenedor = priceEl.parentElement;
    const talla = leerTallaDesde(contenedor);
    if (!talla) { buyEl.href = "#"; return; }

    const msg = `¡Hola! Me gustaría saber si está disponible el modelo ${nombre} en la talla ${talla}. Me interesa comprarlo.`;
    buyEl.href = `https://wa.me/${window.WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`;
  }

  document.addEventListener("talla-cambiada", updateBuyLink);
  updateBuyLink();

  buyEl.addEventListener("click", (e) => {
    if (!buyEl.href || buyEl.href.endsWith("#")) {
      e.preventDefault();
      alert("Por favor, selecciona tu talla antes de continuar.");
    }
  });
}
window.comprarDesdeFicha = comprarDesdeFicha;

/* ========= SLIDERS ========= */

function initThumbSliders() {
  const sliders = document.querySelectorAll(".thumb-slider");
  sliders.forEach((slider) => {
    const slides = slider.querySelectorAll(".thumb-slide");
    const dotsC = slider.querySelector(".thumb-dots");
    if (!slides.length || !dotsC) return;

    let idx = 0;
    const dots = [];

    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.addEventListener("click", () => { idx = i; render(); restart(); });
      dotsC.appendChild(b);
      dots.push(b);
    });

    function render() {
      slides.forEach((s, i) => s.classList.toggle("active", i === idx));
      dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    }
    function next() { idx = (idx + 1) % slides.length; render(); }

    let timer = null;
    function start() { timer = setInterval(next, 3000); }
    function stop() { if (timer) clearInterval(timer); }
    function restart() { stop(); start(); }

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);

    render();
    if (slider.dataset.autoplay !== "false") start();
  });
}
window.initThumbSliders = initThumbSliders;

function initBigSlider() {
  const container = document.getElementById("slider");
  if (!container) return;

  const slides = container.querySelectorAll(".slide");
  const prev = document.getElementById("prevBtn");
  const next = document.getElementById("nextBtn");
  const dotsC = document.getElementById("dots");
  if (!slides.length || !dotsC) return;

  let idx = 0;
  const dots = [];

  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.addEventListener("click", () => { idx = i; render(); restart(); });
    dotsC.appendChild(b);
    dots.push(b);
  });

  function render() {
    slides.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
  }
  function nextSlide() { idx = (idx + 1) % slides.length; render(); }
  function prevSlide() { idx = (idx - 1 + slides.length) % slides.length; render(); }

  let timer = null;
  function start() { timer = setInterval(nextSlide, 4000); }
  function stop() { if (timer) clearInterval(timer); }
  function restart() { stop(); start(); }

  if (prev) prev.addEventListener("click", () => { stop(); prevSlide(); start(); });
  if (next) next.addEventListener("click", () => { stop(); nextSlide(); start(); });
  container.addEventListener("mouseenter", stop);
  container.addEventListener("mouseleave", start);

  render();
  start();
}
window.initBigSlider = initBigSlider;

/* ========= VOLVER ARRIBA ========= */

function initBackToTop() {
  // Soporta #ir-arriba (home) o #toTop (otras páginas antiguas)
  const btn = document.getElementById("ir-arriba") || document.getElementById("toTop");
  if (!btn) return;

  const toggle = () => {
    if (window.scrollY > 400) {
      btn.classList.add("show");
      btn.style.display = "grid";
    } else {
      btn.classList.remove("show");
      btn.style.display = "none";
    }
  };

  window.addEventListener("scroll", toggle, { passive: true });
  toggle();

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ========= BAJO STOCK ========= */
/* Muestra una pill en tarjetas y una nota pequeña bajo tallas en ficha.
   Marca los productos en el HTML con data-stock="N" (N = unidades disponibles). */

const LOW_STOCK_LIMIT = 5;

function renderLowStockCards() {
  document.querySelectorAll(".product").forEach(card => {
    const raw = card.dataset.stock;
    if (!raw || card.dataset.lowRendered === "1") return;

    const stock = parseInt(raw, 10);
    if (Number.isNaN(stock) || stock <= 0) return; // si quieres, aquí podrías manejar "agotado"

    if (stock <= LOW_STOCK_LIMIT) {
      // insertar badge sobre la imagen (thumb-slider ya es position:relative)
      const slider = card.querySelector(".thumb-slider") || card;
      const badge = document.createElement("div");
      badge.className = "stock-badge";
      badge.textContent = "¡Bajo stock!";
      slider.appendChild(badge);
    }

    card.dataset.lowRendered = "1";
  });
}

function renderLowStockDetail() {
  // Busca cualquier elemento con data-stock dentro del main de la página
  const root = document.querySelector("main") || document;
  const target = root.querySelector("[data-stock]");
  if (!target || target.dataset.lowRendered === "1") return;

  const stock = parseInt(target.dataset.stock, 10);
  if (Number.isNaN(stock) || stock <= 0) return;

  if (stock <= LOW_STOCK_LIMIT) {
    // Insertar una notita justo debajo del selector de tallas (si existe)
    const sizePicker = root.querySelector(".size-picker");
    const note = document.createElement("div");
    note.className = "stock-note";
    note.innerHTML = `¡Bajo stock! <small>Quedan pocas unidades disponibles.</small>`;
    if (sizePicker) {
      sizePicker.insertAdjacentElement("afterend", note);
    } else {
      // respaldo: si no hay size-picker, lo ponemos debajo del precio
      const priceEl = root.querySelector(".price");
      if (priceEl) priceEl.insertAdjacentElement("afterend", note);
    }
  }

  target.dataset.lowRendered = "1";
}

/* ========= INIT ========= */

document.addEventListener("DOMContentLoaded", () => {
  initSizePickers();
  initThumbSliders();
  initBigSlider();
  initBackToTop();

  // Bajo stock
  renderLowStockCards();
  renderLowStockDetail();
});




