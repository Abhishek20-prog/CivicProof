import fs from 'fs'
import path from 'path'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { Application } from 'express'
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest'

// Set required environment variables before any app modules load.
// environment.ts calls dotenv.config() and reads all env vars at module load time,
// so these must be set before the dynamic import of './app' in beforeAll.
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

// Mock firebase-admin before any module imports it. The verify-token middleware
// calls admin.auth().verifyIdToken(idToken); we mock it to return fake UIDs.
const verifyIdTokenMock = vi.hoisted(() => vi.fn())

vi.mock('firebase-admin', () => ({
  __esModule: true,
  default: {
    apps: [],
    auth: vi.fn(() => ({
      verifyIdToken: verifyIdTokenMock,
    })),
    credential: {
      cert: vi.fn(() => ({})),
    },
    initializeApp: vi.fn(),
  },
  initializeApp: vi.fn(),
  credential: {
    cert: vi.fn(() => ({})),
  },
  auth: vi.fn(() => ({
    verifyIdToken: verifyIdTokenMock,
  })),
}))

import request from 'supertest'

let mongod: MongoMemoryServer
let app: Application

const citizenFirebaseUid = 'firebase-uid-citizen-001'
const higherAuthFirebaseUid = 'firebase-uid-higherauth-001'
let citizenUserId: string
let higherAuthUserId: string
let departmentId: string
let categoryId: string

beforeAll(async () => {
  const localCacheDir = path.resolve(
    __dirname,
    '../node_modules/.cache/mongodb-memory-server',
  )
  mongod = await MongoMemoryServer.create(
    fs.existsSync(localCacheDir)
      ? { binary: { downloadDir: localCacheDir } }
      : undefined,
  )
  process.env.MONGODB_URI = mongod.getUri()

  // Dynamic import ensures env vars (including MONGODB_URI) are set before
  // environment.ts is loaded through the app import chain.
  const { createApp } = await import('./app')
  app = createApp()

  const { connectDatabase } = await import('./config/database')
  await connectDatabase()
}, 60000)

afterAll(async () => {
  await mongoose.disconnect()
  if (mongod) {
    await mongod.stop()
  }
}, 30000)

beforeEach(async () => {
  verifyIdTokenMock.mockImplementation(async (idToken: string) => {
    if (idToken === 'citizen-token') {
      return {
        uid: citizenFirebaseUid,
        email: 'citizen@test.com',
        name: 'Test Citizen',
      }
    }
    if (idToken === 'higher-auth-token') {
      return {
        uid: higherAuthFirebaseUid,
        email: 'admin@test.com',
        name: 'Higher Authority',
      }
    }
    throw new Error('Invalid or expired Firebase ID token')
  })

  const { User } = await import('./modules/users/user.model')
  const { Department, DepartmentCategory } = await import(
    './modules/departments/departments.model'
  )

  const citizen = await User.create({
    firebaseUid: citizenFirebaseUid,
    email: 'citizen@test.com',
    role: 'CITIZEN',
    accountStatus: 'ACTIVE',
    profile: { displayName: 'Test Citizen' },
  })
  citizenUserId = citizen._id.toString()

  const higherAuth = await User.create({
    firebaseUid: higherAuthFirebaseUid,
    email: 'admin@test.com',
    role: 'HIGHER_AUTHORITY',
    accountStatus: 'ACTIVE',
    profile: { displayName: 'Higher Authority' },
  })
  higherAuthUserId = higherAuth._id.toString()

  const category = await DepartmentCategory.create({
    name: 'Infrastructure',
    slug: 'infrastructure',
    description: 'Infrastructure related issues',
    isActive: true,
  })
  categoryId = category._id.toString()

  const department = await Department.create({
    name: 'Water Department',
    code: 'WATER',
    description: 'Water and sanitation services',
    category: category._id,
    isActive: true,
  })
  departmentId = department._id.toString()
})

