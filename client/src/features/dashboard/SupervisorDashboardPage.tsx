import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Plus,
  Users,
  Building,
} from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { useWorkOrders } from '../work-orders/hooks'
import { useAssignments } from '../assignments/hooks'

function getGreetingName(email?: string | null, displayName?: string | null): string {
  if (displayName && displayName.trim()) {
    return displayName.trim()
  }
  if (!email) return 'Supervisor'
  const local = email.split('@')[0] || 'Supervisor'
  const firstPart = local.split(/[._-]+/).filter(Boolean)[0] || 'Supervisor'
  return firstPart.charAt(0).toUpperCase() + firstPart.slice(1)
}

function getWorkOrderStatusPill(status: string): { label: string; className: string } {
  switch (status) {
    case 'IN_PROGRESS':
      return {
        label: 'In Progress',
        className: 'bg-[#FCE8B2] text-[#8A5A00] dark:bg-[#4A3B18] dark:text-[#F5CF76]',
      }
    case 'COMPLETED':
    case 'VERIFIED':
      return {
        label: 'Completed',
        className: 'bg-[#DCEFD6] text-[#1D5E3A] dark:bg-[#1E3B2B] dark:text-[#8EE0A8]',
      }
    case 'PENDING':
    case 'ASSIGNED':
      return {
        label: 'Assigned',
        className: 'bg-[#DCEBFB] text-[#1E568E] dark:bg-[#1E334A] dark:text-[#8BC3F8]',
      }
    case 'BLOCKED':
    case 'CANCELLED':
      return {
        label: 'Blocked',
        className: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
      }
    default:
      return {
        label: status,
        className: 'bg-cd-soft-sage text-cd-text',
      }
  }
}

