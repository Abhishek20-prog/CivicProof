import cors from 'cors'
import express, { Application } from 'express'
import helmet from 'helmet'

import { errorMiddleware } from './middleware/error.middleware'
import { notFoundMiddleware } from './middleware/not-found.middleware'
import { moduleRouters } from './modules'

export const createApp = (): Application => {
  const app = express()

  app.use(helmet())
  app.use(cors())
  app.use(express.json())

  // Feature routes mounted here by stage
  moduleRouters.forEach(({ path, router }) => {
    app.use(`/api${path}`, router)
  })

  app.use(notFoundMiddleware)
  app.use(errorMiddleware)

  return app
}
