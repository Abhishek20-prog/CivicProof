import cors from 'cors'
import express, { Application } from 'express'
import helmet from 'helmet'

import { errorMiddleware } from './middleware/error.middleware'
import { notFoundMiddleware } from './middleware/not-found.middleware'
import { moduleRouters } from './modules'

const allowedOrigins = [
  'https://civic-proof-pi.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
]

export const createApp = (): Application => {
  const app = express()

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, server-to-server)
        if (!origin) {
          callback(null, true)
          return
        }
        if (allowedOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(new Error(`CORS: origin ${origin} not allowed`))
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
      optionsSuccessStatus: 204,
    }),
  )

  // Ensure OPTIONS preflight requests are handled before JSON parsing/routes.
  app.options('*', cors())

  app.use(express.json())

  // Feature routes mounted here by stage
  moduleRouters.forEach(({ path, router }) => {
    app.use(`/api${path}`, router)
  })

  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}