export const SupervisorDashboardPage: React.FC = () => {
  const { user } = useAuthStore()
  const greetingName = getGreetingName(user?.email, user?.profile?.displayName)

  const { data: workOrdersData, isLoading: woLoading } = useWorkOrders({ page: 1, limit: 50 })
  const { data: assignmentsData } = useAssignments({ page: 1, limit: 50 })

  const workOrders = workOrdersData?.workOrders ?? []
  const assignments = assignmentsData?.assignments ?? []

  const counts = useMemo(() => {
    const total = workOrdersData?.total ?? workOrders.length
    const inProgress = workOrders.filter((w) => w.status === 'IN_PROGRESS').length
    const completed = workOrders.filter((w) => w.status === 'COMPLETED').length
    const pending = workOrders.filter((w) => w.status === 'PENDING' || w.status === 'ASSIGNED').length
    return { total, inProgress, completed, pending }
  }, [workOrders, workOrdersData?.total])

  const recentWorkOrders = useMemo(() => workOrders.slice(0, 4), [workOrders])

  return (
    <div className="space-y-6 pb-4">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#EBF2E8] via-[#E4ECE0] to-[#D5E3CE] dark:from-[#15241C] dark:via-[#1B2F24] dark:to-[#223B2D] px-5 sm:px-8 pt-7 pb-8 min-h-[210px] sm:min-h-[235px] flex items-center border border-[#D3E0CC] dark:border-[#2D4A39]">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#143D2B]/10 dark:bg-[#8DBB3F]/15 text-[#143D2B] dark:text-[#8DBB3F] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Supervisor Command Center
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-cd-text">
            Welcome, Supervisor {greetingName}!
          </h1>
          <p className="text-sm sm:text-base text-cd-text-muted font-medium">
            Coordinate field teams, monitor active work orders, and drive prompt municipal resolution.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/work-orders/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#143D2B] text-white text-xs sm:text-sm font-semibold shadow-sm hover:bg-[#1B523A] transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Work Order</span>
            </Link>
            <Link
              to="/assignments/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-cd-surface border border-cd-border text-cd-text text-xs sm:text-sm font-semibold hover:bg-cd-bg-secondary transition"
            >
              <Users className="w-4 h-4 text-cd-primary-sage" />
              <span>Assign Field Team</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Four Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Work Orders',
            value: counts.total,
            icon: ClipboardList,
            iconBg: 'bg-[#143D2B] text-white',
          },
          {
            label: 'In Progress',
            value: counts.inProgress,
            icon: Clock,
            iconBg: 'bg-[#E5A93C] text-white',
          },
          {
            label: 'Completed / Verified',
            value: counts.completed,
            icon: CheckCircle2,
            iconBg: 'bg-[#1E5E3E] text-white',
          },
          {
            label: 'Pending Assignment',
            value: counts.pending,
            icon: AlertTriangle,
            iconBg: 'bg-[#D25A34] text-white',
          },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-2xl bg-cd-surface border border-[#D3E0CC] dark:border-cd-border p-4 sm:p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] hover:shadow-md transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 shadow-sm ${stat.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl font-extrabold text-cd-text tabular-nums leading-tight">
                    {woLoading ? '—' : stat.value}
                  </div>
                  <div className="text-xs font-semibold text-cd-text-muted leading-snug">
                    {stat.label}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Recent Work Orders */}
        <div className="lg:col-span-8 space-y-5">
          <section className="rounded-2xl bg-cd-surface border border-[#D3E0CC] dark:border-cd-border p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#143D2B] dark:text-cd-lime" />
                <h2 className="text-base font-bold text-cd-text">Recent Work Orders</h2>
              </div>
              <Link
                to="/work-orders"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#143D2B] dark:text-cd-lime hover:underline"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {woLoading && (
              <div className="py-8 text-center text-sm text-cd-text-muted">Loading work orders...</div>
            )}

            {!woLoading && recentWorkOrders.length === 0 && (
              <div className="rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/60 p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-cd-text">No work orders created yet.</p>
                <p className="text-xs text-cd-text-muted max-w-md mx-auto">
                  Create work orders to dispatch resolution tasks to field teams.
                </p>
                <Link
                  to="/work-orders/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#143D2B] text-white text-xs font-bold hover:bg-[#1B523A] transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Work Order</span>
                </Link>
              </div>
            )}

            {!woLoading && recentWorkOrders.length > 0 && (
              <div className="divide-y divide-cd-border">
                {recentWorkOrders.map((wo) => {
                  const pill = getWorkOrderStatusPill(wo.status)
                  return (
                    <Link
                      key={wo.id}
                      to={`/work-orders/${wo.id}`}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 hover:bg-cd-bg-secondary/40 -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-cd-text truncate">{wo.title}</p>
                        <p className="text-xs text-cd-text-muted truncate">
                          Deadline: {new Date(wo.deadline).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${pill.className}`}>
                          {pill.label}
                        </span>
                        <ChevronRight className="w-4 h-4 text-cd-text-muted" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Quick Actions & Team Summary */}
        <div className="lg:col-span-4 space-y-5">
          <section className="rounded-2xl bg-cd-surface border border-[#D3E0CC] dark:border-cd-border p-5 shadow-[0_2px_10px_rgba(20,61,43,0.04)] space-y-3.5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#E5A93C]" />
              <h2 className="text-base font-bold text-cd-text">Supervisor Actions</h2>
            </div>

            <div className="space-y-2.5">
              <Link
                to="/work-orders/new"
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#143D2B] text-white font-bold text-sm shadow-sm hover:bg-[#1B523A] transition"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4" />
                  <span>Create Work Order</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/assignments/new"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-cd-border text-sm font-semibold text-cd-text hover:bg-cd-soft-sage transition"
              >
                <Users className="w-4 h-4 text-cd-text-muted" />
                <span>Assign Team to Work Order</span>
              </Link>

              <Link
                to="/work-orders"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-cd-border text-sm font-semibold text-cd-text hover:bg-cd-soft-sage transition"
              >
                <ClipboardList className="w-4 h-4 text-cd-text-muted" />
                <span>Manage All Work Orders ({workOrders.length})</span>
              </Link>

              <Link
                to="/assignments"
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F6F5EC] dark:bg-cd-bg-secondary/70 border border-cd-border text-sm font-semibold text-cd-text hover:bg-cd-soft-sage transition"
              >
                <Building className="w-4 h-4 text-cd-text-muted" />
                <span>View Team Assignments ({assignments.length})</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default SupervisorDashboardPage
