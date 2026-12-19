// ============================================================
// Cart / Checkout page (protected — logged-in users only)
// Listens to users/{uid}/cart in real time and re-renders on change.
// ============================================================
import { initNav, requireAuth } from "./nav.js";
import { watchCart, changeQuantity, removeFromCart, calcTotals, placeOrder } from "./cart-service.js";
import { formatPrice, showToast, el, placeholderImage } from "./ui.js";

initNav();

const user = await requireAuth(); // redirects to login if not signed in

const app = document.getElementById("cart-app");
const itemsEl = document.getElementById("cart-items");
const emptyEl = document.getElementById("cart-empty");
const summaryEl = document.getElementById("cart-summary");
const successEl = document.getElementById("order-success");
const countEl = document.getElementById("summary-count");
const subtotalEl = document.getElementById("summary-subtotal");
const totalEl = document.getElementById("summary-total");
const checkoutBtn = document.getElementById("checkout-btn");

let currentItems = [];
app.hidden = false;
document.getElementById("cart-loading").hidden = true;

watchCart(
  user.uid,
  (items) => {
    currentItems = items;
    render(items);
  },
  () => showToast("Couldn't load your cart.", "error")
);

function render(items) {
  const hasItems = items.length > 0;
  emptyEl.hidden = hasItems || !successEl.hidden;
  summaryEl.hidden = !hasItems;
  itemsEl.hidden = !hasItems;
  if (hasItems) successEl.hidden = true;

  itemsEl.replaceChildren(...items.map(createRow));

  const { itemCount, subtotal } = calcTotals(items);
  countEl.textContent = itemCount;
  subtotalEl.textContent = formatPrice(subtotal);
  totalEl.textContent = formatPrice(subtotal);
}

function createRow(item) {
  const row = el("li", "cart-row");

  const img = document.createElement("img");
  img.src = item.imageURL || placeholderImage(item.name);
  img.alt = item.name;
  img.onerror = () => {
    img.onerror = null;
    img.src = placeholderImage(item.name);
  };

  const info = el("div", "cart-info");
  info.appendChild(el("h3", "", item.name));
  info.appendChild(el("p", "muted", `${formatPrice(item.price)} each`));

  const qty = el("div", "qty-control");
  const minus = el("button", "qty-btn", "−");
  const plus = el("button", "qty-btn", "+");
  minus.setAttribute("aria-label", `Decrease quantity of ${item.name}`);
  plus.setAttribute("aria-label", `Increase quantity of ${item.name}`);
  const value = el("span", "qty-value", String(item.quantity));
  qty.append(minus, value, plus);

  const lineTotal = el("span", "line-total", formatPrice(item.price * item.quantity));

  const remove = el("button", "remove-btn", "Remove");
  remove.setAttribute("aria-label", `Remove ${item.name} from cart`);

  minus.addEventListener("click", () => safely(() => changeQuantity(user.uid, item, -1)));
  plus.addEventListener("click", () => safely(() => changeQuantity(user.uid, item, +1)));
  remove.addEventListener("click", () =>
    safely(async () => {
      await removeFromCart(user.uid, item.id);
      showToast(`${item.name} removed`, "info");
    })
  );

  row.append(img, info, qty, lineTotal, remove);
  return row;
}

async function safely(action) {
  try {
    await action();
  } catch (err) {
    console.error(err);
    showToast("Something went wrong. Try again.", "error");
  }
}

checkoutBtn.addEventListener("click", async () => {
  if (!currentItems.length) return;
  checkoutBtn.disabled = true;
  checkoutBtn.textContent = "Placing order…";
  try {
    const { subtotal } = calcTotals(currentItems);
    const orderId = await placeOrder(user.uid, currentItems);
    document.getElementById("order-id").textContent = orderId.slice(0, 8).toUpperCase();
    document.getElementById("order-total").textContent = formatPrice(subtotal);
    successEl.hidden = false;
    emptyEl.hidden = true;
  } catch (err) {
    console.error(err);
    showToast("Checkout failed. Please try again.", "error");
  } finally {
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = "Checkout";
  }
});
