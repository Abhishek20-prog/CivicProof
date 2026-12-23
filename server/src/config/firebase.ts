import admin from 'firebase-admin'
import { env } from './environment'

let initialized = false

export const initializeFirebase = (): admin.app.App => {
  if (initialized && admin.apps.length > 0) {
    return admin.app()
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.firebaseProjectId,
        clientEmail: env.firebaseClientEmail,
        privateKey: env.firebasePrivateKey.replace(/\\n/g, '\n'),
      }),
    })
    initialized = true
    // eslint-disable-next-line no-console
    console.log('Firebase Admin SDK initialized')
    return admin.app()
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Firebase Admin SDK initialization error:', error)
    throw error
  }
}

export { admin }
