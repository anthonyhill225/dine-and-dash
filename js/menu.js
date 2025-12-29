

const LS_MENU_KEY = "dd_menu_items";
const LS_CART_KEY = "dd_cart";
const LS_ORDERS_KEY = "dd_orders";

// Menu elements
const menuGrid = document.getElementById("menuGrid");
const emptyMenu = document.getElementById("emptyMenu");
const categoryFilter = document.getElementById("categoryFilter");
const searchMenu = document.getElementById("searchMenu");

// Cart elements
const cartList = document.getElementById("cartList");
const emptyCart = document.getElementById("emptyCart");
const cartTotalEl = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCartBtn");

// Checkout elements
const checkoutForm = document.getElementById("checkoutForm");
const custName = document.getElementById("custName");
const custPhone = document.getElementById("custPhone");
const custAddress = document.getElementById("custAddress");

// Sticky cart button elements
const cartCountEl = document.getElementById("cartCount");
const cartJumpBtn = document.getElementById("cartJumpBtn");

// My Orders elements
const myOrdersTbody = document.getElementById("myOrdersTbody");
const myOrdersEmpty = document.getElementById("myOrdersEmpty");
const clearMyOrdersBtn = document.getElementById("clearMyOrdersBtn");
const myOrderDetails = document.getElementById("myOrderDetails");

// Toast + Modal
let toast;
let myOrderModal;

document.addEventListener("DOMContentLoaded", () => {
  const toastEl = document.getElementById("ddToast");
  if (toastEl) toast = new bootstrap.Toast(toastEl, { delay: 1400 });

  const modalEl = document.getElementById("myOrderModal");
  if (modalEl) myOrderModal = new bootstrap.Modal(modalEl);

  // Force initial UI sync 
  updateCartCount();
  renderCart();
  renderMyOrders();
});

// ---------- Helpers ----------
function showToast(msg) {
  const t = document.getElementById("toastText");
  if (t) t.textContent = msg;
  toast?.show();
}

function money(n) {
  const num = Number(n || 0);
  return `£${num.toFixed(2)}`;
}

function getLS(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function setLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---------- Menu Loading (AJAX) ----------
async function loadMenuItems() {
  const saved = getLS(LS_MENU_KEY, []);
  if (saved.length > 0) return saved;

  try {
    const res = await fetch("data/menu.json");
    if (!res.ok) throw new Error("menu.json not found");
    const data = await res.json();

    setLS(LS_MENU_KEY, data);
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
}

// ---------- Render Menu ----------
let allItems = [];

function fillCategories(items) {
  const cats = ["All", ...Array.from(new Set(items.map(i => i.category))).sort()];
  categoryFilter.innerHTML = "";
  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c === "All" ? "All categories" : c;
    categoryFilter.appendChild(opt);
  }
}

function renderMenu(items) {
  menuGrid.innerHTML = "";

  if (!items.length) {
    emptyMenu.classList.remove("d-none");
    return;
  }
  emptyMenu.classList.add("d-none");

  for (const item of items) {
    const col = document.createElement("div");
    col.className = "col-md-6";

    col.innerHTML = `
      <div class="card-glass item-card p-0 h-100">
        <img class="item-img" src="${item.image}" alt="${item.name}" />
        <div class="p-3">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div style="min-width:0;">
              <div class="fw-bold text-truncate">${item.name}</div>
              <div class="small text-muted">${item.category}</div>
            </div>
            <div class="price-tag">${money(item.price)}</div>
          </div>

          <button class="btn btn-dark w-100 mt-3" data-action="add" data-id="${item.id}">
            Add to cart
          </button>
        </div>
      </div>
    `;

    menuGrid.appendChild(col);
  }
}

function applyFilters() {
  const cat = categoryFilter.value;
  const q = (searchMenu.value || "").trim().toLowerCase();

  let items = allItems.slice();

  if (cat && cat !== "All") items = items.filter(i => i.category === cat);
  if (q) items = items.filter(i => i.name.toLowerCase().includes(q));

  renderMenu(items);
}

// ---------- Cart ----------
function getCart() {
  return getLS(LS_CART_KEY, []);
}

function setCart(cart) {
  setLS(LS_CART_KEY, cart);
  updateCartCount(); // ALWAYS update the top bar immediately
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
  if (cartCountEl) cartCountEl.textContent = String(count);
}

function addToCart(itemId) {
  const cart = getCart();
  const item = allItems.find(i => i.id === itemId);
  if (!item) return;

  const existing = cart.find(c => c.id === itemId);
  if (existing) existing.qty += 1;
  else cart.push({ id: item.id, name: item.name, price: Number(item.price), qty: 1 });

  setCart(cart);
  renderCart();
  updateCartCount(); // extra force update (bulletproof)
  showToast("Added to cart ✅");
}

function cartTotals(cart) {
  const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  return { total };
}

function renderCart() {
  const cart = getCart();
  cartList.innerHTML = "";

  if (cart.length === 0) emptyCart.classList.remove("d-none");
  else emptyCart.classList.add("d-none");

  for (const item of cart) {
    const row = document.createElement("div");
    row.className = "d-flex align-items-center justify-content-between gap-2 py-2";
    row.style.borderBottom = "1px solid rgba(255,255,255,0.08)";

    row.innerHTML = `
      <div style="min-width: 0;">
        <div class="fw-semibold text-truncate">${item.name}</div>
        <div class="small text-muted">${money(item.price)}</div>
      </div>

      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-light btn-sm" data-action="dec" data-id="${item.id}">-</button>
        <div class="fw-bold" style="width: 24px; text-align:center;">${item.qty}</div>
        <button class="btn btn-outline-light btn-sm" data-action="inc" data-id="${item.id}">+</button>
        <button class="btn btn-danger-soft btn-sm" data-action="remove" data-id="${item.id}">x</button>
      </div>
    `;

    cartList.appendChild(row);
  }

  const { total } = cartTotals(cart);
  cartTotalEl.textContent = money(total);

  updateCartCount();
}

function updateQty(id, delta) {
  const cart = getCart();
  const item = cart.find(x => x.id === id);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) setCart(cart.filter(x => x.id !== id));
  else setCart(cart);

  renderCart();
  updateCartCount();
}

