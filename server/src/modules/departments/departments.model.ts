import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IDepartmentCategory extends Document {
  name: string
  slug: string
  description?: string | null
  isActive: boolean
}

export interface IDepartment extends Document {
  name: string
  code: string
  description?: string | null
  category?: mongoose.Types.ObjectId | string
  isActive: boolean
}

const categorySchema = new Schema<IDepartmentCategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

categorySchema.index({ slug: 1 }, { unique: true })
categorySchema.index({ isActive: 1 })

const departmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    description: { type: String, trim: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'DepartmentCategory',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

departmentSchema.index({ code: 1 }, { unique: true })
departmentSchema.index({ isActive: 1 })
departmentSchema.index({ category: 1 })

export const DepartmentCategory: Model<IDepartmentCategory> =
  mongoose.models.DepartmentCategory ||
  mongoose.model<IDepartmentCategory>('DepartmentCategory', categorySchema)

export const Department: Model<IDepartment> =
  mongoose.models.Department || mongoose.model<IDepartment>('Department', departmentSchema)
