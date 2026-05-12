import { useEffect, useState, useRef } from 'react'
import { supabase } from '../utils/supabaseClient'
import { useNavigate } from 'react-router-dom'
import { useReactToPrint } from 'react-to-print'
import { LogOut, User, BookOpen, Calendar, DollarSign, FileText, Printer } from 'lucide-react'
import ReportCard from '../components/ReportCard'
import { formatCurrency, schoolProfile } from '../utils/schoolConfig'

export default function ParentDashboard() {
  const [user, setUser] = useState(null)
  const [children, setChildren] = useState([])
  const [selectedChild, setSelectedChild] = useState(null)
  const [grades, setGrades] = useState([])
  const [attendance, setAttendance] = useState([])
  const [fees, setFees] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const navigate = useNavigate()
  const reportRef = useRef()

  const handlePrint = useReactToPrint({
    content: () => reportRef.current,
    documentTitle: `${selectedChild?.full_name || 'Student'}_Report_Card`,
  })

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    if (selectedChild) {
      fetchChildData()
    }
  }, [selectedChild])

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      navigate('/')
      return
    }
    setUser(session.user)
    fetchChildren(session.user.email)
  }

  const fetchChildren = async (email) => {
    const { data } = await supabase
      .from('students')
      .select('*')
      .eq('parent_email', email)
    
    if (data && data.length > 0) {
      setChildren(data)
      setSelectedChild(data[0])
    }
  }

  const fetchChildData = async () => {
    const [gradesRes, attendanceRes, feesRes] = await Promise.all([
      supabase
        .from('grades')
        .select('*, subjects(name), exams(name, term, year)')
        .eq('student_id', selectedChild.id),
      
      supabase
        .from('attendance')
        .select('*')
        .eq('student_id', selectedChild.id)
        .order('date', { ascending: false })
        .limit(30),
      
      supabase
        .from('fee_payments')
        .select('*')
        .eq('student_id', selectedChild.id)
        .order('created_at', { ascending: false })
    ])

    if (gradesRes.data) setGrades(gradesRes.data)
    if (attendanceRes.data) setAttendance(attendanceRes.data)
    if (feesRes.data) setFees(feesRes.data)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const getGradeColor = (grade) => {
    const colors = { 
      'A': 'bg-green-100 text-green-700', 
      'B': 'bg-blue-100 text-blue-700',
      'C': 'bg-yellow-100 text-yellow-700', 
      'D': 'bg-orange-100 text-orange-700',
      'F': 'bg-red-100 text-red-700' 
    }
    return colors[grade] || 'bg-gray-100 text-gray-700'
  }

  const getAttendanceStats = () => {
    const total = attendance.length
    const present = attendance.filter(a => a.status === 'present').length
    const absent = attendance.filter(a => a.status === 'absent').length
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0
    return { total, present, absent, percentage }
  }

  const attStats = getAttendanceStats()

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-900 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen size={32} />
            <div>
              <h1 className="text-xl font-bold">{schoolProfile.name} Parent Portal</h1>
              <p className="text-sm text-blue-200">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {/* Children Selector */}
        {children.length > 1 && (
          <div className="mb-6 bg-white p-4 rounded-lg shadow">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Learner</label>
            <select 
              className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-500"
              value={selectedChild?.id || ''}
              onChange={(e) => setSelectedChild(children.find(c => c.id === parseInt(e.target.value)))}
            >
              {children.map(child => (
                <option key={child.id} value={child.id}>{child.full_name} - {child.class_grade}</option>
              ))}
            </select>
          </div>
        )}

        {selectedChild ? (
          <>
            {/* Student Info Card */}
            <div className="bg-white p-6 rounded-lg shadow mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User size={32} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{selectedChild.full_name}</h2>
                  <p className="text-gray-500">Form / Stream: {selectedChild.class_grade}</p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              >
                <FileText size={18} className="inline mr-2" /> Overview
              </button>
              <button 
                onClick={() => setActiveTab('grades')}
                className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === 'grades' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              >
                <BookOpen size={18} className="inline mr-2" /> Grades
              </button>
              <button 
                onClick={() => setActiveTab('attendance')}
                className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === 'attendance' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              >
                <Calendar size={18} className="inline mr-2" /> Attendance
              </button>
              <button 
                onClick={() => setActiveTab('fees')}
                className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === 'fees' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              >
                <DollarSign size={18} className="inline mr-2" /> Fees
              </button>
              <button 
                onClick={() => setActiveTab('report')}
                className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === 'report' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
              >
                <Printer size={18} className="inline mr-2" /> Report Card
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="text-gray-500 text-sm">Attendance Rate</h3>
                  <p className="text-3xl font-bold text-blue-600">{attStats.percentage}%</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="text-gray-500 text-sm">Total Subjects</h3>
                  <p className="text-3xl font-bold text-green-600">{[...new Set(grades.map(g => g.subjects?.name))].length}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <h3 className="text-gray-500 text-sm">Payments Made</h3>
                  <p className="text-3xl font-bold text-purple-600">{fees.length}</p>
                </div>
              </div>
            )}

            {activeTab === 'grades' && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 text-left">Subject</th>
                      <th className="p-4 text-left">Exam</th>
                      <th className="p-4 text-left">Score</th>
                      <th className="p-4 text-left">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map(g => (
                      <tr key={g.id} className="border-b">
                        <td className="p-4">{g.subjects?.name}</td>
                        <td className="p-4">{g.exams?.name} (Term {g.exams?.term})</td>
                        <td className="p-4 font-bold">{g.score}%</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${getGradeColor(g.grade)}`}>
                            {g.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {grades.length === 0 && (
                      <tr>
                        <td colSpan="4" className="p-8 text-center text-gray-500">No grades recorded yet</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-4 bg-gray-50">
                  <p className="text-sm text-gray-600">
                    Present: <span className="font-bold text-green-600">{attStats.present}</span> | 
                    Absent: <span className="font-bold text-red-600">{attStats.absent}</span> | 
                    Rate: <span className="font-bold text-blue-600">{attStats.percentage}%</span>
                  </p>
                </div>
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 text-left">Date</th>
                      <th className="p-4 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map(a => (
                      <tr key={a.id} className="border-b">
                        <td className="p-4">{new Date(a.date).toLocaleDateString()}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-sm capitalize
                            ${a.status === 'present' ? 'bg-green-100 text-green-700' : 
                              a.status === 'absent' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {attendance.length === 0 && (
                      <tr>
                        <td colSpan="2" className="p-8 text-center text-gray-500">No attendance records</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'fees' && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 text-left">Amount</th>
                      <th className="p-4 text-left">Method</th>
                      <th className="p-4 text-left">Date</th>
                      <th className="p-4 text-left">Term</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map(f => (
                      <tr key={f.id} className="border-b">
                        <td className="p-4 font-bold text-green-600">{formatCurrency(f.amount_paid)}</td>
                        <td className="p-4 capitalize">{f.payment_method}</td>
                        <td className="p-4">{new Date(f.payment_date).toLocaleDateString()}</td>
                        <td className="p-4">Term {f.term}</td>
                      </tr>
                    ))}
                    {fees.length === 0 && (
                      <tr>
                        <td colSpan="4" className="p-8 text-center text-gray-500">No payment records</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'report' && (
              <div className="bg-white rounded-lg shadow p-6">
                <ReportCard 
                  ref={reportRef} 
                  student={selectedChild} 
                  grades={grades} 
                  attendance={attendance}
                  term="1"
                />
                <button 
                  onClick={handlePrint}
                  className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition flex items-center gap-2 mt-4"
                >
                  <Printer size={20} /> Print Report Card
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white p-8 rounded-lg shadow text-center">
            <User size={48} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">No children linked to this account.</p>
            <p className="text-sm text-gray-500">Please contact the school administration.</p>
          </div>
        )}
      </main>
    </div>
  )
}
