# Rebuild foundation

This separate static application is a starting point, not a replacement for the
working v0.12 application. It contains Firebase initialization and Google and
email/password authentication only. Campaigns, profiles, characters, gameplay,
Firestore security rules and migration are not implemented.

## Status

`src/config.js` is configured for the **staging** Firebase project
(`grimwild-companion-staging`), with Google and Email/Password providers
enabled. Firestore exists with deny-all rules and is not used.

- Verified: unit tests pass; the pinned Firebase 13.4.0 CDN modules
  (`firebase-app`, `firebase-auth`, `firebase-firestore`) resolve; the page
  loads in headless Chrome, initialises Firebase and shows "Not signed in."
  with no console errors.
- Manual interactive testing by the user passed: registration, sign-in/out,
  session persistence, password reset email, Google sign-in and cancelled
  popup retry. Wrong-password/unknown-email sign-in shows one generic message
  (covered by unit tests; re-check manually after this change).

## Local setup

1. Staging is already configured. To use another project, create a separate
   Firebase **test** project and register a web app. Never use the production
   project or weaken its security rules.
2. If changing projects, copy the web app's Firebase configuration values into `src/config.js`.
   Firebase web configuration is public client configuration, not an
   authorization mechanism; never put service-account keys or other secrets
   there.
3. Enable Google and Email/Password providers in Firebase Authentication and
   add your local hostname to its authorized domains. Set up a Firestore
   database in the test project if needed; this foundation performs no reads or
   writes.
4. From this directory, run `python3 -m http.server 8000` and open
   `http://localhost:8000/`. Use a separate origin from the legacy app:
   its existing service worker controls same-origin paths and may serve or
   cache the wrong page. Firebase modules load from Google's CDN, so an
   internet connection is required.

For manual integration verification, create an email/password account, sign
out and back in, request a password reset, and test Google sign-in using the
test project. Reload to check session persistence and sign out. Also check
failed credentials and a cancelled Google popup. These actions use real test
accounts and may send email.

Do not deploy this partial rebuild over the existing application. Before any
future Firestore feature is deployed, implement and emulator-test rules for
the data model's authorization requirements.

## Automated tests

With Node.js 22.7 or later, from this directory run:

```
node --test test/*.test.mjs
```

The tests exercise the authentication adapter and UI with fakes; they do not
verify Firebase configuration, provider setup, real network behavior or
Firestore security rules.
