import { firebaseConfig, isConfigured } from "./config.js";
import { startAuthUI } from "./ui.js";

const status = document.getElementById("status");

if (!isConfigured(firebaseConfig)) {
  status.textContent = "Configure a separate Firebase test project in rebuild/src/config.js before signing in.";
} else {
  try {
    const { initializeFirebase } = await import("./firebase.js");
    const { auth } = initializeFirebase(firebaseConfig);
    startAuthUI(document, auth);
  } catch {
    status.textContent = "Could not initialize Firebase. Check your configuration and connection.";
  }
}
