import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Trash2, Edit, X } from 'lucide-react'
import { commonSubjects } from '../utils/schoolConfig'

export default function Teachers() {
  const [teachers, setTeachers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)
  const [newTeacher, setNewTeacher] = useState({ full_name: '', subject: '', phone: '', email: '' })

  useEffect(() => {
    fetchTeachers()
  }, [])

  const fetchTeachers = async () => {
    const { data } = await supabase.from('teachers').select('*')
    if (data) setTeachers(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (isEditing) {
      // Update existing teacher
      const { error } = await supabase
        .from('teachers')
        .update(newTeacher)
        .eq('id', editId)
      
      if (error) alert(error.message)
      else {
        fetchTeachers()
        resetForm()
      }
    } else {
      // Add new teacher
      const { error } = await supabase.from('teachers').insert([newTeacher])
      if (error) alert(error.message)
      else {
        fetchTeachers()
        resetForm()
      }
    }
  }

  const handleEdit = (teacher) => {
    setIsEditing(true)
    setEditId(teacher.id)
    setNewTeacher({
      full_name: teacher.full_name,
      subject: teacher.subject,
      phone: teacher.phone || '',
      email: teacher.email || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if(confirm('Are you sure you want to delete this teacher?')) {
      await supabase.from('teachers').delete().eq('id', id)
      fetchTeachers()
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setIsEditing(false)
    setEditId(null)
    setNewTeacher({ full_name: '', subject: '', phone: '', email: '' })
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Teacher Management</h1>
          <p className="text-gray-500 mt-1">Manage teachers, subject responsibilities, and parent contact channels</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition shadow-md"
        >
          <Plus size={20} /> Add Teacher
        </button>
      </div>

      {/* Add/Edit Teacher Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-green-600">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">
              {isEditing ? 'Edit Teacher' : 'Add New Teacher'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
              placeholder="Full Name" 
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={newTeacher.full_name}
              onChange={(e) => setNewTeacher({...newTeacher, full_name: e.target.value})}
              required
            />
            <input 
              placeholder="Subject e.g. Mathematics" 
              list="common-subjects"
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={newTeacher.subject}
              onChange={(e) => setNewTeacher({...newTeacher, subject: e.target.value})}
              required
            />
            <datalist id="common-subjects">
              {commonSubjects.map((subject) => (
                <option key={subject} value={subject} />
              ))}
            </datalist>
            <input 
              placeholder="Phone Number" 
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={newTeacher.phone}
              onChange={(e) => setNewTeacher({...newTeacher, phone: e.target.value})}
            />
            <input 
              placeholder="Email" 
              type="email"
              className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 outline-none"
              value={newTeacher.email}
              onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
            />
            <button type="submit" className="bg-green-600 text-white p-3 rounded hover:bg-green-700 transition font-medium">
              {isEditing ? 'Update Teacher' : 'Save Teacher'}
            </button>
          </form>
        </div>
      )}

      {/* Teachers Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Name</th>
              <th className="p-4 font-semibold text-gray-700">Subject</th>
              <th className="p-4 font-semibold text-gray-700">Phone</th>
              <th className="p-4 font-semibold text-gray-700">Email</th>
              <th className="p-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="p-4 font-medium text-gray-800">{teacher.full_name}</td>
                <td className="p-4">
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                    {teacher.subject}
                  </span>
                </td>
                <td className="p-4 text-gray-600">{teacher.phone}</td>
                <td className="p-4 text-gray-600">{teacher.email}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(teacher)} 
                      className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded transition"
                    >
                      <Edit size={20} />
                    </button>
                    <button 
                      onClick={() => handleDelete(teacher.id)} 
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
        {teachers.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p>No teachers found. Click "Add Teacher" to create one!</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
