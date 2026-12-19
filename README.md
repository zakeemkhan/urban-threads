# Urban Threads 🧵

A responsive streetwear online store built with **HTML, CSS and vanilla JavaScript**, using **Firebase Authentication** for accounts and **Cloud Firestore** for products, users and carts.

**Live site:** https://urban-threads-zak.netlify.app
**Video walkthrough:** (https://www.loom.com/share/0d9f15a1bd9448a9bd7595d08731c2fe)

## Features

- Products loaded dynamically from Firestore (`products` collection)
- Category filter, search and price sort on the shop page
- Sign up (with name), log in, log out — email/password **and** Google sign-in
- Logged-in user's name/email shown in the navbar, with a live cart-count badge
- Cart saved per user in Firestore (`users/{uid}/cart`), so it syncs across devices
- Add, increase/decrease, and remove items; cart summary with quantities and total
- Cart page protected — guests are redirected to login and brought back afterwards
- Checkout saves an order (`users/{uid}/orders`) and empties the cart in one atomic batch
- Responsive layout with CSS Grid and Flexbox, mobile hamburger menu

## Pages

| File | Purpose |
|---|---|
| `index.html` | Landing page: hero, categories, featured products |
| `shop.html` | Full product listing with filter/search/sort |
| `login.html` | Log in / Sign up tabs + Google sign-in |
| `cart.html` | Cart and checkout (logged-in users only) |
| `seed.html` | Developer helper that adds the sample products |

## Project structure

```
urban-threads/
├── index.html  shop.html  login.html  cart.html  seed.html
├── css/styles.css
├── js/
│   ├── firebase-config.js   # Firebase init — exports auth & db
│   ├── nav.js               # Navbar auth state, cart badge, requireAuth() guard
│   ├── cart-service.js      # All cart/order Firestore operations
│   ├── ui.js                # Price formatting, toasts, product card builder
│   ├── index.js  shop.js  login.js  cart.js  seed.js   # one script per page
└── firestore.rules
```

## Firestore data model

```
products/{productId}
  name, price, category, description, imageURL

users/{uid}
  name, email, createdAt
  cart/{productId}   name, price, imageURL, category, quantity, addedAt
  orders/{orderId}   items[], itemCount, total, status, createdAt
```

## Setup

### 1. Create the Firebase project
1. Go to <https://console.firebase.google.com> → **Add project** → name it **UrbanThreadsStore**.
2. **Build → Authentication → Get started → Sign-in method**: enable **Email/Password** and **Google**.
3. **Build → Firestore Database → Create database** (pick a nearby region, start in production mode).
4. **Firestore → Rules**: paste the contents of `firestore.rules` and **Publish**.

### 2. Connect the app
1. **Project settings (⚙️) → General → Your apps → Web (`</>`)** → register an app.
2. Copy the `firebaseConfig` object into `js/firebase-config.js`.

### 3. Run locally
ES modules need a web server (opening the file directly won't work):
- VS Code **Live Server** extension → right-click `index.html` → *Open with Live Server*, or
- `npx serve .`

### 4. Add products
1. Sign up on `login.html`.
2. Open `seed.html` → **Add sample products**.
3. (Recommended) In the rules, change products `allow write` to `if false;` and publish.

Products can also be added by hand in **Firestore → products → Add document** using the fields above.
To use real photos, replace each product's `imageURL` with an image link.

## Deploy to Netlify
1. Push the project to GitHub.
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Build command: _leave empty_ · Publish directory: `.` → **Deploy**.
4. **Important:** Firebase Console → Authentication → **Settings → Authorized domains** → add your `*.netlify.app` domain, or log in/Google sign-in will fail on the live site.

## Tech
HTML5 · CSS3 (Grid, Flexbox, custom properties) · JavaScript ES modules · Firebase v10 modular SDK (Auth, Firestore) · Netlify
