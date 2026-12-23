import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

let app: FirebaseApp | null = null
let auth: Auth | null = null

export const getFirebaseApp = (): FirebaseApp | null => {
  if (!app) {
    if (getApps().length > 0) {
      app = getApps()[0]
    } else if (
      firebaseConfig.apiKey &&
      firebaseConfig.projectId
    ) {
      try {
        app = initializeApp(firebaseConfig)
      } catch {
        // Firebase not configured — auth will be unavailable
      }
    }
  }
  return app
}

export const getFirebaseAuth = (): Auth | null => {
  if (!auth) {
    const firebaseApp = getFirebaseApp()
    if (firebaseApp) {
      auth = getAuth(firebaseApp)
    }
  }
  return auth
}

export const isFirebaseConfigured = (): boolean => {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)
}
