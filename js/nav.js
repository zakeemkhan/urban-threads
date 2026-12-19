// ============================================================
// Navbar + auth state (loaded on every page).
//  - Shows the logged-in user's name/email
//  - Toggles Log in / Log out buttons
//  - Live cart-count badge
//  - Mobile menu toggle
//  - requireAuth(): guard for protected pages (cart)
// ============================================================
import { auth } from "./firebase-config.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { watchCart } from "./cart-service.js";

let stopCartListener = null;

export function initNav() {
  // Highlight the current page link
  const page = document.body.dataset.page;
  document.querySelectorAll(`.nav-links a[data-page="${page}"]`).forEach((a) => a.classList.add("active"));

  // Mobile hamburger menu
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  toggle?.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  const userEl = document.getElementById("nav-user");
  const loginBtn = document.getElementById("nav-login");
  const logoutBtn = document.getElementById("nav-logout");
  const countEl = document.getElementById("cart-count");

  // Runs on page load AND every time the user logs in or out
  onAuthStateChanged(auth, (user) => {
    if (stopCartListener) {
      stopCartListener();
      stopCartListener = null;
    }

    if (user) {
      userEl.textContent = `Hi, ${user.displayName || user.email}`;
      userEl.hidden = false;
      loginBtn.hidden = true;
      logoutBtn.hidden = false;

      stopCartListener = watchCart(user.uid, (items) => {
        const count = items.reduce((sum, i) => sum + i.quantity, 0);
        countEl.textContent = count;
        countEl.hidden = count === 0;
      });
    } else {
      userEl.hidden = true;
      loginBtn.hidden = false;
      logoutBtn.hidden = true;
      countEl.hidden = true;
    }
  });

  logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    location.assign("index.html");
  });
}

/**
 * Page guard. Resolves with the user if logged in,
 * otherwise redirects to login (and back here afterwards).
 */
export function requireAuth() {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      if (user) {
        resolve(user);
      } else {
        const here = location.pathname.split("/").pop() || "index.html";
        location.replace(`login.html?redirect=${encodeURIComponent(here)}`);
      }
    });
  });
}
