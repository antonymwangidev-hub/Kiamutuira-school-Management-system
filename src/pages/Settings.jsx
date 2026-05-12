import { useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { User, Lock, School } from 'lucide-react'
import { feeSettings, formatCurrency, schoolProfile } from '../utils/schoolConfig'

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile')
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage('Passwords do not match!')
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.updateUser({
      password: passwordData.newPassword
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Password updated successfully! ✅')
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    }
    setLoading(false)
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
          <p className="text-gray-500 mt-1">Manage your account and preferences</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded flex items-center gap-2 ${activeTab === 'profile' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          <User size={20} /> Profile
        </button>
        <button 
          onClick={() => setActiveTab('school')}
          className={`px-4 py-2 rounded flex items-center gap-2 ${activeTab === 'school' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          <School size={20} /> School
        </button>
        <button 
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded flex items-center gap-2 ${activeTab === 'security' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          <Lock size={20} /> Security
        </button>
      </div>

      {activeTab === 'profile' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Profile Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" disabled className="w-full p-3 border rounded bg-gray-50" placeholder="Email" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <input type="text" disabled className="w-full p-3 border rounded bg-gray-50" placeholder="Admin" />
            </div>
          </div>
          <p className="text-gray-500 mt-4 text-sm">Contact administrator to update profile information.</p>
        </div>
      )}

      {activeTab === 'school' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">School Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">School Name</p>
              <p className="font-semibold text-gray-800">{schoolProfile.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Motto</p>
              <p className="font-semibold text-gray-800">{schoolProfile.motto}</p>
            </div>
            <div>
              <p className="text-gray-500">Address</p>
              <p className="font-semibold text-gray-800">{schoolProfile.address}</p>
            </div>
            <div>
              <p className="text-gray-500">Default Term Fee Target</p>
              <p className="font-semibold text-gray-800">{formatCurrency(feeSettings.expectedPerTerm)}</p>
            </div>
          </div>
          <p className="text-gray-500 mt-4 text-sm">Edit src/utils/schoolConfig.js to change these defaults for the real school.</p>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Change Password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <input 
                type="password" 
                className="w-full p-3 border rounded"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <input 
                type="password" 
                className="w-full p-3 border rounded"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
              <input 
                type="password" 
                className="w-full p-3 border rounded"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
            {message && (
              <p className={`mt-2 ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                {message}
              </p>
            )}
          </form>
        </div>
      )}
    </Layout>
  )
}
