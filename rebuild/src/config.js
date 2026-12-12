// Use a separate Firebase test project; do not use the legacy production project.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};

export function isConfigured(config) {
  return ["apiKey", "authDomain", "projectId", "appId"]
    .every(key => typeof config[key] === "string" && config[key].trim() !== "");
}
