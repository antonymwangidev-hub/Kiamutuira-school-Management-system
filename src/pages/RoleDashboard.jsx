import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { useProfile } from '../hooks/useProfile'
import { supabase } from '../utils/supabaseClient'
import { formatCurrency, schoolProfile } from '../utils/schoolConfig'
import { canAccess, navItems, normalizeRole, roleLabels, ROLES } from '../utils/roles'
import { BookOpen, Calendar, DollarSign, Library, Users } from 'lucide-react'

const roleIntro = {
  [ROLES.ADMIN]: {
    title: 'Administrator Dashboard',
    subtitle: 'Manage users, learners, teachers, fees, exams, and school operations.',
  },
  [ROLES.PRINCIPAL]: {
    title: 'Principal Dashboard',
    subtitle: 'Monitor the whole school: enrolment, staff, attendance, fees, exams, and notices.',
  },
  [ROLES.SECRETARY]: {
    title: 'Secretary Dashboard',
    subtitle: 'Handle admissions, learner records, daily attendance, notices, and office support.',
  },
  [ROLES.TEACHER]: {
    title: 'Teacher Dashboard',
    subtitle: 'Mark attendance, enter marks, view timetable, check notices, and use the library.',
  },
  [ROLES.EXAM_OFFICER]: {
    title: 'Exam Office Dashboard',
    subtitle: 'Coordinate exam entries, marks, report cards, timetables, and academic notices.',
  },
  [ROLES.BURSAR]: {
    title: 'Bursar Dashboard',
    subtitle: 'Record fees, M-Pesa receipts, bursaries, waivers, and outstanding balances.',
  },
  [ROLES.LIBRARIAN]: {
    title: 'Library Dashboard',
    subtitle: 'Manage textbooks, book issues, returns, and learner library records.',
  },
}

export default function RoleDashboard({ role }) {
  const normalizedRole = normalizeRole(role)
  const { profile } = useProfile()
  const [stats, setStats] = useState({
    learners: 0,
    teachers: 0,
    attendance: 0,
    fees: 0,
    books: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      const today = new Date().toISOString().split('T')[0]
      const [learnersRes, teachersRes, attendanceRes, feesRes, booksRes] = await Promise.all([
        supabase.from('students').select('id'),
        supabase.from('teachers').select('id'),
        supabase.from('attendance').select('id').eq('date', today),
        supabase.from('fee_payments').select('amount_paid'),
        supabase.from('library_books').select('id'),
      ])

      setStats({
        learners: learnersRes.data?.length || 0,
        teachers: teachersRes.data?.length || 0,
        attendance: attendanceRes.data?.length || 0,
        fees: feesRes.data?.reduce((sum, fee) => sum + Number(fee.amount_paid || 0), 0) || 0,
        books: booksRes.data?.length || 0,
      })
    }

    fetchStats()
  }, [])

  const quickLinks = navItems.filter(
    (item) => item.to !== `/${normalizedRole}` && canAccess(normalizedRole, item.roles)
  )
  const intro = roleIntro[normalizedRole] || roleIntro[ROLES.TEACHER]

  return (
    <Layout>
      <div className="mb-8">
        <p className="text-sm font-medium text-blue-700">{roleLabels[profile?.role] || roleLabels[normalizedRole]}</p>
        <h1 className="text-3xl font-bold text-gray-800">{intro.title}</h1>
        <p className="text-gray-500 mt-1">{intro.subtitle}</p>
      </div>

      <div className="mb-8 rounded-lg bg-blue-900 p-6 text-white">
        <h2 className="text-2xl font-bold">{schoolProfile.name}</h2>
        <p className="text-blue-100">{schoolProfile.motto}</p>
        <p className="mt-2 text-sm text-blue-200">{schoolProfile.type}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Learners" value={stats.learners} icon={Users} color="border-blue-500" />
        <StatCard label="Teachers" value={stats.teachers} icon={BookOpen} color="border-green-500" />
        <StatCard label="Today Attendance" value={stats.attendance} icon={Calendar} color="border-yellow-500" />
        <StatCard label="Fees Collected" value={formatCurrency(stats.fees)} icon={DollarSign} color="border-purple-500" />
        <StatCard label="Library Books" value={stats.books} icon={Library} color="border-cyan-500" />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Your Workspaces</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon

            return (
              <Link key={item.to} to={item.to} className="rounded-lg border border-gray-200 p-4 hover:border-blue-500 hover:bg-blue-50 transition">
                <Icon size={24} className="text-blue-700 mb-3" />
                <p className="font-semibold text-gray-800">{item.label}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </Layout>
  )
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className={`bg-white p-4 rounded-lg shadow border-l-4 ${color}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-gray-500 text-sm">{label}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <Icon size={28} className="text-gray-400" />
      </div>
    </div>
  )
}
