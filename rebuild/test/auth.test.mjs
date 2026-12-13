import test from "node:test";
import assert from "node:assert/strict";
import { createAuthService } from "../src/auth.js";
import { firebaseConfig, isConfigured } from "../src/config.js";
import { startAuthUI } from "../src/ui.js";

test("configuration requires a separate Firebase project's essential settings", () => {
  assert.equal(isConfigured(firebaseConfig), true);
  assert.equal(firebaseConfig.projectId, "grimwild-companion-staging");
  assert.equal(isConfigured({ apiKey: "", authDomain: "", projectId: "", appId: "" }), false);
  assert.equal(isConfigured({ ...firebaseConfig, apiKey: "" }), false);
  const config = { apiKey: "key", authDomain: "test.example", projectId: "test", appId: "app" };
  assert.equal(isConfigured(config), true);
  assert.equal(isConfigured({ ...config, projectId: " " }), false);
});

test("authentication service delegates to Firebase with the correct arguments", async () => {
  const calls = [];
  const auth = {};
  class GoogleAuthProvider {}
  const sdk = { GoogleAuthProvider };
  for (const name of ["onAuthStateChanged", "signInWithPopup", "signInWithEmailAndPassword",
    "createUserWithEmailAndPassword", "sendPasswordResetEmail", "signOut"]) {
    sdk[name] = (...args) => { calls.push([name, ...args]); return name; };
  }
  const service = createAuthService(auth, sdk);
  const next = () => {};
  const error = () => {};
  assert.equal(service.observe(next, error), "onAuthStateChanged");
  await service.signIn("a@example.com", "password");
  await service.register("a@example.com", "password");
  await service.resetPassword("a@example.com");
  await service.signInWithGoogle();
  await service.signOut();
  assert.deepEqual(calls.slice(0, 4), [
    ["onAuthStateChanged", auth, next, error],
    ["signInWithEmailAndPassword", auth, "a@example.com", "password"],
    ["createUserWithEmailAndPassword", auth, "a@example.com", "password"],
    ["sendPasswordResetEmail", auth, "a@example.com"]
  ]);
  assert.equal(calls[4][0], "signInWithPopup");
  assert.equal(calls[4][1], auth);
  assert.ok(calls[4][2] instanceof GoogleAuthProvider);
  assert.deepEqual(calls[5], ["signOut", auth]);
});

function fixture() {
  const elements = {};
  for (const id of ["status", "error", "email-form", "email", "password", "signed-out",
    "signed-in", "identity", "register", "reset", "google", "sign-out"]) {
    elements[id] = {
      hidden: true, value: "", textContent: "", disabled: false,
      listeners: {}, valid: true,
      addEventListener(type, handler) { this.listeners[type] = handler; },
      reportValidity() { return this.valid; },
      fire(type) { this.listeners[type]({ preventDefault() {} }); }
    };
  }
  const buttons = ["register", "reset", "google", "sign-out"].map(id => elements[id]);
  const document = {
    getElementById: id => elements[id],
    querySelectorAll: () => buttons
  };
  return { elements, buttons, document };
}

const settle = () => new Promise(resolve => setImmediate(resolve));

test("authentication UI responds to state and handles sign in, reset, and errors", async () => {
  const { elements: e, document } = fixture();
  let observer;
  let observerError;
  const SIGN_IN_FAILED = "Unable to sign in. Please check your email address and password and try again.";
  let signInError = () => Object.assign(new Error("Firebase: Error (auth/invalid-credential)."), { code: "auth/invalid-credential" });
  const calls = [];
  const auth = {
    observe(next, error) { observer = next; observerError = error; },
    async signIn(...args) { calls.push(["signIn", ...args]); throw signInError(); },
    async register(...args) { calls.push(["register", ...args]); },
    async resetPassword(...args) { calls.push(["reset", ...args]); },
    async signInWithGoogle() { calls.push(["google"]); },
    async signOut() { calls.push(["signOut"]); }
  };
  startAuthUI(document, auth);
  observer(null);
  assert.equal(e["signed-out"].hidden, false);
  assert.equal(e["signed-in"].hidden, true);
  e.email.value = "  a@example.com  ";
  e.password.value = "wrong";
  e["email-form"].fire("submit");
  await settle();
  assert.deepEqual(calls[0], ["signIn", "a@example.com", "wrong"]);
  assert.equal(e.error.textContent, SIGN_IN_FAILED);
  for (const code of ["auth/wrong-password", "auth/user-not-found", "auth/invalid-login-credentials"]) {
    signInError = () => Object.assign(new Error(`Firebase: Error (${code}).`), { code });
    e["email-form"].fire("submit");
    await settle();
    assert.equal(e.error.textContent, SIGN_IN_FAILED);
  }
  signInError = () => Object.assign(new Error("Firebase: Error (auth/too-many-requests)."), { code: "auth/too-many-requests" });
  e["email-form"].fire("submit");
  await settle();
  assert.equal(e.error.textContent, "Authentication failed. Please try again.");
  calls.length = 1;
  e.register.fire("click");
  await settle();
  assert.deepEqual(calls[1], ["register", "a@example.com", "wrong"]);
  assert.equal(e.error.textContent, "");
  e.reset.fire("click");
  await settle();
  assert.deepEqual(calls[2], ["reset", "a@example.com"]);
  assert.match(e.status.textContent, /password reset/);
  e.google.fire("click");
  await settle();
  assert.deepEqual(calls[3], ["google"]);
  observer({ displayName: "<Player>" });
  assert.equal(e.identity.textContent, "<Player>");
  assert.equal(e.password.value, "");
  assert.equal(e["signed-out"].hidden, true);
  assert.equal(e["signed-in"].hidden, false);
  e["sign-out"].fire("click");
  await settle();
  assert.deepEqual(calls[4], ["signOut"]);
  observer(null);
  assert.equal(e.identity.textContent, "");
  observerError(new Error("network"));
  assert.equal(e["signed-out"].hidden, true);
  assert.equal(e["signed-in"].hidden, true);
  assert.match(e.status.textContent, /Could not check/);
});

test("authentication UI blocks duplicate actions and validates registration and reset", async () => {
  const { elements: e, buttons, document } = fixture();
  let finish;
  let calls = 0;
  const auth = {
    observe() {},
    signInWithGoogle() { calls++; return new Promise(resolve => { finish = resolve; }); },
    register() { calls++; },
    resetPassword() { calls++; }
  };
  startAuthUI(document, auth);
  e["email-form"].valid = false;
  e.email.valid = false;
  e.register.fire("click");
  e.reset.fire("click");
  assert.equal(calls, 0);
  e.google.fire("click");
  e.google.fire("click");
  assert.equal(calls, 1);
  assert.ok(buttons.every(button => button.disabled));
  finish();
  await settle();
  assert.ok(buttons.every(button => !button.disabled));
});
