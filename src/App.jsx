import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Teachers from './pages/Teachers'
import Attendance from './pages/Attendance'
import Grades from './pages/Grades'
import Fees from './pages/Fees'
import ParentDashboard from './pages/ParentDashboard'
import Notices from './pages/Notices'
import Timetable from './pages/Timetable'
import Library from './pages/Library'
import Settings from './pages/Settings'
import ProtectedRoute from './components/ProtectedRoute'
import RoleDashboard from './pages/RoleDashboard'
import UsersRoles from './pages/UsersRoles'
import { ROLES } from './utils/roles'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin" element={
          <ProtectedRoute roles={[ROLES.ADMIN]}>
            <RoleDashboard role={ROLES.ADMIN} />
          </ProtectedRoute>
        } />
        <Route path="/users" element={
          <ProtectedRoute roles={[ROLES.ADMIN]}>
            <UsersRoles />
          </ProtectedRoute>
        } />
        <Route path="/principal" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL]}>
            <RoleDashboard role={ROLES.PRINCIPAL} />
          </ProtectedRoute>
        } />
        <Route path="/secretary" element={
          <ProtectedRoute roles={[ROLES.SECRETARY]}>
            <RoleDashboard role={ROLES.SECRETARY} />
          </ProtectedRoute>
        } />
        <Route path="/teacher" element={
          <ProtectedRoute roles={[ROLES.TEACHER]}>
            <RoleDashboard role={ROLES.TEACHER} />
          </ProtectedRoute>
        } />
        <Route path="/exam-office" element={
          <ProtectedRoute roles={[ROLES.EXAM_OFFICER]}>
            <RoleDashboard role={ROLES.EXAM_OFFICER} />
          </ProtectedRoute>
        } />
        <Route path="/bursar" element={
          <ProtectedRoute roles={[ROLES.BURSAR]}>
            <RoleDashboard role={ROLES.BURSAR} />
          </ProtectedRoute>
        } />
        <Route path="/librarian" element={
          <ProtectedRoute roles={[ROLES.LIBRARIAN]}>
            <RoleDashboard role={ROLES.LIBRARIAN} />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY]}>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/teachers" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL]}>
            <Teachers />
          </ProtectedRoute>
        } />
        <Route path="/attendance" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER]}>
            <Attendance />
          </ProtectedRoute>
        } />
        <Route path="/grades" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.EXAM_OFFICER]}>
            <Grades />
          </ProtectedRoute>
        } />
        <Route path="/fees" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.BURSAR]}>
            <Fees />
          </ProtectedRoute>
        } />
        <Route path="/notices" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER, ROLES.BURSAR, ROLES.LIBRARIAN]}>
            <Notices />
          </ProtectedRoute>
        } />
        <Route path="/timetable" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER]}>
            <Timetable />
          </ProtectedRoute>
        } />
        <Route path="/library" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.LIBRARIAN]}>
            <Library />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute roles={[ROLES.PRINCIPAL, ROLES.SECRETARY, ROLES.TEACHER, ROLES.EXAM_OFFICER, ROLES.BURSAR, ROLES.LIBRARIAN]}>
            <Settings />
          </ProtectedRoute>
        } />
        <Route path="/parent" element={
          <ProtectedRoute roles={[ROLES.PARENT]}>
            <ParentDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export default App
