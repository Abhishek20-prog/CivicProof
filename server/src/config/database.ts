import mongoose from 'mongoose'
import { env } from './environment'

let isConnected = false

export const connectDatabase = async (): Promise<void> => {
  if (isConnected) {
    return
  }

  try {
    await mongoose.connect(env.mongodbUri)
    isConnected = true
    // eslint-disable-next-line no-console
    console.log('MongoDB connected')
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', error)
    process.exit(1)
  }
}

export const disconnectDatabase = async (): Promise<void> => {
  if (!isConnected) {
    return
  }
  await mongoose.disconnect()
  isConnected = false
}

export { mongoose }
