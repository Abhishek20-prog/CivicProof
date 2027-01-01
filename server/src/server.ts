import { createApp } from './app'
import { connectDatabase, disconnectDatabase } from './config/database'
import { env } from './config/environment'
import { initializeFirebase } from './config/firebase'
import { connectRedis, disconnectRedis } from './config/redis'
import { closeQueues, initQueues } from './jobs/queues'
import { startWorkers, stopWorkers } from './jobs/workers'
import { seedDepartments } from './seeds/departments.seed'

const app = createApp()

let server: ReturnType<typeof app.listen> | null = null

const startServer = async (): Promise<void> => {
  try {
    initializeFirebase()
    await connectDatabase()
    await seedDepartments()
    await connectRedis()
    await initQueues()
    await startWorkers()
    server = app.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on port ${env.port} in ${env.nodeEnv} mode`)
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

const gracefulShutdown = async (signal: string): Promise<void> => {
  // eslint-disable-next-line no-console
  console.log(`${signal} received, shutting down gracefully`)

  if (server) {
    server.close(() => {
      // eslint-disable-next-line no-console
      console.log('HTTP server closed')
    })
  }

  await stopWorkers()
  await closeQueues()
  await disconnectDatabase()
  await disconnectRedis()
  process.exit(0)
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))

startServer()
