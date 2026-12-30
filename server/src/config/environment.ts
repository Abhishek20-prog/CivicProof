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
  redisUrl: string | null
  apiBaseUrl: string
  jwtSecret: string
  smtpHost: string | null
  smtpPort: string | null
  smtpSecure: string | null
  smtpUser: string | null
  smtpPass: string | null
  smtpFrom: string | null
  twilioAccountSid: string | null
  twilioAuthToken: string | null
  twilioFrom: string | null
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
  redisUrl: process.env.REDIS_URL || null,
  apiBaseUrl: required('API_BASE_URL', process.env.API_BASE_URL),
  jwtSecret: required('JWT_SECRET', process.env.JWT_SECRET),
  smtpHost: process.env.SMTP_HOST || null,
  smtpPort: process.env.SMTP_PORT || null,
  smtpSecure: process.env.SMTP_SECURE || null,
  smtpUser: process.env.SMTP_USER || null,
  smtpPass: process.env.SMTP_PASS || null,
  smtpFrom: process.env.SMTP_FROM || null,
  twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || null,
  twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || null,
  twilioFrom: process.env.TWILIO_FROM || null,
}
