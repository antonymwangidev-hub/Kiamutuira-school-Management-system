import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Trash2, Edit, X, Users, BookOpen, Calendar, DollarSign } from 'lucide-react'
import { classes, formatCurrency } from '../utils/schoolConfig'

export default function Dashboard() {
  const [students, setStudents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)
  const [newStudent, setNewStudent] = useState({ full_name: '', class_grade: '', parent_email: '' })
  const [stats, setStats] = useState({ totalStudents: 0, totalTeachers: 0, todayAttendance: 0, totalFees: 0 })
  const [searchTerm, setSearchTerm] = useState('')

  // Add this debug code
useEffect(() => {
  const checkAdminAccess = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    console.log('=== DASHBOARD DEBUG ===')
    console.log('Current User ID:', user?.id)
    console.log('Current User Email:', user?.email)
    
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('id', user?.id)
      .maybeSingle()

    if (profileError) {
      console.error('Profile lookup failed:', profileError)
      return
    }
    
    console.log('Profile ID:', profile?.id)
    console.log('Profile Email:', profile?.email)
    console.log('Profile Role:', profile?.role)
    
    if (profile?.id !== user?.id) {
      console.error('❌ PROFILE ID MISMATCH!')
      console.error('Auth User ID:', user?.id)
      console.error('Profile ID:', profile?.id)
    } else {
      console.log('✅ Profile ID matches Auth User ID')
    }
    console.log('========================')
  }
  
  checkAdminAccess()
}, [])


  useEffect(() => {
    fetchStudents()
    fetchStats()
  }, [])

  const fetchStudents = async () => {
    const { data } = await supabase.from('students').select('*').order('full_name')
    if (data) setStudents(data)
  }

  const fetchStats = async () => {
    const today = new Date().toISOString().split('T')[0]
    
    const [studentsRes, teachersRes, attendanceRes, feesRes] = await Promise.all([
      supabase.from('students').select('id'),
      supabase.from('teachers').select('id'),
      supabase.from('attendance').select('id').eq('date', today),
      supabase.from('fee_payments').select('amount_paid')
    ])

    const totalFees = feesRes.data?.reduce((sum, f) => sum + parseFloat(f.amount_paid || 0), 0) || 0

    setStats({
      totalStudents: studentsRes.data?.length || 0,
      totalTeachers: teachersRes.data?.length || 0,
      todayAttendance: attendanceRes.data?.length || 0,
      totalFees: totalFees
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (isEditing) {
      const { error } = await supabase
        .from('students')
        .update(newStudent)
        .eq('id', editId)
      
      if (error) alert(error.message)
      else {
        fetchStudents()
        resetForm()
      }
    } else {
      const { error } = await supabase.from('students').insert([newStudent])
      if (error) alert(error.message)
      else {
        fetchStudents()
        fetchStats()
        resetForm()
      }
    }
  }

  const handleEdit = (student) => {
    setIsEditing(true)
    setEditId(student.id)
    setNewStudent({
      full_name: student.full_name,
      class_grade: student.class_grade,
      parent_email: student.parent_email
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if(confirm('Are you sure you want to delete this student?')) {
      await supabase.from('students').delete().eq('id', id)
      fetchStudents()
      fetchStats()
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setIsEditing(false)
    setEditId(null)
    setNewStudent({ full_name: '', class_grade: '', parent_email: '' })
  }

  const filteredStudents = students.filter(s => 
    s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.class_grade.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.parent_email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <Layout>
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Total Students</p>
              <p className="text-3xl font-bold">{stats.totalStudents}</p>
            </div>
            <Users size={32} className="text-blue-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-700 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">Total Teachers</p>
              <p className="text-3xl font-bold">{stats.totalTeachers}</p>
            </div>
            <BookOpen size={32} className="text-green-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Today's Attendance</p>
              <p className="text-3xl font-bold">{stats.todayAttendance}</p>
            </div>
            <Calendar size={32} className="text-purple-200" />
          </div>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center justify-between">
            <div>
          <p className="text-yellow-100">Fees Collected</p>
          <p className="text-3xl font-bold">{formatCurrency(stats.totalFees)}</p>
            </div>
            <DollarSign size={32} className="text-yellow-200" />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Learner Records</h1>
          <p className="text-gray-500 mt-1">Manage Forms 1-4, streams, and parent contacts</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition shadow-md"
        >
          <Plus size={20} /> Add Student
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input 
          type="text"
          placeholder="Search learners by name, form/stream, or parent phone/email..."
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Add/Edit Student Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-blue-600">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">
              {isEditing ? 'Edit Student' : 'Add New Student'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              placeholder="Full Name" 
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={newStudent.full_name}
              onChange={(e) => setNewStudent({...newStudent, full_name: e.target.value})}
              required
            />
            <select 
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={newStudent.class_grade}
              onChange={(e) => setNewStudent({...newStudent, class_grade: e.target.value})}
              required
            >
              <option value="">Select Form / Stream</option>
              {classes.map((className) => (
                <option key={className} value={className}>{className}</option>
              ))}
            </select>
            <input 
              placeholder="Parent phone or email" 
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
              value={newStudent.parent_email}
              onChange={(e) => setNewStudent({...newStudent, parent_email: e.target.value})}
              required
            />
            <button type="submit" className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700 transition font-medium">
              {isEditing ? 'Update Student' : 'Save Student'}
            </button>
          </form>
        </div>
      )}

      {/* Student Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-semibold text-gray-700">Name</th>
                <th className="p-4 font-semibold text-gray-700">Form / Stream</th>
                <th className="p-4 font-semibold text-gray-700">Parent Contact</th>
                <th className="p-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="p-4 font-medium text-gray-800">{student.full_name}</td>
                  <td className="p-4">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {student.class_grade}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{student.parent_email}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(student)} 
                        className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded transition"
                      >
                        <Edit size={20} />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id)} 
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredStudents.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p>No students found. Click "Add Student" to create one!</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
