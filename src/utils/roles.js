import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Home,
  Library,
  Settings,
  Users,
} from 'lucide-react'

export const ROLES = {
  ADMIN: 'admin',
  PRINCIPAL: 'principal',
  SECRETARY: 'secretary',
  TEACHER: 'teacher',
  EXAM_OFFICER: 'exam_officer',
  BURSAR: 'bursar',
  LIBRARIAN: 'librarian',
  PARENT: 'parent',
}

export const roleLabels = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.PRINCIPAL]: 'Principal / Deputy',
  [ROLES.SECRETARY]: 'Secretary',
  [ROLES.TEACHER]: 'Teacher',
  [ROLES.EXAM_OFFICER]: 'Exam Officer',
  [ROLES.BURSAR]: 'Bursar',
  [ROLES.LIBRARIAN]: 'Librarian',
  [ROLES.PARENT]: 'Parent / Guardian',
}

export const normalizeRole = (role) => {
  const normalized = String(role || '').trim().toLowerCase().replaceAll('-', '_').replaceAll(' ', '_')

  if (normalized === 'deputy' || normalized === 'deputy_principal') return ROLES.PRINCIPAL
  if (normalized === 'exam' || normalized === 'exams' || normalized === 'examoffice') return ROLES.EXAM_OFFICER
  if (normalized === 'library') return ROLES.LIBRARIAN

  return normalized
}

export const canAccess = (role, allowedRoles = []) => {
  const normalizedRole = normalizeRole(role)
  if (normalizedRole === ROLES.ADMIN) return true
  return allowedRoles.map(normalizeRole).includes(normalizedRole)
}

export const defaultRouteByRole = {
  [ROLES.ADMIN]: '/admin',
  [ROLES.PRINCIPAL]: '/principal',
  [ROLES.SECRETARY]: '/secretary',
  [ROLES.TEACHER]: '/teacher',
  [ROLES.EXAM_OFFICER]: '/exam-office',
  [ROLES.BURSAR]: '/bursar',
  [ROLES.LIBRARIAN]: '/librarian',
  [ROLES.PARENT]: '/parent',
}

export const getDefaultRoute = (role) => defaultRouteByRole[normalizeRole(role)] || '/dashboard'

export const navItems = [
  {
    to: '/admin',
    label: 'Admin Home',
    icon: Home,
    roles: [ROLES.ADMIN],
  },
  {
    to: '/users',
    label: 'Users & Roles',
    icon: Users,
    roles: [ROLES.ADMIN],
  },
  {
    to: '/principal',
    label: 'Principal Home',
    icon: BarChart3,
    roles: [ROLES.PRINCIPAL],
  },
  {
    to: '/secretary',
    label: 'Secretary Home',
    icon: Home,
    roles: [ROLES.SECRETARY],
  },
  {
    to: '/teacher',
    label: 'Teacher Home',
    icon: Home,
    roles: [ROLES.TEACHER],
  },
  {
    to: '/exam-office',
    label: 'Exam Office',
    icon: FileText,
    roles: [ROLES.EXAM_OFFICER],
  },
  {
    to: '/bursar',
    label: 'Bursar Home',
    icon: DollarSign,
    roles: [ROLES.BURSAR],
  },
  {
    to: '/librarian',
    label: 'Library Home',
    icon: Library,
    roles: [ROLES.LIBRARIAN],
  },
  {
    to: '/dashboard',
    label: 'Learners',
    icon: Users,
    roles: [ROLES.PRINCIPAL, ROLES.SECRETARY],
  },
  {
    to: '/teachers',
    label: 'Teachers',
    icon: BookOpen,
    roles: [ROLES.PRINCIPAL],
  },
  {
    to: '/attendance',
    label: 'Attendance',
    icon: Calendar,
    roles: [ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER],
  },
  {
    to: '/grades',
    label: 'Exams',
    icon: FileText,
    roles: [ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.EXAM_OFFICER],
  },
  {
    to: '/fees',
    label: 'Fees',
    icon: DollarSign,
    roles: [ROLES.PRINCIPAL, ROLES.BURSAR],
  },
  {
    to: '/notices',
    label: 'Notices',
    icon: Bell,
    roles: [ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER, ROLES.BURSAR, ROLES.LIBRARIAN],
  },
  {
    to: '/timetable',
    label: 'Timetable',
    icon: Clock,
    roles: [ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER],
  },
  {
    to: '/library',
    label: 'Library',
    icon: Library,
    roles: [ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.SECRETARY, ROLES.LIBRARIAN],
  },
  {
    to: '/settings',
    label: 'Settings',
    icon: Settings,
    roles: [ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER, ROLES.BURSAR, ROLES.LIBRARIAN],
  },
]
