// ============================================================
// Cart service — all Firestore reads/writes for the cart.
// Data structure:
//   users/{uid}                  → { name, email, createdAt }
//   users/{uid}/cart/{productId} → { name, price, imageURL, category, quantity, addedAt }
//   users/{uid}/orders/{orderId} → { items[], total, itemCount, status, createdAt }
// Using the product's ID as the cart document ID means one product = one cart row,
// so adding the same item twice just bumps its quantity.
// ============================================================
import { db } from "./firebase-config.js";
import {
  collection, doc, getDoc, setDoc, updateDoc, deleteDoc,
  onSnapshot, increment, serverTimestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const MAX_QTY = 99;

const cartItemRef = (uid, productId) => doc(db, "users", uid, "cart", productId);

/** Add one unit of a product to the user's cart. */
export async function addToCart(uid, product) {
  const ref = cartItemRef(uid, product.id);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    if (snap.data().quantity >= MAX_QTY) return;
    await updateDoc(ref, { quantity: increment(1) });
  } else {
    await setDoc(ref, {
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      imageURL: product.imageURL || "",
      category: product.category || "",
      quantity: 1,
      addedAt: serverTimestamp(),
    });
  }
}

/** Increase (+1) or decrease (-1) quantity. Dropping to 0 removes the item. */
export async function changeQuantity(uid, item, delta) {
  const newQty = item.quantity + delta;
  if (newQty <= 0) return removeFromCart(uid, item.id);
  if (newQty > MAX_QTY) return;
  await updateDoc(cartItemRef(uid, item.id), { quantity: newQty });
}

/** Remove an item from the cart completely. */
export async function removeFromCart(uid, productId) {
  await deleteDoc(cartItemRef(uid, productId));
}

/**
 * Listen to the cart in real time. Calls `callback(items)` whenever it changes.
 * Returns an unsubscribe function.
 */
export function watchCart(uid, callback, onError) {
  return onSnapshot(
    collection(db, "users", uid, "cart"),
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        // Sort oldest first; brand-new items (timestamp still pending) go last
        .sort((a, b) => (a.addedAt?.toMillis?.() ?? Infinity) - (b.addedAt?.toMillis?.() ?? Infinity));
      callback(items);
    },
    (err) => {
      console.error("Cart listener error:", err);
      if (onError) onError(err);
    }
  );
}

/** Totals helper used by the cart page and checkout. */
export function calcTotals(items) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { itemCount, subtotal: Math.round(subtotal * 100) / 100 };
}

/**
 * Checkout: save an order and empty the cart in ONE atomic batch
 * (either both happen or neither does).
 */
export async function placeOrder(uid, items) {
  const { itemCount, subtotal } = calcTotals(items);
  const orderRef = doc(collection(db, "users", uid, "orders"));
  const batch = writeBatch(db);

  batch.set(orderRef, {
    items: items.map(({ id, name, price, quantity }) => ({ productId: id, name, price, quantity })),
    itemCount,
    total: subtotal,
    status: "placed",
    createdAt: serverTimestamp(),
  });
  items.forEach((item) => batch.delete(cartItemRef(uid, item.id)));

  await batch.commit();
  return orderRef.id;
}