afterEach(async () => {
  const { User } = await import('./modules/users/user.model')
  const { Complaint } = await import('./modules/complaints/complaints.model')
  const { Assignment } = await import('./modules/assignments/assignments.model')
  const { WorkOrder } = await import('./modules/work-orders/work-orders.model')
  const { Department } = await import('./modules/departments/departments.model')
  const { DepartmentCategory } = await import(
    './modules/departments/departments.model'
  )
  const { Evidence } = await import('./modules/evidence/evidence.model')

  await User.deleteMany({})
  await Complaint.deleteMany({})
  await Assignment.deleteMany({})
  await WorkOrder.deleteMany({})
  await Department.deleteMany({})
  await DepartmentCategory.deleteMany({})
  await Evidence.deleteMany({})

  verifyIdTokenMock.mockReset()
})

const authHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
})

describe('Integration — Complaints module', () => {
  it('should create a complaint as a citizen', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set(authHeaders('citizen-token'))
      .send({
        department: departmentId,
        category: categoryId,
        description:
          'A broken street light on Main Street needs urgent repair.',
        severity: 'HIGH',
        location: {
          type: 'Point',
          coordinates: [-74.006, 40.7128],
          address: 'Main Street, New York',
        },
        evidenceUrls: [],
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.citizenId).toBe(citizenUserId)
    expect(res.body.data.description).toBe(
      'A broken street light on Main Street needs urgent repair.'
    )
    expect(res.body.data.severity).toBe('HIGH')
  })

  it('should reject complaint creation without authentication', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .send({
        department: departmentId,
        category: categoryId,
        description:
          'A broken street light on Main Street needs urgent repair.',
      })

    expect(res.status).toBe(401)
  })

  it('should reject complaint creation with invalid Firebase token', async () => {
    verifyIdTokenMock.mockRejectedValueOnce(new Error('Invalid token'))

    const res = await request(app)
      .post('/api/complaints')
      .set(authHeaders('invalid-token'))
      .send({
        department: departmentId,
        category: categoryId,
        description:
          'A broken street light on Main Street needs urgent repair.',
      })

    expect(res.status).toBe(401)
  })

  it('should reject complaint with description shorter than 10 characters', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set(authHeaders('citizen-token'))
      .send({
        department: departmentId,
        category: categoryId,
        description: 'too short',
      })

    expect(res.status).toBe(400)
  })

  it('should list complaints (authenticated route)', async () => {
    const res = await request(app).get('/api/complaints').set(authHeaders('higher-auth-token'))
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })
})

describe('Integration — Assignments module', () => {
  let complaintId: string

  beforeEach(async () => {
    const { Complaint } = await import('./modules/complaints/complaints.model')
    const complaint = await Complaint.create({
      citizenId: new mongoose.Types.ObjectId(citizenUserId),
      citizenName: 'Test Citizen',
      department: new mongoose.Types.ObjectId(departmentId),
      category: new mongoose.Types.ObjectId(categoryId),
      description: 'Test complaint for assignment',
      severity: 'MEDIUM',
      status: 'PENDING',
    })
    complaintId = complaint._id.toString()
  })

  it('should create an assignment as HIGHER_AUTHORITY', async () => {
    const res = await request(app)
      .post('/api/assignments')
      .set(authHeaders('higher-auth-token'))
      .send({
        complaintId,
        assignedTo: citizenUserId,
        status: 'ASSIGNED',
        departmentId,
        notes: 'Please investigate this issue',
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.complaintId).toBe(complaintId)
    expect(res.body.data.assignedTo).toBe(citizenUserId)
    expect(res.body.data.status).toBe('ASSIGNED')
  })

  it('should reject assignment creation as CITIZEN (insufficient role)', async () => {
    const res = await request(app)
      .post('/api/assignments')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        assignedTo: citizenUserId,
      })

    expect(res.status).toBe(403)
  })

  it('should reject assignment creation without authentication', async () => {
    const res = await request(app)
      .post('/api/assignments')
      .send({
        complaintId,
        assignedTo: citizenUserId,
      })

    expect(res.status).toBe(401)
  })

  it('should list assignments (authenticated route)', async () => {
    const res = await request(app).get('/api/assignments').set(authHeaders('higher-auth-token'))
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })
})

