// Public web client config for the STAGING Firebase project (grimwild-companion-staging).
// These values are not secrets. Never put the legacy production project's config here.
export const firebaseConfig = {
  apiKey: "AIzaSyCZ60jGq-8PUtAHOl8iAa5iSieRh9Kg1vA",
  authDomain: "grimwild-companion-staging.firebaseapp.com",
  projectId: "grimwild-companion-staging",
  storageBucket: "grimwild-companion-staging.firebasestorage.app",
  messagingSenderId: "514353974630",
  appId: "1:514353974630:web:da8cd1826d315503b48ca7"
};

export function isConfigured(config) {
  return ["apiKey", "authDomain", "projectId", "appId"]
    .every(key => typeof config[key] === "string" && config[key].trim() !== "");
}
