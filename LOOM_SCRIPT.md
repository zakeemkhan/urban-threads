# Loom walkthrough — talking points (≈6–8 min)

*(Keep this file out of the repo if you prefer — it's for you.)*

## 1. Intro (30s)
- "This is Urban Threads, an online store built with HTML, CSS, JavaScript, Firebase Auth and Firestore. It's deployed on Netlify."
- Show the live site quickly: landing → shop → login → cart.

## 2. Demo as a user (1.5 min)
- On the shop page: filter by category, search, sort by price.
- Click **Add to cart** while logged out → redirected to login.
- Sign up with a name → returned to the shop; point out the name in the navbar.
- Add a few items → cart badge updates live.
- Cart page: increase/decrease quantity, remove an item, total updates. Click **Checkout** → order confirmation.
- Log out → try opening `cart.html` → redirected to login (protected page).

## 3. Firebase Console (1 min)
- Authentication → Users: show the new user.
- Firestore: `products` collection with name, price, category, description, imageURL.
- `users/{uid}` → `cart` subcollection and `orders` subcollection.
- Rules: products are public to read; users can only access their own documents.

## 4. Code walkthrough (3–4 min)
- **`firebase-config.js`** — initialise the app once; export `auth` and `db` so every page shares them.
- **`nav.js`** — `onAuthStateChanged` runs on every page load and on login/logout; it swaps the Log in/Log out buttons, shows the name, and starts a live cart listener for the badge. `requireAuth()` is the guard used by the cart page.
- **`shop.js`** — `getDocs(collection(db, "products"))` loads products once; filtering/search/sort happen in the browser; cards built with `createProductCard`.
- **`ui.js`** — mention cards use `textContent`, not `innerHTML`, so database text can't inject HTML.
- **`cart-service.js`** — the cart doc ID is the product ID, so adding twice just increments quantity. `watchCart` uses `onSnapshot` for real-time updates. `placeOrder` uses a `writeBatch` so saving the order and clearing the cart happen together.
- **`login.js`** — `createUserWithEmailAndPassword` + `updateProfile` for the name, then a `users/{uid}` doc; `signInWithPopup` for Google; friendly error messages; redirect back to where the user came from (only to our own pages).
- **`styles.css`** — CSS Grid for product grid and cart layout, Flexbox for nav/toolbars, media queries for the mobile menu and stacked cart rows.

## 5. Wrap-up (20s)
- Recap requirements met; mention possible next steps (product detail page, admin panel, real payments with Stripe).
