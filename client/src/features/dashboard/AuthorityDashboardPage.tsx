import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Building,
  FileText,
  BarChart3,
  ChevronRight,
  AlertTriangle,
  FileCheck2,
} from 'lucide-react'
import { useAuthStore } from '../../stores/auth'
import { useComplaints } from '../complaints/hooks'
import { useDepartments } from '../departments/hooks'

function getGreetingName(email?: string | null, displayName?: string | null): string {
  if (displayName && displayName.trim()) {
    return displayName.trim()
  }
  if (!email) return 'Authority'
  const local = email.split('@')[0] || 'Authority'
  const firstPart = local.split(/[._-]+/).filter(Boolean)[0] || 'Authority'
  return firstPart.charAt(0).toUpperCase() + firstPart.slice(1)
}

export const AuthorityDashboardPage: React.FC = () => {
  const { user } = useAuthStore()
  const greetingName = getGreetingName(user?.email, user?.profile?.displayName)

  const { data: complaintsData, isLoading: compLoading } = useComplaints({ page: 1, limit: 10 })
  const { data: departmentsData, isLoading: deptLoading } = useDepartments({ page: 1, limit: 10 })

  const complaints = complaintsData?.complaints ?? []
  const departments = departmentsData?.departments ?? []

  const counts = useMemo(() => {
    return {
      complaints: complaintsData?.total ?? complaints.length,
      departments: departmentsData?.total ?? departments.length,
      urgent: complaints.filter((c) => c.severity === 'HIGH' || c.severity === 'CRITICAL').length,
    }
  }, [complaints, departments, complaintsData?.total, departmentsData?.total])

  return (
    <div className="space-y-6 pb-4">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-[#F6F5EC] dark:bg-[#1C1F1D] px-5 sm:px-8 pt-7 pb-8 min-h-[210px] sm:min-h-[235px] flex items-center border border-[#E0E0D0] dark:border-[#2D312E]">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171D19]/5 dark:bg-[#E0E0D0]/10 text-[#171D19] dark:text-[#E0E0D0] text-xs font-bold uppercase tracking-wider border border-[#171D19]/10 dark:border-[#E0E0D0]/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            Authority Command Center
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171D19] dark:text-[#F5F5EB]">
            Welcome, {greetingName}
          </h1>
          <p className="text-sm sm:text-base text-[#171D19]/70 dark:text-[#E0E0D0]/70 font-medium max-w-md">
            Strategic oversight of municipal departments, complaint trends, and civic infrastructure health.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/complaints"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#171D19] text-[#F5F5EB] dark:bg-[#E0E0D0] dark:text-[#171D19] text-xs sm:text-sm font-semibold hover:opacity-90 transition"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Review Complaints</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Three Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Total Complaints',
            value: counts.complaints,
            icon: FileText,
          },
          {
            label: 'Active Departments',
            value: counts.departments,
            icon: Building,
          },
          {
            label: 'High Priority Items',
            value: counts.urgent,
            icon: AlertTriangle,
          },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#F6F5EC] dark:bg-[#1C1F1D] border border-[#E0E0D0] dark:border-[#2D312E] p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-[#171D19]/60 dark:text-[#E0E0D0]/60 uppercase tracking-wide">
                  {stat.label}
                </div>
                <div className="text-3xl font-bold text-[#171D19] dark:text-[#F5F5EB] mt-1 tabular-nums">
                  {compLoading || deptLoading ? '—' : stat.value}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#171D19]/5 dark:bg-[#E0E0D0]/10 flex items-center justify-center">
                <Icon className="w-6 h-6 text-[#171D19]/70 dark:text-[#E0E0D0]/70" />
              </div>
            </div>
          )
        })}
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#151716] border border-[#E0E0D0] dark:border-[#2D312E] p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-[#171D19] dark:text-[#F5F5EB]">Department Overview</h2>
          {deptLoading ? (
            <p className="text-sm text-[#171D19]/60">Loading...</p>
          ) : (
            <div className="space-y-3">
              {departments.slice(0, 5).map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F6F5EC] dark:hover:bg-[#1C1F1D] transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#171D19]/5 dark:bg-[#E0E0D0]/10 flex items-center justify-center">
                      <Building className="w-4 h-4 text-[#171D19]" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#171D19] dark:text-[#F5F5EB]">{dept.name}</div>
                      <div className="text-xs text-[#171D19]/60">{dept.code}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#171D19]/40" />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#151716] border border-[#E0E0D0] dark:border-[#2D312E] p-6 space-y-4 shadow-sm">
          <h2 className="text-lg font-bold text-[#171D19] dark:text-[#F5F5EB]">Quick Links</h2>
          <div className="space-y-3">
            <Link to="/complaints" className="flex items-center gap-3 text-sm font-semibold text-[#171D19] dark:text-[#F5F5EB] p-2 hover:underline">
              <FileCheck2 className="w-4 h-4" /> View All Complaints
            </Link>
            <Link to="/departments" className="flex items-center gap-3 text-sm font-semibold text-[#171D19] dark:text-[#F5F5EB] p-2 hover:underline">
              <Building className="w-4 h-4" /> Manage Departments
            </Link>
            <Link to="/reports" className="flex items-center gap-3 text-sm font-semibold text-[#171D19] dark:text-[#F5F5EB] p-2 hover:underline">
              <BarChart3 className="w-4 h-4" /> View Analytics
            </Link>
            <Link to="/audit-logs" className="flex items-center gap-3 text-sm font-semibold text-[#171D19] dark:text-[#F5F5EB] p-2 hover:underline">
              <ShieldCheck className="w-4 h-4" /> View Audit Logs
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AuthorityDashboardPage
