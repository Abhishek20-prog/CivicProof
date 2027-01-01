import { Department, DepartmentCategory } from '../modules/departments/departments.model'

const CATEGORIES = [
  { name: 'Infrastructure', slug: 'infrastructure', description: 'Roads, bridges, and public works' },
  { name: 'Water & Sanitation', slug: 'water-sanitation', description: 'Water supply and sanitation services' },
  { name: 'Electricity', slug: 'electricity', description: 'Power supply and electrical infrastructure' },
  { name: 'Environment', slug: 'environment', description: 'Parks, waste, and environmental services' },
  { name: 'Public Safety', slug: 'public-safety', description: 'Safety and emergency services' },
  { name: 'Other', slug: 'other', description: 'Miscellaneous / uncategorized civic issues' },
]

const DEPARTMENTS = [
  { name: 'Roads & Public Works', code: 'ROADS', category: 'infrastructure', description: 'Road maintenance and public works' },
  { name: 'Water Supply Department', code: 'WATER', category: 'water-sanitation', description: 'Water supply and distribution' },
  { name: 'Sanitation Department', code: 'SAN', category: 'water-sanitation', description: 'Waste management and sanitation' },
  { name: 'Electricity Department', code: 'ELEC', category: 'electricity', description: 'Power supply and street lighting' },
  { name: 'Parks & Environment', code: 'PARKS', category: 'environment', description: 'Parks and environmental services' },
  { name: 'Drainage Department', code: 'DRAIN', category: 'infrastructure', description: 'Drainage and sewerage' },
  { name: 'Public Health Department', code: 'HEALTH', category: 'public-safety', description: 'Public health and hygiene' },
  { name: 'Transport Department', code: 'TRANSPORT', category: 'infrastructure', description: 'Public transport infrastructure' },
  { name: 'Building & Planning', code: 'BUILD', category: 'infrastructure', description: 'Building permits and planning' },
  { name: 'Other Department', code: 'OTHER', category: 'other', description: 'Other / uncategorized civic issues' },
]

export async function seedDepartments(): Promise<void> {
  const existingCount = await Department.countDocuments()
  if (existingCount > 0) {
    return
  }

  const categoryMap: Record<string, string> = {}
  for (const cat of CATEGORIES) {
    const created = await DepartmentCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: { name: cat.name, slug: cat.slug, description: cat.description, isActive: true } },
      { upsert: true, new: true },
    )
    categoryMap[cat.slug] = created._id.toString()
  }

  for (const dept of DEPARTMENTS) {
    await Department.create({
      name: dept.name,
      code: dept.code,
      description: dept.description,
      category: categoryMap[dept.category],
      isActive: true,
    })
  }

  // eslint-disable-next-line no-console
  console.log(`[seed] inserted ${DEPARTMENTS.length} departments`)
}