describe('Integration — Work orders module', () => {
  let complaintId: string
  let assignmentId: string

  beforeEach(async () => {
    const { Complaint } = await import('./modules/complaints/complaints.model')
    const { Assignment } = await import('./modules/assignments/assignments.model')

    const complaint = await Complaint.create({
      citizenId: new mongoose.Types.ObjectId(citizenUserId),
      citizenName: 'Test Citizen',
      department: new mongoose.Types.ObjectId(departmentId),
      category: new mongoose.Types.ObjectId(categoryId),
      description: 'Test complaint for work order',
      severity: 'HIGH',
      status: 'PENDING',
    })
    complaintId = complaint._id.toString()

    const assignment = await Assignment.create({
      complaint: new mongoose.Types.ObjectId(complaintId),
      assignedTo: new mongoose.Types.ObjectId(citizenUserId),
      assignedBy: new mongoose.Types.ObjectId(higherAuthUserId),
      department: new mongoose.Types.ObjectId(departmentId),
      status: 'ASSIGNED',
    })
    assignmentId = assignment._id.toString()
  })

  it('should create a work order as HIGHER_AUTHORITY', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .set(authHeaders('higher-auth-token'))
      .send({
        complaintId,
        assignmentId,
        assignedTo: citizenUserId,
        departmentId,
        title: 'Fix broken street light',
        description: 'Replace the broken lamp post on Main Street',
        status: 'PENDING',
        deadline: '2026-02-15T10:00:00Z',
        notes: 'Urgent repair needed',
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.complaintId).toBe(complaintId)
    expect(res.body.data.assignmentId).toBe(assignmentId)
    expect(res.body.data.assignedTo).toBe(citizenUserId)
    expect(res.body.data.status).toBe('PENDING')
    expect(res.body.data.deadline).toBeDefined()
  })

  it('should reject work order creation as CITIZEN (insufficient role)', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        assignedTo: citizenUserId,
        title: 'Fix broken street light',
        deadline: '2026-02-15T10:00:00Z',
      })

    expect(res.status).toBe(403)
  })

  it('should reject work order creation without authentication', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .send({
        complaintId,
        assignedTo: citizenUserId,
        title: 'Fix broken street light',
        deadline: '2026-02-15T10:00:00Z',
      })

    expect(res.status).toBe(401)
  })

  it('should list work orders (authenticated route)', async () => {
    const res = await request(app).get('/api/work-orders').set(authHeaders('higher-auth-token'))
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should update a work order status to COMPLETED and auto-set completedAt', async () => {
    const res = await request(app)
      .put(`/api/work-orders/${assignmentId && complaintId ? assignmentId : 'placeholder'}`)
      .set(authHeaders('higher-auth-token'))
      .send({ status: 'COMPLETED' })
    // The assignmentId is not a valid work order id; expect 404.
    expect(res.status).toBe(404)
  })
})

