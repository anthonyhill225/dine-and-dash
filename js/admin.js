

const LS_ADMIN_KEY = "ff_admin_logged_in"; // keep same key from auth.js (works already)
const LS_MENU_KEY = "dd_menu_items";
const LS_ORDERS_KEY = "dd_orders";

// Elements
const itemsTbody = document.getElementById("itemsTbody");
const ordersTbody = document.getElementById("ordersTbody");
const emptyItems = document.getElementById("emptyItems");
const emptyOrders = document.getElementById("emptyOrders");
const searchInput = document.getElementById("searchInput");

const itemForm = document.getElementById("itemForm");
const formModeBadge = document.getElementById("formModeBadge");
const itemIdEl = document.getElementById("itemId");
const nameEl = document.getElementById("name");
const categoryEl = document.getElementById("category");
const priceEl = document.getElementById("price");
const imageEl = document.getElementById("image");

const resetBtn = document.getElementById("resetBtn");
const logoutBtn = document.getElementById("logoutBtn");
const loadDefaultsBtn = document.getElementById("loadDefaultsBtn");
const clearOrdersBtn = document.getElementById("clearOrdersBtn");

const orderDetails = document.getElementById("orderDetails");

// Bootstrap Modal instance
let orderModal;
document.addEventListener("DOMContentLoaded", () => {
  const modalEl = document.getElementById("orderModal");
  if (modalEl) orderModal = new bootstrap.Modal(modalEl);
});

// --- Auth guard ---
(function guard() {
  const ok = localStorage.getItem(LS_ADMIN_KEY) === "true";
  if (!ok) window.location.href = "admin-login.html";
})();

// --- Utilities ---
function money(n) {
  const num = Number(n || 0);
  return `£${num.toFixed(2)}`;
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function getMenu() {
  try { return JSON.parse(localStorage.getItem(LS_MENU_KEY)) || []; }
  catch { return []; }
}

function setMenu(items) {
  localStorage.setItem(LS_MENU_KEY, JSON.stringify(items));
}

function getOrders() {
  try { return JSON.parse(localStorage.getItem(LS_ORDERS_KEY)) || []; }
  catch { return []; }
}

function setOrders(orders) {
  localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(orders));
}

// --- Render Menu Table ---
function renderMenuTable() {
  const q = (searchInput?.value || "").trim().toLowerCase();
  const items = getMenu();

  const filtered = q
    ? items.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      )
    : items;

  itemsTbody.innerHTML = "";

  if (filtered.length === 0) {
    emptyItems.classList.remove("d-none");
    return;
  }
  emptyItems.classList.add("d-none");

  for (const item of filtered) {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <div class="d-flex align-items-center gap-3">
          <img src="${item.image}" alt="${item.name}" style="width:52px;height:40px;object-fit:cover;border-radius:10px;border:1px solid rgba(255,255,255,0.10);" />
          <div>
            <div class="fw-semibold">${item.name}</div>
            <div class="small text-muted">${item.id}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-soft">${item.category}</span></td>
      <td class="fw-semibold">${money(item.price)}</td>
      <td class="text-end">
        <button class="btn btn-outline-light btn-sm me-2" data-action="edit" data-id="${item.id}">Edit</button>
        <button class="btn btn-danger-soft btn-sm" data-action="delete" data-id="${item.id}">Delete</button>
      </td>
    `;

    itemsTbody.appendChild(tr);
  }
}

// --- Render Orders Table ---
function renderOrdersTable() {
  const orders = getOrders();
  ordersTbody.innerHTML = "";

  if (orders.length === 0) {
    emptyOrders.classList.remove("d-none");
    return;
  }
  emptyOrders.classList.add("d-none");

  for (const o of orders.slice().reverse()) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="fw-semibold">${o.orderId}</td>
      <td>${o.customer?.name || "-"}</td>
      <td class="fw-semibold">${money(o.total)}</td>
      <td class="text-muted small">${new Date(o.createdAt).toLocaleString()}</td>
      <td class="text-end">
        <button class="btn btn-outline-light btn-sm" data-action="viewOrder" data-id="${o.orderId}">
          View
        </button>
      </td>
    `;
    ordersTbody.appendChild(tr);
  }
}

