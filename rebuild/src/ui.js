export function startAuthUI(document, auth) {
  const get = id => document.getElementById(id);
  const status = get("status");
  const error = get("error");
  const form = get("email-form");
  const email = get("email");
  const password = get("password");
  const buttons = document.querySelectorAll("button");
  let busy = false;

  function showUser(user) {
    get("signed-out").hidden = !!user;
    get("signed-in").hidden = !user;
    get("identity").textContent = user ? (user.displayName || user.email || "your account") : "";
    password.value = "";
    status.textContent = user ? "Signed in." : "Not signed in.";
  }

  async function perform(action, success) {
    if (busy) return;
    busy = true;
    buttons.forEach(button => { button.disabled = true; });
    error.textContent = "";
    try {
      await action();
      if (success) status.textContent = success;
    } catch (failure) {
      error.textContent = failure.message || "Authentication failed. Please try again.";
    } finally {
      busy = false;
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  auth.observe(showUser, () => {
    status.textContent = "Could not check authentication state. Reload to try again.";
    get("signed-out").hidden = true;
    get("signed-in").hidden = true;
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    perform(() => auth.signIn(email.value.trim(), password.value));
  });
  get("register").addEventListener("click", () => {
    if (form.reportValidity()) perform(() => auth.register(email.value.trim(), password.value));
  });
  get("reset").addEventListener("click", () => {
    if (email.reportValidity()) {
      perform(() => auth.resetPassword(email.value.trim()), "If the account exists, a password reset email has been sent.");
    }
  });
  get("google").addEventListener("click", () => perform(() => auth.signInWithGoogle()));
  get("sign-out").addEventListener("click", () => perform(() => auth.signOut()));
}
