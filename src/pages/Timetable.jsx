import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Trash2, Clock, BookOpen } from 'lucide-react'

export default function Timetable() {
  const [timetable, setTimetable] = useState([])
  const [subjects, setSubjects] = useState([])
  const [teachers, setTeachers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [newEntry, setNewEntry] = useState({ 
    class_grade: '', 
    day_of_week: 'monday', 
    period_number: 1,
    subject_id: '',
    teacher_id: '',
    start_time: '08:00',
    end_time: '08:40'
  })
  const [selectedClass, setSelectedClass] = useState('')

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const periods = [1, 2, 3, 4, 5, 6, 7, 8]

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [subjectsRes, teachersRes, timetableRes] = await Promise.all([
      supabase.from('subjects').select('*'),
      supabase.from('teachers').select('*'),
      supabase.from('timetable').select('*, subjects(name), teachers(full_name)')
    ])
    if (subjectsRes.data) setSubjects(subjectsRes.data)
    if (teachersRes.data) setTeachers(teachersRes.data)
    if (timetableRes.data) setTimetable(timetableRes.data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('timetable').insert([newEntry])
    if (error) alert(error.message)
    else {
      fetchData()
      setShowForm(false)
      setNewEntry({ class_grade: '', day_of_week: 'monday', period_number: 1, subject_id: '', teacher_id: '', start_time: '08:00', end_time: '08:40' })
    }
  }

  const handleDelete = async (id) => {
    if(confirm('Delete this timetable entry?')) {
      await supabase.from('timetable').delete().eq('id', id)
      fetchData()
    }
  }

  const filteredTimetable = selectedClass 
    ? timetable.filter(t => t.class_grade === selectedClass)
    : timetable

  const uniqueClasses = [...new Set(timetable.map(t => t.class_grade))]

  const getTimetableCell = (day, period) => {
    return filteredTimetable.find(t => t.day_of_week === day && t.period_number === period)
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Timetable</h1>
          <p className="text-gray-500 mt-1">Class schedules and periods</p>
        </div>
        <div className="flex gap-4">
          <select 
            className="p-3 border border-gray-300 rounded"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <option value="">All Classes</option>
            {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition shadow-md"
          >
            <Plus size={20} /> Add Period
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-green-600">
          <h3 className="text-lg font-bold mb-4 text-gray-800">Add Timetable Entry</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              placeholder="Class/Grade (e.g., Grade 10)" 
              className="p-3 border border-gray-300 rounded"
              value={newEntry.class_grade}
              onChange={(e) => setNewEntry({...newEntry, class_grade: e.target.value})}
              required
            />
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newEntry.day_of_week}
              onChange={(e) => setNewEntry({...newEntry, day_of_week: e.target.value})}
            >
              {days.map(d => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
            </select>
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newEntry.period_number}
              onChange={(e) => setNewEntry({...newEntry, period_number: parseInt(e.target.value)})}
            >
              {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
            </select>
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newEntry.subject_id}
              onChange={(e) => setNewEntry({...newEntry, subject_id: e.target.value})}
              required
            >
              <option value="">Select Subject</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newEntry.teacher_id}
              onChange={(e) => setNewEntry({...newEntry, teacher_id: e.target.value})}
            >
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name}</option>)}
            </select>
            <input 
              type="time"
              className="p-3 border border-gray-300 rounded"
              value={newEntry.start_time}
              onChange={(e) => setNewEntry({...newEntry, start_time: e.target.value})}
            />
            <input 
              type="time"
              className="p-3 border border-gray-300 rounded"
              value={newEntry.end_time}
              onChange={(e) => setNewEntry({...newEntry, end_time: e.target.value})}
            />
            <button type="submit" className="bg-green-600 text-white p-3 rounded hover:bg-green-700 transition">
              Save
            </button>
          </form>
        </div>
      )}

      {/* Timetable Grid */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4 font-semibold text-gray-700">Period</th>
                {days.map(day => (
                  <th key={day} className="p-4 font-semibold text-gray-700 capitalize">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map(period => (
                <tr key={period} className="border-b">
                  <td className="p-4 font-bold text-gray-700">Period {period}</td>
                  {days.map(day => {
                    const entry = getTimetableCell(day, period)
                    return (
                      <td key={`${day}-${period}`} className="p-2">
                        {entry ? (
                          <div className="bg-blue-50 p-2 rounded text-sm">
                            <p className="font-bold text-blue-800">{entry.subjects?.name}</p>
                            <p className="text-gray-600">{entry.teachers?.full_name}</p>
                            <p className="text-gray-400 text-xs">{entry.start_time} - {entry.end_time}</p>
                          </div>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {timetable.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <Clock size={48} className="mx-auto mb-2" />
            <p>No timetable entries yet.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
