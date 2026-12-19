// ============================================================
// Shop page: loads ALL products from Firestore once, then
// filters / searches / sorts them in the browser.
// ============================================================
import { db } from "./firebase-config.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { initNav } from "./nav.js";
import { createProductCard, el } from "./ui.js";

initNav();

const grid = document.getElementById("product-grid");
const status = document.getElementById("shop-status");
const chipsEl = document.getElementById("category-chips");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const countEl = document.getElementById("result-count");

let products = [];
// Allow links like shop.html?category=Hoodies from the landing page
let activeCategory = new URLSearchParams(location.search).get("category") || "All";

async function loadProducts() {
  try {
    const snap = await getDocs(collection(db, "products"));
    products = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (!products.length) {
      status.textContent = "No products found. Open seed.html to add the sample catalogue.";
      return;
    }
    status.hidden = true;
    buildCategoryChips();
    render();
  } catch (err) {
    console.error(err);
    status.textContent = "Couldn't load products. Check your Firebase config and Firestore rules.";
  }
}

function buildCategoryChips() {
  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) activeCategory = "All";

  chipsEl.replaceChildren(
    ...categories.map((cat) => {
      const chip = el("button", "chip", cat);
      chip.type = "button";
      chip.classList.toggle("active", cat === activeCategory);
      chip.addEventListener("click", () => {
        activeCategory = cat;
        chipsEl.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
        render();
      });
      return chip;
    })
  );
}

function render() {
  const term = searchEl.value.trim().toLowerCase();

  let list = products.filter((p) => {
    const inCategory = activeCategory === "All" || p.category === activeCategory;
    const text = `${p.name} ${p.description} ${p.category}`.toLowerCase();
    return inCategory && text.includes(term);
  });

  const sorters = {
    "name-asc": (a, b) => a.name.localeCompare(b.name),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  };
  list.sort(sorters[sortEl.value]);

  countEl.textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;

  if (!list.length) {
    grid.replaceChildren(el("p", "empty-note", "No products match your search."));
    return;
  }
  grid.replaceChildren(...list.map(createProductCard));
}

searchEl.addEventListener("input", render);
sortEl.addEventListener("change", render);

loadProducts();