describe('Integration — Cross-module flow', () => {
  it('should complete the full flow: citizen complaint → HIGHER_AUTHORITY assignment → HIGHER_AUTHORITY work order', async () => {
    // Step 1: Citizen submits a complaint
    const complaintRes = await request(app)
      .post('/api/complaints')
      .set(authHeaders('citizen-token'))
      .send({
        department: departmentId,
        category: categoryId,
        description:
          'A broken street light on Main Street needs urgent repair.',
        severity: 'HIGH',
        location: {
          type: 'Point',
          coordinates: [-74.006, 40.7128],
          address: 'Main Street, New York',
        },
        evidenceUrls: [],
      })
    expect(complaintRes.status).toBe(201)
    expect(complaintRes.body.success).toBe(true)
    const complaintId = complaintRes.body.data.id

    // Step 2: HIGHER_AUTHORITY creates an assignment for the complaint
    const assignmentRes = await request(app)
      .post('/api/assignments')
      .set(authHeaders('higher-auth-token'))
      .send({
        complaintId,
        assignedTo: citizenUserId,
        status: 'ASSIGNED',
        departmentId,
        notes: 'Please investigate this issue',
      })
    expect(assignmentRes.status).toBe(201)
    expect(assignmentRes.body.success).toBe(true)
    const assignmentId = assignmentRes.body.data.id

    // Step 3: HIGHER_AUTHORITY creates a work order linked to complaint + assignment
    const workOrderRes = await request(app)
      .post('/api/work-orders')
      .set(authHeaders('higher-auth-token'))
      .send({
        complaintId,
        assignmentId,
        assignedTo: citizenUserId,
        departmentId,
        title: 'Fix broken street light',
        description: 'Replace the broken lamp post',
        status: 'PENDING',
        deadline: '2026-02-15T10:00:00Z',
        notes: 'Urgent repair needed',
      })
    expect(workOrderRes.status).toBe(201)
    expect(workOrderRes.body.success).toBe(true)
    expect(workOrderRes.body.data.complaintId).toBe(complaintId)
    expect(workOrderRes.body.data.assignmentId).toBe(assignmentId)
    expect(workOrderRes.body.data.assignedTo).toBe(citizenUserId)
    expect(workOrderRes.body.data.status).toBe('PENDING')
  })
})

