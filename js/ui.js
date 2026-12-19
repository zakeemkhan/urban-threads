// ============================================================
// Shared UI helpers: price formatting, toasts, product cards.
// Product data is inserted with textContent (never innerHTML)
// so text from the database can't inject HTML/scripts.
// ============================================================
import { auth } from "./firebase-config.js";
import { addToCart } from "./cart-service.js";

export const CURRENCY = "USD"; // change to "ZAR" with locale "en-ZA" for Rands
const priceFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY });

export const formatPrice = (n) => priceFormatter.format(Number(n) || 0);

export function placeholderImage(text = "Urban Threads") {
  return `https://placehold.co/600x750/1c1c1c/f4f1ea/png?text=${encodeURIComponent(text)}`;
}

/** Small pop-up message in the corner of the screen. */
export function showToast(message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add("hide"), 2600);
  setTimeout(() => toast.remove(), 3000);
}

/** Helper to create an element with a class and optional text. */
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Add-to-cart button handler shared by the landing page and shop page.
 * Guests are sent to login and brought back afterwards.
 */
export async function handleAddToCart(product, button) {
  const user = auth.currentUser;
  if (!user) {
    const here = location.pathname.split("/").pop() || "index.html";
    showToast("Please log in to add items to your cart", "info");
    setTimeout(() => location.assign(`login.html?redirect=${encodeURIComponent(here)}`), 800);
    return;
  }

  const original = button.textContent;
  button.disabled = true;
  button.textContent = "Adding…";
  try {
    await addToCart(user.uid, product);
    button.textContent = "Added ✓";
    showToast(`${product.name} added to cart`);
  } catch (err) {
    console.error(err);
    button.textContent = original;
    showToast("Could not add to cart. Try again.", "error");
  } finally {
    setTimeout(() => {
      button.disabled = false;
      button.textContent = original;
    }, 1200);
  }
}

/** Build one product card element. */
export function createProductCard(product) {
  const card = el("article", "product-card");

  const media = el("div", "product-media");
  const img = document.createElement("img");
  img.src = product.imageURL || placeholderImage(product.name);
  img.alt = product.name;
  img.loading = "lazy";
  img.onerror = () => {
    img.onerror = null;
    img.src = placeholderImage(product.name);
  };
  media.appendChild(img);
  if (product.category) media.appendChild(el("span", "product-tag", product.category));

  const body = el("div", "product-body");
  body.appendChild(el("h3", "product-name", product.name));
  body.appendChild(el("p", "product-desc", product.description || ""));

  const footer = el("div", "product-footer");
  footer.appendChild(el("span", "product-price", formatPrice(product.price)));
  const btn = el("button", "btn btn-small", "Add to cart");
  btn.type = "button";
  btn.addEventListener("click", () => handleAddToCart(product, btn));
  footer.appendChild(btn);

  body.appendChild(footer);
  card.append(media, body);
  return card;
}