// --- Form Helpers ---
function setFormMode(mode) {
  formModeBadge.textContent = mode;
}

function resetForm() {
  itemIdEl.value = "";
  nameEl.value = "";
  categoryEl.value = "";
  priceEl.value = "";
  imageEl.value = "";
  itemForm.classList.remove("was-validated");
  setFormMode("Add");
}

// --- Handle Form Submit (Add/Edit) ---
itemForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!itemForm.checkValidity()) {
    itemForm.classList.add("was-validated");
    return;
  }

  const items = getMenu();
  const existingId = itemIdEl.value.trim();

  const payload = {
    id: existingId || uid(),
    name: nameEl.value.trim(),
    category: categoryEl.value.trim(),
    price: Number(priceEl.value),
    image: imageEl.value.trim()
  };

  // Edit
  if (existingId) {
    const idx = items.findIndex(x => x.id === existingId);
    if (idx !== -1) items[idx] = payload;
  } else {
    items.push(payload);
  }

  setMenu(items);
  resetForm();
  renderMenuTable();
});

// Reset button
resetBtn?.addEventListener("click", resetForm);

// Search
searchInput?.addEventListener("input", renderMenuTable);

// Actions in Menu table (edit/delete)
itemsTbody?.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  const items = getMenu();

  if (action === "delete") {
    const ok = confirm("Delete this menu item?");
    if (!ok) return;
    const next = items.filter(x => x.id !== id);
    setMenu(next);
    renderMenuTable();
    return;
  }

  if (action === "edit") {
    const item = items.find(x => x.id === id);
    if (!item) return;

    itemIdEl.value = item.id;
    nameEl.value = item.name;
    categoryEl.value = item.category;
    priceEl.value = item.price;
    imageEl.value = item.image;

    setFormMode("Edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// Load starter menu using AJAX fetch()
loadDefaultsBtn?.addEventListener("click", async () => {
  try {
    const res = await fetch("data/menu.json");
    if (!res.ok) throw new Error("Could not load menu.json");
    const data = await res.json();

    // Merge (avoid duplicates by name+category)
    const current = getMenu();
    const merged = [...current];

    for (const item of data) {
      const exists = merged.some(x =>
        x.name.toLowerCase() === item.name.toLowerCase() &&
        x.category.toLowerCase() === item.category.toLowerCase()
      );
      if (!exists) merged.push({ ...item, id: item.id || uid() });
    }

    setMenu(merged);
    renderMenuTable();
    alert("Starter menu loaded!");
  } catch (err) {
    alert("AJAX load failed. If you're opening HTML directly, use VS Code Live Server.");
    console.error(err);
  }
});

// Logout
logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem(LS_ADMIN_KEY);
  window.location.href = "admin-login.html";
});

// Orders actions
ordersTbody?.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === "viewOrder") {
    const orders = getOrders();
    const o = orders.find(x => x.orderId === id);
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

    orderDetails.innerHTML = `
      <div class="mb-3">
        <div class="fw-bold">Order ID: <span class="text-muted">${o.orderId}</span></div>
        <div class="text-muted small">Placed: ${new Date(o.createdAt).toLocaleString()}</div>
      </div>

      <div class="card-glass p-3 mb-3">
        <div class="fw-bold mb-2">Customer</div>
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

    orderModal?.show();
  }
});

// Clear orders
clearOrdersBtn?.addEventListener("click", () => {
  const ok = confirm("Clear ALL orders?");
  if (!ok) return;
  setOrders([]);
  renderOrdersTable();
});

// Initial render
renderMenuTable();
renderOrdersTable();
resetForm();
