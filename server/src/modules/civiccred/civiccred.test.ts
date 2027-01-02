import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import { civicCredService } from './civiccred.service'
import { User } from '../users/user.model'

describe('CivicCred Service & Ledger', () => {
  let mongoServer: MongoMemoryServer
  let testUserId: mongoose.Types.ObjectId
  let adminUserId: mongoose.Types.ObjectId

  beforeEach(async () => {
    mongoServer = await MongoMemoryServer.create()
    const uri = mongoServer.getUri()
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect()
    }
    await mongoose.connect(uri)

    testUserId = new mongoose.Types.ObjectId()
    adminUserId = new mongoose.Types.ObjectId()

    await User.create({
      _id: testUserId,
      firebaseUid: 'test-firebase-uid',
      email: 'citizen@civicproof.org',
      role: 'CITIZEN',
      profile: { displayName: 'Test Citizen' },
    })

    await User.create({
      _id: adminUserId,
      firebaseUid: 'admin-firebase-uid',
      email: 'authority@civicproof.org',
      role: 'AUTHORITY',
      profile: { displayName: 'Test Authority' },
    })
  })

  afterEach(async () => {
    await mongoose.disconnect()
    await mongoServer.stop()
  })

  it('should initialize summary and award points idempotently', async () => {
    // Ensure a summary exists first
    await civicCredService.ensureSummary(testUserId.toString())

    const summaryBefore = await civicCredService.getSummary(testUserId.toString())
    expect(summaryBefore.totalPoints).toBe(0)
    expect(summaryBefore.levelId).toBe('civic-newcomer')

    // Award points for filing a complaint (+8)
    const res1 = await civicCredService.awardPoints({
      userId: testUserId.toString(),
      activityType: 'COMPLAINT_FILED',
      activityKey: 'COMPLAINT:123',
    })

    expect(res1.created).toBe(true)
    expect(res1.points).toBe(8)
    expect(res1.summary.totalPoints).toBe(8)

    // Replay same activityKey -> should be idempotent (created: false, points: 0)
    const res2 = await civicCredService.awardPoints({
      userId: testUserId.toString(),
      activityType: 'COMPLAINT_FILED',
      activityKey: 'COMPLAINT:123',
    })

    expect(res2.created).toBe(false)
    expect(res2.points).toBe(0)
    expect(res2.summary.totalPoints).toBe(8)
  })

  it('should calculate levels and unlock badges correctly', async () => {
    // Ensure summary exists
    await civicCredService.ensureSummary(testUserId.toString())

    // Award 25 evidence submissions (+4 each = 100 pts)
    for (let i = 0; i < 25; i++) {
      await civicCredService.awardPoints({
        userId: testUserId.toString(),
        activityType: 'EVIDENCE_SUBMITTED',
        activityKey: `EVIDENCE:${i}`,
      })
    }

    const summary = await civicCredService.getSummary(testUserId.toString())
    expect(summary.totalPoints).toBe(100)
    expect(summary.levelId).toBe('civic-contributor')
    expect(summary.stats.evidenceSubmissions).toBe(25)
  })

  it('should reverse activity and update points', async () => {
    await civicCredService.ensureSummary(testUserId.toString())

    const res = await civicCredService.awardPoints({
      userId: testUserId.toString(),
      activityType: 'FOLLOW_UP',
      activityKey: 'FOLLOWUP:999',
    })
    expect(res.summary.totalPoints).toBe(3)

    // Find the created transaction and reverse it
    const txn = await mongoose.model('CivicCredTransaction').findOne({ activityKey: 'FOLLOWUP:999' })
    expect(txn).not.toBeNull()

    const rev = await civicCredService.reverseActivity({
      userId: testUserId.toString(),
      activityId: txn!._id.toString(),
      reason: 'Test reversal for invalid follow up',
      actorId: adminUserId.toString(),
    })

    expect(rev.pointsReversed).toBe(-3)
    expect(rev.summary.totalPoints).toBe(0)
  })

  it('should support leaderboards', async () => {
    await civicCredService.ensureSummary(testUserId.toString())

    await civicCredService.awardPoints({
      userId: testUserId.toString(),
      activityType: 'RECURRING_ISSUE',
      activityKey: 'RECURRING:1',
    })

    const leaderboard = await civicCredService.getLeaderboard({ scope: 'lifetime', limit: 10 })
    expect(leaderboard.entries.length).toBe(1)
    expect(leaderboard.entries[0].userId).toBe(testUserId.toString())
    expect(leaderboard.entries[0].totalPoints).toBe(6)
  })
})
