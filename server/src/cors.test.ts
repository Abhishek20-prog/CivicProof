import request from 'supertest'
import { describe, it, expect, beforeAll } from 'vitest'
import { Application } from 'express'

let app: Application

beforeAll(async () => {
  process.env.PORT = '4000'
  process.env.NODE_ENV = 'test'
  process.env.MONGODB_URI = 'mongodb://localhost:27017/civicproof-test'
  process.env.FIREBASE_PROJECT_ID = 'test-project'
  process.env.FIREBASE_CLIENT_EMAIL = 'test@test-project.iam.gserviceaccount.com'
  process.env.FIREBASE_PRIVATE_KEY =
    '-----BEGIN PRIVATE KEY-----\ntest-private-key-placeholder-not-a-real-key\n-----END PRIVATE KEY-----\n'
  process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud'
  process.env.CLOUDINARY_API_KEY = 'test-api-key'
  process.env.CLOUDINARY_API_SECRET = 'test-api-secret'
  process.env.REDIS_URL = 'redis://localhost:6379'
  process.env.API_BASE_URL = 'http://localhost:4000/api'
  process.env.JWT_SECRET = 'test-jwt-secret'

  const { createApp } = await import('./app')
  app = createApp()
})

describe('CORS', () => {
  const prodOrigin = 'https://civic-proof-pi.vercel.app'

  it('allows OPTIONS preflight from production origin', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', prodOrigin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, Authorization')

    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-origin']).toBe(prodOrigin)
    expect(res.headers['access-control-allow-methods']).toMatch(/POST/i)
    expect(res.headers['access-control-allow-headers']).toMatch(/content-type/i)
  })

  it('allows localhost origins', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
  })

  it('does not allow unknown origins', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'https://evil.example.com')
      .set('Access-Control-Request-Method', 'POST')

    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('handles POST preflight and keeps credentials false', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', prodOrigin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type')

    expect(res.status).toBe(204)
    expect(res.headers['access-control-allow-credentials']).toBeUndefined()
  })
})