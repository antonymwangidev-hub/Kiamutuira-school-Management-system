import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Check, X, Clock, Save } from 'lucide-react'

export default function Attendance() {
  const [students, setStudents] = useState([])
  const [attendance, setAttendance] = useState({})
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchStudents()
  }, [])

  useEffect(() => {
    fetchAttendance()
  }, [selectedDate])

  const fetchStudents = async () => {
    const { data } = await supabase.from('students').select('*').order('full_name')
    if (data) setStudents(data)
  }

  const fetchAttendance = async () => {
    const { data } = await supabase
      .from('attendance')
      .select('*')
      .eq('date', selectedDate)
    
    if (data) {
      const attendanceMap = {}
      data.forEach(record => {
        attendanceMap[record.student_id] = record.status
      })
      setAttendance(attendanceMap)
    }
  }

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }))
  }

  const saveAttendance = async () => {
    setSaving(true)
    setMessage('')
    
    const records = students.map(student => ({
      student_id: student.id,
      date: selectedDate,
      status: attendance[student.id] || 'present'
    }))

    // Delete existing records for this date and insert new ones
    await supabase.from('attendance').delete().eq('date', selectedDate)
    
    const { error } = await supabase.from('attendance').insert(records)
    
    if (error) {
      alert(error.message)
    } else {
      setMessage('Attendance saved successfully! ✅')
      setTimeout(() => setMessage(''), 3000)
    }
    
    setSaving(false)
  }

  // Calculate statistics
  const getStats = () => {
    const present = students.filter(s => attendance[s.id] === 'present').length
    const absent = students.filter(s => attendance[s.id] === 'absent').length
    const late = students.filter(s => attendance[s.id] === 'late').length
    return { present, absent, late, total: students.length }
  }

  const stats = getStats()

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Attendance</h1>
          <p className="text-gray-500 mt-1">Mark daily roll call for Forms 1-4</p>
        </div>
        <div className="flex items-center gap-4">
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button 
            onClick={saveAttendance}
            disabled={saving}
            className="bg-green-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-green-700 transition shadow-md disabled:bg-gray-400"
          >
            <Save size={20} /> {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
          {message}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-gray-500 text-sm">Total Students</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-gray-500 text-sm">Present</p>
          <p className="text-2xl font-bold text-green-600">{stats.present}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <p className="text-gray-500 text-sm">Absent</p>
          <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
          <p className="text-gray-500 text-sm">Late</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.late}</p>
        </div>
      </div>

      {/* Attendance List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Learner</th>
              <th className="p-4 font-semibold text-gray-700">Form / Stream</th>
              <th className="p-4 font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="p-4 font-medium text-gray-800">{student.full_name}</td>
                <td className="p-4 text-gray-600">{student.class_grade}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusChange(student.id, 'present')}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                        attendance[student.id] === 'present' || !attendance[student.id]
                          ? 'bg-green-100 text-green-700 border-2 border-green-500'
                          : 'bg-gray-100 text-gray-500 hover:bg-green-100'
                      }`}
                    >
                      <Check size={18} /> Present
                    </button>
                    <button
                      onClick={() => handleStatusChange(student.id, 'absent')}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                        attendance[student.id] === 'absent'
                          ? 'bg-red-100 text-red-700 border-2 border-red-500'
                          : 'bg-gray-100 text-gray-500 hover:bg-red-100'
                      }`}
                    >
                      <X size={18} /> Absent
                    </button>
                    <button
                      onClick={() => handleStatusChange(student.id, 'late')}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                        attendance[student.id] === 'late'
                          ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-500'
                          : 'bg-gray-100 text-gray-500 hover:bg-yellow-100'
                      }`}
                    >
                      <Clock size={18} /> Late
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <p>No students found. Add students first!</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
