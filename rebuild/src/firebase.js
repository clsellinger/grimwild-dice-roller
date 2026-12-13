import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore, doc, collection, collectionGroup, query, where, getDoc, getDocs,
  setDoc, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { createAuthService } from "./auth.js";
import { createCampaignService } from "./campaigns.js";

export function initializeFirebase(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  return {
    campaigns: createCampaignService(db, {
      doc, collection, collectionGroup, query, where, getDoc, getDocs,
      setDoc, runTransaction, serverTimestamp
    }),
    auth: createAuthService(auth, {
      GoogleAuthProvider, onAuthStateChanged, signInWithPopup,
      signInWithEmailAndPassword, createUserWithEmailAndPassword,
      sendPasswordResetEmail, signOut
    })
  };
}
