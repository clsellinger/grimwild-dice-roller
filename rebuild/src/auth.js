export function createAuthService(auth, sdk) {
  return {
    observe: (next, error) => sdk.onAuthStateChanged(auth, next, error),
    signIn: (email, password) => sdk.signInWithEmailAndPassword(auth, email, password),
    register: (email, password) => sdk.createUserWithEmailAndPassword(auth, email, password),
    resetPassword: email => sdk.sendPasswordResetEmail(auth, email),
    signInWithGoogle: () => sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider()),
    signOut: () => sdk.signOut(auth)
  };
}
