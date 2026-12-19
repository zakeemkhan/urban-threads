// Landing page: navbar + 4 featured products from Firestore
import { db } from "./firebase-config.js";
import { collection, getDocs, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { initNav } from "./nav.js";
import { createProductCard } from "./ui.js";

initNav();

const grid = document.getElementById("featured-grid");
const status = document.getElementById("featured-status");

async function loadFeatured() {
  try {
    const q = query(collection(db, "products"), orderBy("price", "desc"), limit(4));
    const snap = await getDocs(q);

    if (snap.empty) {
      status.textContent = "No products yet — run the seed page to add some.";
      return;
    }
    status.hidden = true;
    grid.replaceChildren(...snap.docs.map((d) => createProductCard({ id: d.id, ...d.data() })));
  } catch (err) {
    console.error(err);
    status.textContent = "Couldn't load products. Check your Firebase config.";
  }
}

loadFeatured();
