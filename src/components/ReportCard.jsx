import { forwardRef } from 'react'
import { School } from 'lucide-react'
import { getGradeRemark, gradePoints, schoolProfile } from '../utils/schoolConfig'

const ReportCard = forwardRef(({ student, grades, attendance, term }, ref) => {
  const getGradeColor = (grade) => {
    const colors = { 
      'A': 'bg-green-100 text-green-700', 
      'A-': 'bg-green-100 text-green-700',
      'B+': 'bg-blue-100 text-blue-700',
      'B': 'bg-blue-100 text-blue-700',
      'B-': 'bg-blue-100 text-blue-700',
      'C+': 'bg-yellow-100 text-yellow-700',
      'C': 'bg-yellow-100 text-yellow-700', 
      'C-': 'bg-yellow-100 text-yellow-700',
      'D+': 'bg-orange-100 text-orange-700',
      'D': 'bg-orange-100 text-orange-700',
      'D-': 'bg-orange-100 text-orange-700',
      'E': 'bg-red-100 text-red-700' 
    }
    return colors[grade] || 'bg-gray-100 text-gray-700'
  }

  const attRate = attendance.length > 0 
    ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100) 
    : 0

  return (
    <div ref={ref} className="report-card-print bg-white p-8 max-w-4xl mx-auto border-2 border-gray-300">
      {/* Header */}
      <div className="text-center border-b-2 border-blue-900 pb-4 mb-6">
        <School size={48} className="mx-auto mb-2 text-blue-900" />
        <h1 className="text-3xl font-bold text-blue-900">{schoolProfile.name.toUpperCase()}</h1>
        <p className="text-gray-700 font-medium">{schoolProfile.motto}</p>
        <p className="text-sm text-gray-600">{schoolProfile.address} | {schoolProfile.phone}</p>
        <p className="text-sm text-gray-600">{schoolProfile.type}</p>
        <h2 className="mt-3 text-xl font-bold text-blue-900">END TERM REPORT CARD</h2>
      </div>

      {/* Student Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded">
        <div>
          <p className="text-sm text-gray-600">Student Name</p>
          <p className="font-bold text-lg">{student.full_name}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Form / Stream</p>
          <p className="font-bold text-lg">{student.class_grade}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Academic Term</p>
          <p className="font-bold text-lg">Term {term}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Attendance Rate</p>
          <p className="font-bold text-lg">{attRate}%</p>
        </div>
      </div>

      {/* Academic Performance */}
      <h2 className="text-xl font-bold mb-4 text-blue-900">Academic Performance</h2>
      <table className="w-full border-2 border-blue-900 mb-6">
        <thead className="bg-blue-900 text-white">
          <tr>
            <th className="p-3 border border-blue-900">Subject</th>
            <th className="p-3 border border-blue-900">Score</th>
            <th className="p-3 border border-blue-900">Grade</th>
            <th className="p-3 border border-blue-900">Points</th>
            <th className="p-3 border border-blue-900">Remarks</th>
          </tr>
        </thead>
        <tbody>
          {grades.map((g, index) => (
            <tr key={g.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="p-3 border border-blue-900">{g.subjects?.name}</td>
              <td className="p-3 border border-blue-900 text-center">{g.score}%</td>
              <td className="p-3 border border-blue-900 text-center">
                <span className={`px-3 py-1 rounded font-bold ${getGradeColor(g.grade)}`}>
                  {g.grade}
                </span>
              </td>
              <td className="p-3 border border-blue-900 text-center">{gradePoints[g.grade] || '-'}</td>
              <td className="p-3 border border-blue-900 text-center">
                {getGradeRemark(g.grade)}
              </td>
            </tr>
          ))}
          {grades.length === 0 && (
            <tr>
              <td colSpan="5" className="p-4 text-center text-gray-500">No grades recorded</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Attendance Summary */}
      <h2 className="text-xl font-bold mb-4 text-blue-900">Attendance Summary</h2>
      <table className="w-full border-2 border-blue-900 mb-6">
        <thead className="bg-blue-900 text-white">
          <tr>
            <th className="p-3 border border-blue-900">Present</th>
            <th className="p-3 border border-blue-900">Absent</th>
            <th className="p-3 border border-blue-900">Late</th>
            <th className="p-3 border border-blue-900">Total Days</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-3 border border-blue-900 text-center text-green-600 font-bold">
              {attendance.filter(a => a.status === 'present').length}
            </td>
            <td className="p-3 border border-blue-900 text-center text-red-600 font-bold">
              {attendance.filter(a => a.status === 'absent').length}
            </td>
            <td className="p-3 border border-blue-900 text-center text-yellow-600 font-bold">
              {attendance.filter(a => a.status === 'late').length}
            </td>
            <td className="p-3 border border-blue-900 text-center font-bold">
              {attendance.length}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t-2 border-blue-900 flex justify-between">
        <div>
          <p className="font-bold">Class Teacher</p>
          <p className="mt-8">_________________</p>
        </div>
        <div>
          <p className="font-bold">Principal</p>
          <p className="mt-8">_________________</p>
        </div>
        <div>
          <p className="font-bold">Date</p>
          <p className="mt-8">{new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  )
})

export default ReportCard
