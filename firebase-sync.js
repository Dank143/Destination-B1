/* ==========================================================================
   Destination B1 — Firebase Auth (Google) + Real-Time Firestore Sync
   Offline-first: localStorage remains the primary fast store; signing in
   merges local + cloud progress and subscribes via onSnapshot for live
   concurrent sync across phone, tablet, and desktop.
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
  onSnapshot,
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
let unsubSnap = null;
let pushTimer = null;
let isApplyingRemote = false;
let bookId = "b1";
let clientId = Math.random().toString(36).slice(2, 10);
let onStatus = () => {};
let onPull = () => {};
let getLocal = () => ({ exercises: {}, masteredCards: {}, mistakes: {} });

const progressField = () => (bookId === "b1" ? "progress" : `progress_${bookId}`);
const clientField = () => (bookId === "b1" ? "lastClient" : `lastClient_${bookId}`);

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

function stopListener() {
  if (unsubSnap) {
    unsubSnap();
    unsubSnap = null;
  }
}

async function startSyncForUser(user) {
  stopListener();
  onStatus("syncing", user, "Syncing…");
  const ref = doc(db, "users", user.uid);

  // 1. Initial pull + smart merge so local progress is never lost
  const pf = progressField();
  const cf = clientField();
  try {
    const snap = await getDoc(ref);
    const local = getLocal();
    const remote = snap.exists() ? snap.data()[pf] : null;
    const merged = remote ? mergeProgress(local, remote) : local;

    isApplyingRemote = true;
    try { onPull(merged); } finally { isApplyingRemote = false; }

    await setDoc(ref, { [pf]: merged, updatedAt: serverTimestamp(), [cf]: clientId }, { merge: true });
    onStatus("synced", user, "Synced live");
  } catch (err) {
    console.warn("[DB1 Cloud] Initial sync error:", err);
    onStatus("error", user, err && err.code === "permission-denied" ? "Firestore rules blocked access" : "Sync failed — saved locally");
    return;
  }

  // 2. Real-time listener for live concurrent updates from other devices/tabs
  unsubSnap = onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists() || snap.metadata.hasPendingWrites) return;
      const data = snap.data();
      if (!data || !data[pf] || data[cf] === clientId) return;

      isApplyingRemote = true;
      try {
        onPull(data[pf]);
      } finally {
        isApplyingRemote = false;
      }
      onStatus("synced", user, "Synced live");
    },
    (err) => {
      console.warn("[DB1 Cloud] Live listener error:", err);
      onStatus("error", user, "Live sync paused");
    }
  );
}

async function doPush(progress) {
  if (!currentUser || isApplyingRemote) return;
  onStatus("syncing", currentUser, "Saving…");
  try {
    const ref = doc(db, "users", currentUser.uid);
    await setDoc(ref, { [progressField()]: progress, updatedAt: serverTimestamp(), [clientField()]: clientId }, { merge: true });
    onStatus("synced", currentUser, "Synced live");
  } catch (err) {
    console.warn("[DB1 Cloud] Push error:", err);
    onStatus("error", currentUser, "Sync failed — saved locally");
  }
}

const NAME_CACHE_KEY = "destination_user_name_v1";
onAuthStateChanged(auth, (user) => {
  currentUser = user || null;
  try {
    const first = currentUser && (currentUser.displayName || "").trim().split(/\s+/)[0];
    if (first) localStorage.setItem(NAME_CACHE_KEY, first);
    else localStorage.removeItem(NAME_CACHE_KEY);
  } catch {}
  if (currentUser) startSyncForUser(currentUser);
  else {
    stopListener();
    onStatus("signed-out", null, "");
  }
});

window.DB1_CLOUD = {
  ready: true,
  configure(opts) {
    if (opts.bookId) bookId = opts.bookId;
    if (opts.onStatus) onStatus = opts.onStatus;
    if (opts.onPull) onPull = opts.onPull;
    if (opts.getLocal) getLocal = opts.getLocal;
    if (currentUser) onStatus("synced", currentUser, "Synced live");
    else onStatus("signed-out", null, "");
  },
  setBook(nextBookId) {
    if (!nextBookId || nextBookId === bookId) return;
    bookId = nextBookId;
    clearTimeout(pushTimer);
    if (currentUser) startSyncForUser(currentUser);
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
    stopListener();
    await fbSignOut(auth);
  },
  pushProgress(progress) {
    if (!currentUser || isApplyingRemote) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => doPush(progress), 700);
  },
};
window.dispatchEvent(new CustomEvent("db1-cloud-ready"));
