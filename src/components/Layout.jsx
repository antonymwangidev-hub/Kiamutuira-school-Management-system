import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import { LogOut, School } from 'lucide-react'
import { schoolProfile } from '../utils/schoolConfig'
import { useProfile } from '../hooks/useProfile'
import { canAccess, navItems, roleLabels } from '../utils/roles'

export default function Layout({ children }) {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const visibleNavItems = navItems.filter((item) => canAccess(profile?.role, item.roles))

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-blue-900 text-white flex flex-col">
        <div className="p-6 flex items-center gap-2">
          <School size={24} />
          <div>
            <h1 className="text-lg font-bold leading-tight">{schoolProfile.name}</h1>
            <p className="text-xs text-blue-200">{schoolProfile.motto}</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon

            return (
              <Link key={item.to} to={item.to} className="flex items-center gap-2 p-3 hover:bg-blue-800 rounded">
                <Icon size={20} /> {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4">
          {profile && (
            <div className="mb-3 rounded bg-blue-950/40 p-3 text-sm">
              <p className="font-medium">{profile.email}</p>
              <p className="text-blue-200">{roleLabels[profile.role] || profile.role}</p>
            </div>
          )}
          <button onClick={handleLogout} className="flex items-center gap-2 w-full p-3 hover:bg-red-600 rounded transition">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {children}
      </div>
    </div>
  )
}
