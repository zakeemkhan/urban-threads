// ============================================================
// Login / Sign-up page
//  - Email + password sign up (with display name)
//  - Email + password log in
//  - Google sign-in
//  - Creates/updates the user's document in Firestore: users/{uid}
// ============================================================
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  GoogleAuthProvider, signInWithPopup, updateProfile, onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { initNav } from "./nav.js";

initNav();

// Only redirect to our own pages (prevents "open redirect" abuse of ?redirect=)
const ALLOWED_REDIRECTS = ["index.html", "shop.html", "cart.html", "seed.html"];
const requested = new URLSearchParams(location.search).get("redirect");
const redirectTo = ALLOWED_REDIRECTS.includes(requested) ? requested : "shop.html";

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const googleBtn = document.getElementById("google-btn");
const errorEl = document.getElementById("auth-error");
const tabs = document.querySelectorAll(".auth-tab");

let working = false; // stops the auto-redirect from firing mid sign-up

// Already logged in? Skip this page.
onAuthStateChanged(auth, (user) => {
  if (user && !working) location.replace(redirectTo);
});

// ---- Tabs ----
tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    const showSignup = tab.dataset.tab === "signup";
    tabs.forEach((t) => {
      t.classList.toggle("active", t === tab);
      t.setAttribute("aria-selected", String(t === tab));
    });
    loginForm.hidden = showSignup;
    signupForm.hidden = !showSignup;
    showError("");
  })
);

// ---- Helpers ----
function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = !message;
}

function friendlyError(code) {
  const messages = {
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/operation-not-allowed": "This sign-in method isn't enabled in Firebase yet.",
    "auth/unauthorized-domain": "This domain isn't authorised in Firebase Authentication settings.",
    "auth/network-request-failed": "Network error. Check your connection.",
  };
  return messages[code] || "Something went wrong. Please try again.";
}

async function run(form, action) {
  working = true;
  showError("");
  const btn = form?.querySelector("button[type=submit]");
  if (btn) btn.disabled = true;
  try {
    await action();
    location.replace(redirectTo);
  } catch (err) {
    console.error(err);
    showError(friendlyError(err.code));
    working = false;
    if (btn) btn.disabled = false;
  }
}

// ---- Log in ----
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = loginForm.email.value.trim();
  const password = loginForm.password.value;
  run(loginForm, () => signInWithEmailAndPassword(auth, email, password));
});

// ---- Sign up ----
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = signupForm.name.value.trim();
  const email = signupForm.email.value.trim();
  const password = signupForm.password.value;
  const confirm = signupForm.confirm.value;

  if (password !== confirm) return showError("Passwords do not match.");
  if (password.length < 6) return showError("Password must be at least 6 characters.");

  run(signupForm, async () => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(user, { displayName: name });
    await setDoc(doc(db, "users", user.uid), {
      name,
      email,
      createdAt: serverTimestamp(),
    });
  });
});

// ---- Google ----
googleBtn.addEventListener("click", () =>
  run(null, async () => {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
    await setDoc(
      doc(db, "users", user.uid),
      { name: user.displayName || "", email: user.email, lastLogin: serverTimestamp() },
      { merge: true }
    );
  })
);
