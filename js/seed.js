// ============================================================
// One-time helper: writes the sample catalogue to Firestore.
// Uses fixed document IDs, so running it twice updates products
// instead of creating duplicates.
// (You can also add products by hand in the Firebase Console.)
// ============================================================
import { db } from "./firebase-config.js";
import { doc, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { initNav, requireAuth } from "./nav.js";

initNav();
await requireAuth();

const img = (text) =>
  `https://placehold.co/600x750/1c1c1c/f4f1ea/png?text=${encodeURIComponent(text)}`;

const PRODUCTS = [
  { id: "oversized-hoodie", name: "Oversized Hoodie", price: 49.99, category: "Hoodies", description: "Soft cotton hoodie in oversized fit." },
  { id: "zip-fleece-hoodie", name: "Zip-Up Fleece Hoodie", price: 54.99, category: "Hoodies", description: "Brushed fleece lining with a full-length zip." },
  { id: "essential-boxy-tee", name: "Essential Boxy Tee", price: 24.99, category: "T-Shirts", description: "Heavyweight 240gsm cotton with a boxy cut." },
  { id: "graphic-print-tee", name: "Graphic Print Tee", price: 29.99, category: "T-Shirts", description: "Screen-printed back graphic on washed black." },
  { id: "cargo-utility-pants", name: "Cargo Utility Pants", price: 59.99, category: "Pants", description: "Relaxed cargos with six pockets and drawcord hem." },
  { id: "relaxed-joggers", name: "Relaxed Fit Joggers", price: 44.99, category: "Pants", description: "French terry joggers with tapered ankle." },
  { id: "denim-trucker-jacket", name: "Denim Trucker Jacket", price: 79.99, category: "Jackets", description: "Rigid denim jacket with a slightly cropped fit." },
  { id: "nylon-windbreaker", name: "Nylon Windbreaker", price: 64.99, category: "Jackets", description: "Lightweight, water-resistant shell with hood." },
  { id: "ribbed-knit-beanie", name: "Ribbed Knit Beanie", price: 14.99, category: "Accessories", description: "Chunky rib knit with fold-over cuff." },
  { id: "canvas-tote-bag", name: "Canvas Tote Bag", price: 19.99, category: "Accessories", description: "Heavy canvas tote with inner zip pocket." },
];

const btn = document.getElementById("seed-btn");
const log = document.getElementById("seed-log");

btn.addEventListener("click", async () => {
  btn.disabled = true;
  log.textContent = "Seeding…";
  try {
    const batch = writeBatch(db);
    PRODUCTS.forEach(({ id, ...data }) => {
      batch.set(doc(db, "products", id), { ...data, imageURL: img(data.name) });
    });
    await batch.commit();
    log.textContent = `✅ Added ${PRODUCTS.length} products. Go to the Shop page to see them.`;
  } catch (err) {
    console.error(err);
    log.textContent = `❌ ${err.message} — check your Firestore rules allow writes to /products.`;
    btn.disabled = false;
  }
});
