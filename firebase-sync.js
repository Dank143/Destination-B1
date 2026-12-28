/* ==========================================================================
   Destination B1 — Firebase Auth (Google) + Cloud Firestore Progress Sync
   Offline-first: localStorage remains the primary fast store; signing in
   merges local + cloud progress and auto-syncs changes to /users/{uid}.
   ========================================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAOsddU8m-xsBFcF4qWuvUgTHNONYvngOU",
  authDomain: "destination-5f524.firebaseapp.com",
  projectId: "destination-5f524",
  storageBucket: "destination-5f524.firebasestorage.app",
  messagingSenderId: "768519499732",
  appId: "1:768519499732:web:b64125dec6d4587e3bf041",
  measurementId: "G-MRNMSL6BE5",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

let currentUser = null;
let pushTimer = null;
let onStatus = () => {};
let onPull = () => {};
let getLocal = () => ({ exercises: {}, masteredCards: {}, mistakes: {} });

function mergeProgress(local, remote) {
  const L = local && typeof local === "object" ? local : {};
  const R = remote && typeof remote === "object" ? remote : {};

  // Exercises: keep the richer / checked entry, preferring higher score on ties
  const exercises = { ...(R.exercises || {}) };
  Object.entries(L.exercises || {}).forEach(([k, lv]) => {
    const rv = exercises[k];
    if (!rv) {
      exercises[k] = lv;
      return;
    }
    const lDone = Boolean(lv && lv.checked);
    const rDone = Boolean(rv && rv.checked);
    if (lDone && !rDone) exercises[k] = lv;
    else if (lDone && rDone && (lv.score || 0) >= (rv.score || 0)) exercises[k] = lv;
    else if (!lDone && !rDone && Object.keys((lv && lv.values) || {}).length >= Object.keys((rv && rv.values) || {}).length) {
      exercises[k] = lv;
    }
  });

  // Mastered flashcards: union
  const masteredCards = { ...(R.masteredCards || {}), ...(L.masteredCards || {}) };

  // Mistakes: keep newest updatedAt per item
  const mistakes = { ...(R.mistakes || {}) };
  Object.entries(L.mistakes || {}).forEach(([k, lm]) => {
    const rm = mistakes[k];
    if (!rm || (lm.updatedAt || 0) >= (rm.updatedAt || 0)) mistakes[k] = lm;
  });

  return { exercises, masteredCards, mistakes };
}

async function syncOnSignIn(user) {
  onStatus("syncing", user, "Syncing…");
  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    const local = getLocal();
    const remote = snap.exists() ? snap.data().progress : null;
    const merged = remote ? mergeProgress(local, remote) : local;

    onPull(merged);
    await setDoc(ref, { progress: merged, updatedAt: serverTimestamp() }, { merge: true });
    onStatus("synced", user, "Synced to cloud");
  } catch (err) {
    console.warn("[DB1 Cloud] Sync error:", err);
    onStatus("error", user, err && err.code === "permission-denied" ? "Firestore rules blocked access" : "Sync failed — saved locally");
  }
}

async function doPush(progress) {
  if (!currentUser) return;
  onStatus("syncing", currentUser, "Saving…");
  try {
    const ref = doc(db, "users", currentUser.uid);
    await setDoc(ref, { progress, updatedAt: serverTimestamp() }, { merge: true });
    onStatus("synced", currentUser, "Synced to cloud");
  } catch (err) {
    console.warn("[DB1 Cloud] Push error:", err);
    onStatus("error", currentUser, "Sync failed — saved locally");
  }
}

onAuthStateChanged(auth, (user) => {
  currentUser = user || null;
  if (currentUser) syncOnSignIn(currentUser);
  else onStatus("signed-out", null, "");
});

window.DB1_CLOUD = {
  ready: true,
  configure(opts) {
    if (opts.onStatus) onStatus = opts.onStatus;
    if (opts.onPull) onPull = opts.onPull;
    if (opts.getLocal) getLocal = opts.getLocal;
    if (currentUser) onStatus("synced", currentUser, "Synced to cloud");
    else onStatus("signed-out", null, "");
  },
  getUser: () => currentUser,
  async signIn() {
    onStatus("signing-in", null, "Signing in…");
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) {
        await signInWithRedirect(auth, provider);
      } else if (err && err.code !== "auth/popup-closed-by-user") {
        console.warn("[DB1 Cloud] Sign-in error:", err);
        onStatus("error", null, err.message || "Sign-in failed");
      } else {
        onStatus("signed-out", null, "");
      }
    }
  },
  async signOut() {
    clearTimeout(pushTimer);
    await fbSignOut(auth);
  },
  pushProgress(progress) {
    if (!currentUser) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => doPush(progress), 900);
  },
};
window.dispatchEvent(new CustomEvent("db1-cloud-ready"));

