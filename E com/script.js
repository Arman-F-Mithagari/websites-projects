// Single source of product data (can be replaced with API data)
const products = [
  { id: 1, name: "Stylish Shoes", price: 49.99, image: "images/product1.svg",
    description: "Comfortable everyday shoes with a clean, modern look." },
  { id: 2, name: "Luxury Watch", price: 99.99, image: "images/product2.svg",
    description: "A classic watch that works for both office and weekend." },
  { id: 3, name: "Wireless Headphones", price: 59.99, image: "images/product3.svg",
    description: "Cable-free headphones for music, calls and study sessions." },
];

const money = (n) => `$${n.toFixed(2)}`;
const findProduct = (id) => products.find((p) => p.id === id);
const $ = (selector) => document.querySelector(selector);

// Cart stores only id and quantity; names and prices always come from `products`
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    return saved
      .filter((i) => findProduct(i.id) && Number.isInteger(i.quantity) && i.quantity > 0)
      .map((i) => ({ id: i.id, quantity: i.quantity }));
  } catch {
    return [];
  }
}

// Every cart change goes through here, so storage and screen stay in sync
function saveCart() {
  try {
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch {
    showToast("Your browser blocked saving the cart.");
  }
  renderCartCount();
  renderCart();
}

function addToCart(id) {
  const item = cart.find((i) => i.id === id);
  if (item) item.quantity++;
  else cart.push({ id, quantity: 1 });
  saveCart();
  showToast(`${findProduct(id).name} added to cart`);
}

function changeQuantity(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  showToast("Item removed from cart");
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function renderCartCount() {
  $("#cart-count").textContent = cart.reduce((sum, i) => sum + i.quantity, 0);
}

function renderProducts() {
  const grid = $("#product-grid");
  if (!grid) return;
  const query = ($("#search")?.value || "").trim().toLowerCase();
  const sort = $("#sort")?.value;
  const list = products.filter((p) => p.name.toLowerCase().includes(query));
  if (sort) list.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));

  grid.innerHTML = list.length
    ? list.map((p) => `
      <article class="product-card">
        <a href="product-details.html?id=${p.id}">
          <img src="${p.image}" alt="${p.name}">
          <h3>${p.name}</h3>
        </a>
        <p class="price">${money(p.price)}</p>
        <button class="btn" data-action="add" data-id="${p.id}">Add to Cart</button>
      </article>`).join("")
    : "<p>No products match your search.</p>";
}

function renderDetail() {
  const box = $("#product-detail");
  if (!box) return;
  const p = findProduct(Number(new URLSearchParams(location.search).get("id")));
  if (!p) {
    box.innerHTML = `<p>Product not found. <a href="products.html">See all products</a></p>`;
    return;
  }
  document.title = `${p.name} | My Shop`;
  box.innerHTML = `
    <img src="${p.image}" alt="${p.name}">
    <div>
      <h1>${p.name}</h1>
      <p>${p.description}</p>
      <p class="price">${money(p.price)}</p>
      <button class="btn" data-action="add" data-id="${p.id}">Add to Cart</button>
    </div>`;
}

function renderCart() {
  const body = $("#cart-body");
  if (!body) return;
  $("#cart-empty").hidden = cart.length > 0;
  $("#cart-content").hidden = cart.length === 0;

  let total = 0;
  body.innerHTML = cart.map(({ id, quantity }) => {
    const p = findProduct(id);
    total += p.price * quantity;
    return `
      <tr>
        <td>${p.name}</td>
        <td>${money(p.price)}</td>
        <td class="qty">
          <button data-action="dec" data-id="${id}" aria-label="Decrease ${p.name}">−</button>
          <span>${quantity}</span>
          <button data-action="inc" data-id="${id}" aria-label="Increase ${p.name}">+</button>
        </td>
        <td>${money(p.price * quantity)}</td>
        <td><button data-action="remove" data-id="${id}">Remove</button></td>
      </tr>`;
  }).join("");
  $("#cart-total").textContent = money(total);
}

// One click handler for all buttons, including ones created later
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  const { action } = button.dataset;
  if (action === "add") addToCart(id);
  if (action === "inc") changeQuantity(id, 1);
  if (action === "dec") changeQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

$("#search")?.addEventListener("input", renderProducts);
$("#sort")?.addEventListener("change", renderProducts);
$("#checkout")?.addEventListener("click", () =>
  showToast("Demo store: checkout is not connected yet."));
$("#contact-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  // No backend yet, so don't claim the message was sent
  showToast("Demo form: your message was not sent.");
});

// Keep other open tabs in sync
window.addEventListener("storage", () => {
  cart = loadCart();
  renderCartCount();
  renderCart();
});

renderCartCount();
renderProducts();
renderDetail();
renderCart();