function removeItem(id) {
  setCart(getCart().filter(x => x.id !== id));
  renderCart();
  updateCartCount();
}

clearCartBtn?.addEventListener("click", () => {
  setCart([]);
  renderCart();
  updateCartCount();
  showToast("Cart cleared");
});

cartList?.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === "inc") updateQty(id, 1);
  if (action === "dec") updateQty(id, -1);
  if (action === "remove") removeItem(id);
});

menuGrid?.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.action === "add") addToCart(btn.dataset.id);
});

// Jump to cart
cartJumpBtn?.addEventListener("click", () => {
  document.querySelector(".cart-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

// ---------- Orders (My Orders) ----------
function getOrders() {
  return getLS(LS_ORDERS_KEY, []);
}
function setOrders(orders) {
  setLS(LS_ORDERS_KEY, orders);
}

function renderMyOrders() {
  const orders = getOrders().slice().reverse();
  if (!myOrdersTbody) return;

  myOrdersTbody.innerHTML = "";

  if (!orders.length) {
    myOrdersEmpty?.classList.remove("d-none");
    return;
  }
  myOrdersEmpty?.classList.add("d-none");

  for (const o of orders) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="fw-semibold">${o.orderId}</td>
      <td class="fw-semibold">${money(o.total)}</td>
      <td class="text-muted small">${new Date(o.createdAt).toLocaleString()}</td>
      <td class="text-end">
        <button class="btn btn-outline-light btn-sm" data-action="view" data-id="${o.orderId}">View</button>
      </td>
    `;
    myOrdersTbody.appendChild(tr);
  }
}

myOrdersTbody?.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action !== "view") return;

  const o = getOrders().find(x => x.orderId === id);
  if (!o) return;

  const itemsHtml = (o.items || []).map(it => `
    <div class="d-flex align-items-center justify-content-between py-2" style="border-bottom:1px solid rgba(255,255,255,0.08);">
      <div>
        <div class="fw-semibold">${it.name}</div>
        <div class="small text-muted">Qty: ${it.qty}</div>
      </div>
      <div class="fw-semibold">${money(it.price * it.qty)}</div>
    </div>
  `).join("");

  myOrderDetails.innerHTML = `
  <div class="mb-3 order-meta">
    <div class="order-id">
      Order ID: <span>${o.orderId}</span>
    </div>
    <div class="order-date">
      Placed: ${new Date(o.createdAt).toLocaleString()}
    </div>
  </div>


    <div class="card-glass p-3 mb-3">
      <div class="fw-bold mb-2">Delivery Details</div>
      <div><span class="text-muted">Name:</span> ${o.customer?.name || "-"}</div>
      <div><span class="text-muted">Phone:</span> ${o.customer?.phone || "-"}</div>
      <div><span class="text-muted">Address:</span> ${o.customer?.address || "-"}</div>
    </div>

    <div class="card-glass p-3 mb-3">
      <div class="fw-bold mb-2">Items</div>
      ${itemsHtml || `<div class="text-muted">No items</div>`}
    </div>

    <div class="d-flex align-items-center justify-content-between">
      <div class="fw-bold">Total</div>
      <div class="h5 mb-0 fw-bold">${money(o.total)}</div>
    </div>
  `;

  myOrderModal?.show();
});

clearMyOrdersBtn?.addEventListener("click", () => {
  const ok = confirm("Clear your order history on this device?");
  if (!ok) return;
  setOrders([]);
  renderMyOrders();
  showToast("Order history cleared");
});

// ---------- Checkout ----------
function validUKMobile(phone) {
  const p = (phone || "").replace(/\s+/g, "");
  return /^07\d{9}$/.test(p);
}

checkoutForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const cart = getCart();
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }

  const phoneOk = validUKMobile(custPhone.value);

  if (!checkoutForm.checkValidity() || !phoneOk) {
    checkoutForm.classList.add("was-validated");
    custPhone.setCustomValidity(phoneOk ? "" : "invalid");
    return;
  }
  custPhone.setCustomValidity("");

  const { total } = cartTotals(cart);

  const order = {
    orderId: "DD-" + Math.random().toString(16).slice(2, 8).toUpperCase(),
    createdAt: new Date().toISOString(),
    customer: {
      name: custName.value.trim(),
      phone: custPhone.value.trim(),
      address: custAddress.value.trim()
    },
    items: cart,
    total: Number(total.toFixed(2))
  };

  const orders = getOrders();
  orders.push(order);
  setOrders(orders);

  // Clear cart
  setCart([]);
  renderCart();
  updateCartCount();

  // Clear form
  checkoutForm.reset();
  checkoutForm.classList.remove("was-validated");

  renderMyOrders();

  // Redirect to Thank You page
  window.location.href = `thank-you.html?orderId=${encodeURIComponent(order.orderId)}`;
});

// Filters
categoryFilter?.addEventListener("change", applyFilters);
searchMenu?.addEventListener("input", applyFilters);

// ---------- Init ----------
(async function init() {
  allItems = await loadMenuItems();
  fillCategories(allItems);
  applyFilters();
  renderCart();
  updateCartCount();
  renderMyOrders();
})();
