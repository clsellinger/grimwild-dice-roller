# Rebuild foundation

This separate static application is a starting point, not a replacement for the
working v0.12 application. It contains Firebase initialization and Google and
email/password authentication plus campaign creation and membership (join codes,
requests, GM approval, My Campaigns). Characters, gameplay, and migration are not
implemented.

## Status

`src/config.js` is configured for the **staging** Firebase project
(`grimwild-companion-staging`), with Google and Email/Password providers
enabled. Firestore rules and indexes for this milestone are in `firestore.rules` and
`firestore.indexes.json`; **they have not been deployed** (see below).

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

## Firestore rules and indexes (not yet deployed)

`firebase.json` has no default project and there is no `.firebaserc`, so every
deploy must name its target explicitly. Deploy to staging only, after review:

```
firebase deploy --only firestore:rules,firestore:indexes --project grimwild-companion-staging
```

The two collection-group field overrides in `firestore.indexes.json` (`members.uid`
and `joinRequests.uid`) power My Campaigns; without them that screen fails.
Index builds can take a few minutes. Never deploy these to production from this branch.

## Automated tests

With Node.js 22.7 or later, from this directory run unit tests (fakes, no install):

```
node --test test/*.test.mjs
```

Rules tests run the real rules and campaign service against the Firestore emulator
(`demo-` project; touches no real Firebase project). They need Java 21+ and dev tooling:

```
npm install
npm run test:rules
```

The tests do not verify Firebase configuration, provider setup, or real network
behavior; the deployed staging rules still need a manual end-to-end check with
two accounts.