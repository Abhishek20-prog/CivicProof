import dotenv from 'dotenv'

dotenv.config()

interface EnvironmentConfig {
  port: number
  nodeEnv: string
  mongodbUri: string
  firebaseProjectId: string
  firebaseClientEmail: string
  firebasePrivateKey: string
  cloudinaryCloudName: string
  cloudinaryApiKey: string
  cloudinaryApiSecret: string
  redisUrl: string
  apiBaseUrl: string
  jwtSecret: string
}

const required = (key: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const env: EnvironmentConfig = {
  port: parseInt(required('PORT', process.env.PORT), 10) || 4000,
  nodeEnv: required('NODE_ENV', process.env.NODE_ENV),
  mongodbUri: required('MONGODB_URI', process.env.MONGODB_URI),
  firebaseProjectId: required('FIREBASE_PROJECT_ID', process.env.FIREBASE_PROJECT_ID),
  firebaseClientEmail: required('FIREBASE_CLIENT_EMAIL', process.env.FIREBASE_CLIENT_EMAIL),
  firebasePrivateKey: required('FIREBASE_PRIVATE_KEY', process.env.FIREBASE_PRIVATE_KEY),
  cloudinaryCloudName: required('CLOUDINARY_CLOUD_NAME', process.env.CLOUDINARY_CLOUD_NAME),
  cloudinaryApiKey: required('CLOUDINARY_API_KEY', process.env.CLOUDINARY_API_KEY),
  cloudinaryApiSecret: required('CLOUDINARY_API_SECRET', process.env.CLOUDINARY_API_SECRET),
  redisUrl: required('REDIS_URL', process.env.REDIS_URL),
  apiBaseUrl: required('API_BASE_URL', process.env.API_BASE_URL),
  jwtSecret: required('JWT_SECRET', process.env.JWT_SECRET),
}
