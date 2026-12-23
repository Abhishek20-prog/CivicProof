import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  createCategorySchema,
  updateCategorySchema,
  departmentIdParamSchema,
  categoryIdParamSchema,
} from './departments.validation'

describe('Department validation schemas', () => {
  describe('createDepartmentSchema', () => {
    it('accepts a valid department payload', () => {
      const result = createDepartmentSchema.safeParse({
        name: 'Public Works',
        code: 'PW01',
        description: 'Handles roads and sanitation',
        isActive: true,
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.code).toBe('PW01')
        expect(result.data.isActive).toBe(true)
      }
    })

    it('rejects lowercase department code', () => {
      const result = createDepartmentSchema.safeParse({
        name: 'Public Works',
        code: 'pw01',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toContain(
          'Department code must be uppercase alphanumeric',
        )
      }
    })

    it('rejects department code longer than 10 chars', () => {
      const result = createDepartmentSchema.safeParse({
        name: 'Public Works',
        code: 'PW0123456789',
      })
      expect(result.success).toBe(false)
    })

    it('rejects missing name', () => {
      const result = createDepartmentSchema.safeParse({ code: 'PW01' })
      expect(result.success).toBe(false)
    })
  })

  describe('updateDepartmentSchema', () => {
    it('accepts partial updates', () => {
      const result = updateDepartmentSchema.safeParse({ isActive: false })
      expect(result.success).toBe(true)
    })

    it('rejects lowercase code on update', () => {
      const result = updateDepartmentSchema.safeParse({ code: 'pw01' })
      expect(result.success).toBe(false)
    })
  })

  describe('createCategorySchema', () => {
    it('accepts a valid category payload', () => {
      const result = createCategorySchema.safeParse({
        name: 'Infrastructure',
        slug: 'infrastructure',
        description: 'Roads, bridges, and public works',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.slug).toBe('infrastructure')
      }
    })

    it('rejects slug with uppercase letters', () => {
      const result = createCategorySchema.safeParse({
        name: 'Infrastructure',
        slug: 'InfraStructure',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.errors[0].message).toContain(
          'Category slug must be lowercase alphanumeric with hyphens',
        )
      }
    })
  })

  describe('departmentIdParamSchema', () => {
    it('accepts a valid id', () => {
      const result = departmentIdParamSchema.safeParse({
        id: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty id', () => {
      const result = departmentIdParamSchema.safeParse({ id: '' })
      expect(result.success).toBe(false)
    })
  })

  describe('categoryIdParamSchema', () => {
    it('accepts a valid id', () => {
      const result = categoryIdParamSchema.safeParse({
        id: '64f1a2b3c4d5e6f7a8b9c0d1',
      })
      expect(result.success).toBe(true)
    })

    it('rejects empty id', () => {
      const result = categoryIdParamSchema.safeParse({ id: '' })
      expect(result.success).toBe(false)
    })
  })
})

// --- Mocked service tests ---

const findOneMock = vi.hoisted(() => vi.fn())
const createMock = vi.hoisted(() => vi.fn())
const findMock = vi.hoisted(() => vi.fn())
const countDocumentsMock = vi.hoisted(() => vi.fn())
const findByIdMock = vi.hoisted(() => vi.fn())
const findByIdAndUpdateMock = vi.hoisted(() => vi.fn())
const findByIdAndDeleteMock = vi.hoisted(() => vi.fn())

vi.mock('./departments.model', () => ({
  Department: {
    findOne: findOneMock,
    create: createMock,
    find: findMock,
    countDocuments: countDocumentsMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
    findByIdAndDelete: findByIdAndDeleteMock,
  },
  DepartmentCategory: {
    findOne: findOneMock,
    create: createMock,
    find: findMock,
    findById: findByIdMock,
    findByIdAndUpdate: findByIdAndUpdateMock,
    findByIdAndDelete: findByIdAndDeleteMock,
  },
}))

describe('Department service (mocked)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('createDepartment rejects duplicate code', async () => {
    findOneMock.mockResolvedValue({ _id: 'existing', code: 'PW01' })

    const { departmentService } = await import('./departments.service')
    await expect(
      departmentService.createDepartment({
        name: 'Public Works',
        code: 'PW01',
      }),
    ).rejects.toThrow('Department with this code already exists')
  })

  it('createDepartment succeeds with new code', async () => {
    findOneMock.mockResolvedValue(null)
    createMock.mockResolvedValue({
      _id: 'new-id',
      name: 'Public Works',
      code: 'PW01',
      description: null,
      isActive: true,
    })

    const { departmentService } = await import('./departments.service')
    const result = await departmentService.createDepartment({
      name: 'Public Works',
      code: 'PW01',
    })

    expect(result.code).toBe('PW01')
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'PW01' }),
    )
  })
})
