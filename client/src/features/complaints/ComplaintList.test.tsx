import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import ReactDOM from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ComplaintList } from './ComplaintList'
import * as hooks from './hooks'

const renderComplaintList = async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const root = ReactDOM.createRoot(container)
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/complaints']}>
          <ComplaintList />
        </MemoryRouter>
      </QueryClientProvider>,
    )
  })
  return {
    container,
    unmount: async () => {
      await act(async () => {
        root.unmount()
      })
      container.remove()
    },
  }
}

describe('ComplaintList (Citizen Dashboard)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(hooks, 'useDepartments').mockReturnValue({
      data: [{ id: 'd1', name: 'Public Works', code: 'PWD', isActive: true }],
    } as ReturnType<typeof hooks.useDepartments>)
    vi.spyOn(hooks, 'useCategories').mockReturnValue({
      data: [{ id: 'cat1', name: 'Street Lighting', slug: 'street-lighting', isActive: true }],
    } as ReturnType<typeof hooks.useCategories>)
  })

  it('renders header, custom filters, and designed empty state when no complaints exist', async () => {
    vi.spyOn(hooks, 'useComplaints').mockReturnValue({
      data: { complaints: [], total: 0, page: 1, limit: 10, totalPages: 0 },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof hooks.useComplaints>)

    const { container, unmount } = await renderComplaintList()

    expect(container.textContent).toContain('Your Civic Dashboard')
    expect(container.textContent).toContain('Submit Complaint')
    expect(container.textContent).toContain('No complaints found')
    expect(container.textContent).toContain('Submit complaint')
    expect(container.textContent).toContain('Clear filters')
    expect(container.querySelector('#complaint-search')).not.toBeNull()
    expect(container.querySelector('#complaint-status')).not.toBeNull()
    expect(container.querySelector('#complaint-severity')).not.toBeNull()
    expect(container.querySelector('#complaint-department')).not.toBeNull()
    expect(container.querySelector('#complaint-category')).not.toBeNull()

    await unmount()
  })

  it('renders real complaint records and computed summary counts from backend data', async () => {
    vi.spyOn(hooks, 'useComplaints').mockReturnValue({
      data: {
        complaints: [
          {
            id: '64f1a2b3c4d5e6f7a8b9c011',
            citizenId: 'u1',
            department: { name: 'Public Works', code: 'PWD' },
            category: { name: 'Street Lighting' },
            description: 'Broken street light near Sector 4 market.',
            severity: 'HIGH',
            status: 'IN_PROGRESS',
            location: { type: 'Point', coordinates: [77.21, 28.61], address: 'Sector 4 Market' },
            resolutionNotes: 'Crew assigned for lamp replacement',
            createdAt: '2026-12-20T10:00:00.000Z',
          },
          {
            id: '64f1a2b3c4d5e6f7a8b9c012',
            citizenId: 'u1',
            department: { name: 'Sanitation', code: 'SAN' },
            category: { name: 'Drainage' },
            description: 'Storm drain cleared and verified.',
            severity: 'MEDIUM',
            status: 'RESOLVED',
            createdAt: '2026-12-18T10:00:00.000Z',
          },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
      isLoading: false,
      error: null,
    } as unknown as ReturnType<typeof hooks.useComplaints>)

    const { container, unmount } = await renderComplaintList()

    expect(container.textContent).toContain('#B9C011')
    expect(container.textContent).toContain('Broken street light near Sector 4 market.')
    expect(container.textContent).toContain('Sector 4 Market')
    expect(container.textContent).toContain('Public Works (PWD)')
    expect(container.textContent).toContain('Crew assigned for lamp replacement')
    expect(container.textContent).toContain('View Details')
    expect(container.textContent).toContain('Total Complaints')
    expect(container.textContent).toContain('Verified & Resolved')

    await unmount()
  })
})
