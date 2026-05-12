import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Trash2, Bell, AlertTriangle, Calendar, FileText } from 'lucide-react'
import { noticeCategories } from '../utils/schoolConfig'

export default function Notices() {
  const [notices, setNotices] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [newNotice, setNewNotice] = useState({ title: '', content: '', category: 'general', expires_at: '' })

  useEffect(() => {
    fetchNotices()
  }, [])

  const fetchNotices = async () => {
    const { data } = await supabase.from('notices').select('*').order('created_at', { ascending: false })
    if (data) setNotices(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('notices').insert([newNotice])
    if (error) alert(error.message)
    else {
      fetchNotices()
      setShowForm(false)
      setNewNotice({ title: '', content: '', category: 'general', expires_at: '' })
    }
  }

  const handleDelete = async (id) => {
    if(confirm('Delete this notice?')) {
      await supabase.from('notices').delete().eq('id', id)
      fetchNotices()
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      general: 'bg-blue-100 text-blue-700',
      academic: 'bg-green-100 text-green-700',
      exam: 'bg-indigo-100 text-indigo-700',
      fees: 'bg-yellow-100 text-yellow-700',
      meeting: 'bg-cyan-100 text-cyan-700',
      boarding: 'bg-orange-100 text-orange-700',
      event: 'bg-purple-100 text-purple-700',
      urgent: 'bg-red-100 text-red-700'
    }
    return colors[category] || 'bg-gray-100 text-gray-700'
  }

  const getCategoryIcon = (category) => {
    if (category === 'urgent') return <AlertTriangle size={16} />
    return <FileText size={16} />
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Notice Board</h1>
          <p className="text-gray-500 mt-1">Share parent meetings, fee reminders, exam updates, and urgent notices</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition shadow-md"
        >
          <Plus size={20} /> Post Notice
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-purple-600">
          <h3 className="text-lg font-bold mb-4 text-gray-800">Post New Notice</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                placeholder="Notice Title" 
                className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                value={newNotice.title}
                onChange={(e) => setNewNotice({...newNotice, title: e.target.value})}
                required
              />
              <select 
                className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                value={newNotice.category}
                onChange={(e) => setNewNotice({...newNotice, category: e.target.value})}
              >
                {Object.entries(noticeCategories).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <textarea 
              placeholder="Notice Content" 
              rows="4"
              className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 outline-none"
              value={newNotice.content}
              onChange={(e) => setNewNotice({...newNotice, content: e.target.value})}
              required
            />
            <div className="flex items-center gap-4">
              <input 
                type="date"
                className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 outline-none"
                value={newNotice.expires_at}
                onChange={(e) => setNewNotice({...newNotice, expires_at: e.target.value})}
              />
              <button type="submit" className="bg-purple-600 text-white px-6 py-3 rounded hover:bg-purple-700 transition">
                Post Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notices List */}
      <div className="space-y-4">
        {notices.map((notice) => (
          <div key={notice.id} className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${getCategoryColor(notice.category)}`}>
                    {getCategoryIcon(notice.category)}
                    {noticeCategories[notice.category] || notice.category}
                  </span>
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(notice.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{notice.title}</h3>
                <p className="text-gray-600">{notice.content}</p>
                {notice.expires_at && (
                  <p className="text-gray-400 text-sm mt-2">Expires: {new Date(notice.expires_at).toLocaleDateString()}</p>
                )}
              </div>
              <button 
                onClick={() => handleDelete(notice.id)}
                className="text-red-500 hover:text-red-700 p-2"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        {notices.length === 0 && (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <Bell size={48} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">No notices posted yet.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
