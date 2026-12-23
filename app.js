const products = window.PRODUCTS || [];
const config = window.STORE_CONFIG || {};
const grid = document.querySelector("#productGrid");
const chips = document.querySelector("#categoryChips");
const searchInput = document.querySelector("#searchInput");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const dialog = document.querySelector("#productDialog");
const dialogContent = document.querySelector("#dialogContent");
const drawer = document.querySelector("#cartDrawer");
const scrim = document.querySelector("#scrim");
const cartItems = document.querySelector("#cartItems");
const cartEmpty = document.querySelector("#cartEmpty");

let activeCategory = "Todas";
let cart = loadCart();

function loadCart() {
  try { return JSON.parse(localStorage.getItem("romance-cart") || "[]"); }
  catch { return []; }
}
function saveCart() {
  localStorage.setItem("romance-cart", JSON.stringify(cart));
  renderCart();
}
function showToast(message) {
  let toast = document.querySelector("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  }[char]));
}
function visibleProducts() {
  return products.filter(product => product.active !== false && (product.images?.length || (product.image && !product.image.includes("placeholder"))));
}
function categories() {
  return ["Todas", ...new Set(visibleProducts().map(product => product.category).filter(Boolean))];
}
function renderChips() {
  chips.innerHTML = categories().map(category => `
    <button class="chip ${category === activeCategory ? "active" : ""}" type="button" data-category="${escapeHtml(category)}">
      ${escapeHtml(category)}
    </button>`).join("");
  chips.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderChips();
      renderProducts();
    });
  });
}
function filteredProducts() {
  const term = searchInput.value.trim().toLowerCase();
  return visibleProducts().filter(product => {
    const categoryOk = activeCategory === "Todas" || product.category === activeCategory;
    const text = `${product.name} ${product.reference} ${product.category}`.toLowerCase();
    return categoryOk && (!term || text.includes(term));
  });
}
function renderProducts() {
  const list = filteredProducts();
  resultCount.textContent = `${list.length} ${list.length === 1 ? "peça" : "peças"}`;
  emptyState.hidden = list.length > 0;
  grid.innerHTML = list.map(product => `
    <article class="card">
      <button class="card__image" type="button" data-details="${escapeHtml(product.id)}" aria-label="Ver ${escapeHtml(product.name)}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy"></button>
      <div class="card__body">
        <h3>${escapeHtml(product.name)}</h3>
        <p class="ref">Ref.: ${escapeHtml(product.reference || "-")}</p>
        <button class="details-link" type="button" data-details="${escapeHtml(product.id)}">Ver detalhes ›</button>
        <button class="want-button" type="button" data-want="${escapeHtml(product.id)}">${cart.filter(item => item.productId === product.id).reduce((sum,item)=>sum+item.qty,0) ? `Na sacola: ${cart.filter(item => item.productId === product.id).reduce((sum,item)=>sum+item.qty,0)}` : "QUERO!"}</button>
      </div>
    </article>`).join("");
  grid.querySelectorAll("[data-details]").forEach(button =>
    button.addEventListener("click", () => openProduct(button.dataset.details)));
  grid.querySelectorAll("[data-want]").forEach(button =>
    button.addEventListener("click", () => openProduct(button.dataset.want)));
}
function options(values, placeholder) {
  const list = values?.length ? values : ["Combinar pelo WhatsApp"];
  return `<option value="">${placeholder}</option>` + list.map(value =>
    `<option value="${escapeHtml(value)}">${escapeHtml(value === "U" ? "Tamanho único" : value)}</option>`).join("");
}
function availableSizes(product) {
  if (product.availableSizes) return product.availableSizes;
  if (product.stockBySize) {
    return Object.entries(product.stockBySize)
      .filter(([, qty]) => Number(qty) > 0)
      .map(([size]) => size);
  }
  return product.sizes || [];
}
function openProduct(id) {
  const product = visibleProducts().find(item => item.id === id);
  if (!product) return;
  const images = product.images?.length ? product.images : [product.image];
  const sizes = availableSizes(product);
  const quantities = Object.fromEntries(sizes.map(size => [size, 0]));
  dialogContent.innerHTML = `
    <article class="detail">
      <div class="carousel" aria-label="Fotos de ${escapeHtml(product.name)}">
        <div class="carousel__track" id="carouselTrack">
          ${images.map((src, index) => `<img src="${escapeHtml(src)}" alt="${escapeHtml(product.name)} — foto ${index + 1} de ${images.length}" loading="${index === 0 ? "eager" : "lazy"}">`).join("")}
        </div>
        ${images.length > 1 ? `<div class="carousel__counter" id="carouselCounter">1/${images.length}</div>
        <div class="carousel__dots">${images.map((_, index) => `<span class="carousel__dot ${index === 0 ? "active" : ""}"></span>`).join("")}</div>` : ""}
      </div>
      <div class="detail__body">
        <div>
          <h2>${escapeHtml(product.name)}</h2>
          <p>Ref.: ${escapeHtml(product.reference || "-")} • ${escapeHtml(product.category || "")}</p>
        </div>
        ${product.description ? `<p>${escapeHtml(product.description)}</p>` : ""}
        <div class="size-picker" aria-label="Quantidades por tamanho">
          <strong>Tamanhos e quantidades</strong>
          ${sizes.map(size => `
            <div class="size-row">
              <span class="size-label">${escapeHtml(size === "U" ? "Tamanho único" : size)}</span>
              <div class="stepper">
                <button type="button" data-step="-1" data-size="${escapeHtml(size)}" aria-label="Diminuir tamanho ${escapeHtml(size)}">−</button>
                <output id="qty-${escapeHtml(size)}">0</output>
                <button type="button" data-step="1" data-size="${escapeHtml(size)}" aria-label="Aumentar tamanho ${escapeHtml(size)}">+</button>
              </div>
            </div>`).join("")}
        </div>
        <button class="want-button" id="addToCart" type="button">QUERO! Adicionar à sacola</button>
        <p class="hint" id="detailHint">Use + e − para escolher quantas peças de cada tamanho.</p>
      </div>
    </article>`;
  dialog.showModal();
  const track = document.querySelector("#carouselTrack");
  if (track && images.length > 1) {
    track.addEventListener("scroll", () => {
      const index = Math.min(images.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
      document.querySelector("#carouselCounter").textContent = `${index + 1}/${images.length}`;
      dialogContent.querySelectorAll(".carousel__dot").forEach((dot, i) => dot.classList.toggle("active", i === index));
    }, { passive: true });
  }
  dialogContent.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => {
      const size = button.dataset.size;
      const max = Number(product.maxQtyBySize?.[size] ?? product.stockBySize?.[size] ?? 99);
      quantities[size] = Math.min(max, Math.max(0, quantities[size] + Number(button.dataset.step)));
      document.querySelector(`#qty-${CSS.escape(size)}`).textContent = quantities[size];
    });
  });
  document.querySelector("#addToCart").addEventListener("click", () => {
    const selected = Object.entries(quantities).filter(([, qty]) => qty > 0);
    if (!selected.length) {
      document.querySelector("#detailHint").textContent = "Escolha pelo menos uma peça usando o botão + em um tamanho.";
      return;
    }
    selected.forEach(([size, qty]) => addToCart(product, { size, qty }));
    dialog.close();
    showToast("Adicionado à sacola. Continue escolhendo.");
  });
}
function addToCart(product, selection) {
  const key = [product.id, selection.size].join("|");
  const existing = cart.find(item => item.key === key);
  if (existing) existing.qty += selection.qty;
  else cart.push({ key, productId: product.id, ...selection });
  saveCart();
}
function cartDetailed() {
  return cart.map(item => ({ ...item, product: products.find(product => product.id === item.productId) }))
    .filter(item => item.product);
}
function renderCart() {
  const detailed = cartDetailed();
  const count = detailed.reduce((sum, item) => sum + item.qty, 0);
    document.querySelector("#floatingCount").textContent = count;
  cartEmpty.hidden = detailed.length > 0;
  const grouped = new Map();
  detailed.forEach(item => {
    if (!grouped.has(item.productId)) grouped.set(item.productId, { product: item.product, sizes: [] });
    grouped.get(item.productId).sizes.push(item);
  });
  cartItems.innerHTML = [...grouped.values()].map(group => `
    <article class="cart-item">
      <img src="${escapeHtml(group.product.image)}" alt="">
      <div>
        <h3>${escapeHtml(group.product.name)}</h3>
        <p>Ref.: ${escapeHtml(group.product.reference || "-")}</p>
        <ul class="cart-sizes">
          ${group.sizes.map(item => `<li><strong>${escapeHtml(item.size === "U" ? "Tamanho único" : item.size)}</strong><span>${item.qty} ${item.qty === 1 ? "peça" : "peças"}</span></li>`).join("")}
        </ul>
      </div>
      <button class="remove" type="button" data-remove-product="${escapeHtml(group.product.id)}">Remover</button>
    </article>`).join("");
  cartItems.querySelectorAll("[data-remove-product]").forEach(button => {
    button.addEventListener("click", () => {
      cart = cart.filter(item => item.productId !== button.dataset.removeProduct);
      saveCart();
    });
  });
  const hasWhatsapp = Boolean(String(config.whatsappNumber || "").replace(/\D/g, ""));
  document.querySelector("#sendWhatsapp").disabled = !detailed.length || !hasWhatsapp;
  document.querySelector("#whatsappHint").textContent = hasWhatsapp
    ? "Disponibilidade é confirmada na conversa."
    : "Protótipo: falta cadastrar o número de WhatsApp em data/config.js.";
}
function openCart() {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  scrim.hidden = false;
}
function closeCart() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  scrim.hidden = true;
}
function orderMessage() {
  const notes = document.querySelector("#customerNotes").value.trim();
  const grouped = new Map();
  cartDetailed().forEach(item => {
    if (!grouped.has(item.productId)) grouped.set(item.productId, { product: item.product, sizes: [] });
    grouped.get(item.productId).sizes.push(item);
  });
  const total = [...grouped.values()].reduce((sum, group) => sum + group.sizes.reduce((s, item) => s + item.qty, 0), 0);
  const lines = ["Olá! Sou consultora Romance 💖", "Quero montar minha sacola com estas peças:", ""];
  [...grouped.values()].forEach((group, index) => {
    lines.push(`*${index + 1}. ${group.product.name}*${group.product.reference ? ` (Ref. ${group.product.reference})` : ""}`);
    lines.push("   " + group.sizes.map(item => `${item.size === "U" ? "Tamanho único" : item.size}: ${item.qty}`).join("  •  "));
    lines.push("");
  });
  lines.push(`*Total: ${total} ${total === 1 ? "peça" : "peças"}*`);
  if (notes) {
    lines.push("");
    lines.push(`📝 *Observações:* ${notes}`);
  }
  lines.push("");
  lines.push("Pode me confirmar a disponibilidade? Obrigada! 😊");
  return lines.join("\n");
}

searchInput.addEventListener("input", renderProducts);
document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
document.querySelector("#floatingCart").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
scrim.addEventListener("click", closeCart);
document.querySelector("#orderForm").addEventListener("submit", event => {
  event.preventDefault();
  const number = String(config.whatsappNumber || "").replace(/\D/g, "");
  if (!number || !cartDetailed().length) return;
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(orderMessage())}`, "_blank", "noopener");
});

renderChips();
renderProducts();
renderCart();
