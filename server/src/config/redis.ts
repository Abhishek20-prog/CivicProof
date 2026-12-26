import Redis, { Redis as RedisClient } from 'ioredis'
import { env } from './environment'

let client: RedisClient | null = null

export const connectRedis = async (): Promise<RedisClient | null> => {
  if (client) {
    return client
  }

  if (!env.redisUrl) {
    // eslint-disable-next-line no-console
    console.warn('REDIS_URL not set; running without Redis')
    return null
  }

  try {
    client = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => {
        if (times > 3) return null
        return Math.min(times * 200, 2000)
      },
    })

    client.on('error', (error) => {
      // eslint-disable-next-line no-console
      console.error('Redis connection error:', error?.message || error)
    })

    await client.connect()
    // eslint-disable-next-line no-console
    console.log('Redis connected')
    return client
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Redis unavailable, continuing without it:', error instanceof Error ? error.message : error)
    client?.disconnect()
    client = null
    return null
  }
}

export const disconnectRedis = async (): Promise<void> => {
  if (!client) {
    return
  }
  await client.quit()
  client = null
}

export const getRedis = (): RedisClient => {
  if (!client) {
    throw new Error('Redis client not initialized. Call connectRedis() first.')
  }
  return client
}

export const isRedisConnected = (): boolean => {
  return Boolean(client && client.status === 'ready')
}

export const createBullMQConnection = (): RedisClient | null => {
  if (!env.redisUrl || !isRedisConnected()) {
    return null
  }
  return new Redis(env.redisUrl, {
    maxRetriesPerRequest: null,
  })
}

export { Redis }