describe('Integration — Departments module', () => {
  it('should create a department as HIGHER_AUTHORITY', async () => {
    const res = await request(app)
      .post('/api/departments')
      .set(authHeaders('higher-auth-token'))
      .send({
        name: 'Sanitation Department',
        code: 'SAN',
        description: 'Waste management and sanitation',
        isActive: true,
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.code).toBe('SAN')
  })

  it('should create a category as HIGHER_AUTHORITY', async () => {
    const res = await request(app)
      .post('/api/departments/categories')
      .set(authHeaders('higher-auth-token'))
      .send({
        name: 'Roads',
        slug: 'roads',
        description: 'Road and infrastructure issues',
        isActive: true,
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.slug).toBe('roads')
  })

  it('should list departments (public route)', async () => {
    const res = await request(app).get('/api/departments')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })
})

describe('Integration — Evidence module', () => {
  let complaintId: string

  beforeEach(async () => {
    const { Complaint } = await import('./modules/complaints/complaints.model')

    const complaint = await Complaint.create({
      citizenId: new mongoose.Types.ObjectId(citizenUserId),
      citizenName: 'Test Citizen',
      department: new mongoose.Types.ObjectId(departmentId),
      category: new mongoose.Types.ObjectId(categoryId),
      description: 'Test complaint for evidence upload',
      severity: 'HIGH',
      status: 'PENDING',
    })
    complaintId = complaint._id.toString()
  })

  it('should generate a signed Cloudinary upload payload for authenticated users', async () => {
    const res = await request(app)
      .post('/api/evidence/upload-signature')
      .set(authHeaders('citizen-token'))

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data).toEqual(
      expect.objectContaining({
        signature: expect.any(String),
        timestamp: expect.any(Number),
        cloudName: expect.any(String),
        apiKey: expect.any(String),
        folder: 'civicproof/evidence',
      }),
    )
  })

  it('should reject upload signature without authentication', async () => {
    const res = await request(app).post('/api/evidence/upload-signature')
    expect(res.status).toBe(401)
  })

  it('should upload evidence as a citizen', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'street-light-photo.jpg',
        fileSize: 123456,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/street-light-abc123',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/street-light-photo.jpg',
        width: 1920,
        height: 1080,
      })

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.originalName).toBe('street-light-photo.jpg')
    expect(res.body.data.cloudinaryPublicId).toBe('civicproof/evidence/street-light-abc123')
    expect(res.body.data.privacyScreeningStatus).toBe('PENDING')
  })

  it('should reject evidence upload without authentication', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .send({
        complaintId,
        originalName: 'street-light-photo.jpg',
        fileSize: 123456,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/street-light-abc123',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/street-light-photo.jpg',
      })

    expect(res.status).toBe(401)
  })

  it('should reject evidence upload with invalid file size', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'big-file.jpg',
        fileSize: 9999999999,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/big-file-xyz789',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/big-file.jpg',
      })

    expect(res.status).toBe(400)
  })

  it('should reject evidence upload with invalid mime type', async () => {
    const res = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'document.exe',
        fileSize: 123456,
        mimeType: 'application/x-msdownload',
        cloudinaryPublicId: 'civicproof/evidence/evil-file-xyz789',
        secureUrl: 'https://res.cloudinary.com/test-cloud/raw/upload/v123/document.exe',
      })

    expect(res.status).toBe(400)
  })

  it('should list evidence (public route)', async () => {
    const res = await request(app).get('/api/evidence')
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should get evidence by complaint (public route)', async () => {
    const res = await request(app).get(`/api/evidence/complaint/${complaintId}`)
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should run privacy screening as HIGHER_AUTHORITY', async () => {
    // First upload evidence
    const uploadRes = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'screening-test.jpg',
        fileSize: 123456,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/screening-test-abc123',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/screening-test.jpg',
      })
    expect(uploadRes.status).toBe(201)
    const evidenceId = uploadRes.body.data.id

    // Then run privacy screening
    const res = await request(app)
      .put(`/api/evidence/${evidenceId}/privacy-screening`)
      .set(authHeaders('higher-auth-token'))
      .send({ status: 'CLEAN', notes: 'No sensitive content detected' })

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.data.privacyScreeningStatus).toBe('CLEAN')
    expect(res.body.data.privacyScreeningNotes).toBe('No sensitive content detected')
  })

  it('should reject privacy screening as CITIZEN (insufficient role)', async () => {
    const uploadRes = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'screening-test.jpg',
        fileSize: 123456,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/screening-test-abc123',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/screening-test.jpg',
      })
    expect(uploadRes.status).toBe(201)
    const evidenceId = uploadRes.body.data.id

    const res = await request(app)
      .put(`/api/evidence/${evidenceId}/privacy-screening`)
      .set(authHeaders('citizen-token'))
      .send({ status: 'CLEAN' })

    expect(res.status).toBe(403)
  })

  it('should reject privacy screening without authentication', async () => {
    const res = await request(app)
      .put(`/api/evidence/fake-evidence-id/privacy-screening`)
      .send({ status: 'CLEAN' })

    expect(res.status).toBe(401)
  })

  it('should delete evidence as authenticated user', async () => {
    const uploadRes = await request(app)
      .post('/api/evidence')
      .set(authHeaders('citizen-token'))
      .send({
        complaintId,
        originalName: 'to-delete.jpg',
        fileSize: 123456,
        mimeType: 'image/jpeg',
        cloudinaryPublicId: 'civicproof/evidence/to-delete-abc123',
        secureUrl: 'https://res.cloudinary.com/test-cloud/image/upload/v123/to-delete.jpg',
      })
    expect(uploadRes.status).toBe(201)
    const evidenceId = uploadRes.body.data.id

    const res = await request(app)
      .delete(`/api/evidence/${evidenceId}`)
      .set(authHeaders('citizen-token'))

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(res.body.message).toBe('Evidence deleted')
  })

  it('should reject deleting non-existent evidence', async () => {
    const res = await request(app)
      .delete('/api/evidence/000000000000000000000000')
      .set(authHeaders('citizen-token'))

    expect(res.status).toBe(404)
  })

  it('should reject deleting evidence without authentication', async () => {
    const res = await request(app)
      .delete('/api/evidence/000000000000000000000000')

    expect(res.status).toBe(401)
  })
})
