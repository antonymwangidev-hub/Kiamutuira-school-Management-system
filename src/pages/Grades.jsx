import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Plus,
  Printer,
  Save,
  Search,
  Settings2,
  Trash2,
  Upload,
  Users,
} from 'lucide-react'
import { classes, getGradeRemark, getKenyanGrade, gradePoints } from '../utils/schoolConfig'

/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

const tabs = [
  { id: 'entry', label: 'Score Entry', icon: ClipboardList },
  { id: 'analysis', label: 'Analysis', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'setup', label: 'Setup', icon: Settings2 },
]

const examTypes = ['Opener', 'CAT 1', 'CAT 2', 'Mid Term', 'End Term', 'Mock', 'Trial']

export default function Grades() {
  const [students, setStudents] = useState([])
  const [subjects, setSubjects] = useState([])
  const [exams, setExams] = useState([])
  const [grades, setGrades] = useState([])
  const [activeTab, setActiveTab] = useState('entry')
  const [selectedClass, setSelectedClass] = useState(classes[0] || '')
  const [selectedSubject, setSelectedSubject] = useState('')
  const [selectedExam, setSelectedExam] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [marks, setMarks] = useState({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [newExam, setNewExam] = useState({ name: '', term: '1', year: new Date().getFullYear() })
  const [newSubject, setNewSubject] = useState({ name: '' })
  const fileInputRef = useRef(null)

  const getMarksFor = (gradeRows, subjectId, examId) => {
    const existingMarks = {}

    gradeRows
      .filter((grade) => grade.subject_id === subjectId && grade.exam_id === examId)
      .forEach((grade) => {
        existingMarks[grade.student_id] = grade.score
      })

    return existingMarks
  }

  const fetchData = async () => {
    const [studentsData, subjectsData, examsData, gradesData] = await Promise.all([
      supabase.from('students').select('*').order('full_name'),
      supabase.from('subjects').select('*').order('name'),
      supabase.from('exams').select('*').order('year', { ascending: false }).order('term', { ascending: false }),
      supabase
        .from('grades')
        .select('*, students(full_name, class_grade), subjects(name), exams(name, term, year)')
        .order('created_at', { ascending: false }),
    ])

    if (studentsData.data) setStudents(studentsData.data)
    if (subjectsData.data) setSubjects(subjectsData.data)
    if (examsData.data) setExams(examsData.data)
    if (gradesData.data) setGrades(gradesData.data)

    const nextSubject = selectedSubject || subjectsData.data?.[0]?.id || ''
    const nextExam = selectedExam || examsData.data?.[0]?.id || ''

    if (!selectedSubject && nextSubject) setSelectedSubject(nextSubject)
    if (!selectedExam && nextExam) setSelectedExam(nextExam)
    if (gradesData.data) setMarks(getMarksFor(gradesData.data, nextSubject, nextExam))
  }

  useEffect(() => {
    fetchData()
  }, [])

  const selectedSubjectName = subjects.find((subject) => subject.id === selectedSubject)?.name || 'Subject'
  const selectedExamRecord = exams.find((exam) => exam.id === selectedExam)
  const selectedExamName = selectedExamRecord
    ? `${selectedExamRecord.name} Term ${selectedExamRecord.term} ${selectedExamRecord.year}`
    : 'Exam'

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const classMatch = selectedClass ? student.class_grade === selectedClass : true
      const searchMatch = student.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      return classMatch && searchMatch
    })
  }, [students, selectedClass, searchTerm])

  const gradeLookup = useMemo(() => {
    const lookup = {}

    grades.forEach((grade) => {
      lookup[`${grade.student_id}-${grade.subject_id}-${grade.exam_id}`] = grade
    })

    return lookup
  }, [grades])

  const classGrades = useMemo(() => {
    return grades.filter((grade) => {
      const studentClass = grade.students?.class_grade
      const classMatch = selectedClass ? studentClass === selectedClass : true
      const examMatch = selectedExam ? grade.exam_id === selectedExam : true
      return classMatch && examMatch
    })
  }, [grades, selectedClass, selectedExam])

  const subjectSummary = useMemo(() => {
    return subjects.map((subject) => {
      const subjectGrades = classGrades.filter((grade) => grade.subject_id === subject.id)
      const total = subjectGrades.reduce((sum, grade) => sum + Number(grade.score || 0), 0)
      const average = subjectGrades.length ? total / subjectGrades.length : 0
      const passCount = subjectGrades.filter((grade) => Number(grade.score) >= 50).length

      return {
        id: subject.id,
        name: subject.name,
        entries: subjectGrades.length,
        average,
        passRate: subjectGrades.length ? Math.round((passCount / subjectGrades.length) * 100) : 0,
      }
    })
  }, [classGrades, subjects])

  const studentReports = useMemo(() => {
    return filteredStudents.map((student) => {
      const entries = classGrades.filter((grade) => grade.student_id === student.id)
      const total = entries.reduce((sum, grade) => sum + Number(grade.score || 0), 0)
      const points = entries.reduce((sum, grade) => sum + Number(gradePoints[grade.grade] || 0), 0)
      const average = entries.length ? total / entries.length : 0

      return {
        student,
        entries,
        total,
        average,
        points,
        meanGrade: entries.length ? getKenyanGrade(average) : '-',
      }
    }).sort((a, b) => b.average - a.average)
  }, [classGrades, filteredStudents])

  const stats = useMemo(() => {
    const possibleEntries = filteredStudents.length * subjects.length
    const capturedEntries = classGrades.length
    const average = capturedEntries
      ? classGrades.reduce((sum, grade) => sum + Number(grade.score || 0), 0) / capturedEntries
      : 0
    const topStudent = studentReports[0]

    return {
      students: filteredStudents.length,
      subjects: subjects.length,
      capturedEntries,
      possibleEntries,
      completion: possibleEntries ? Math.round((capturedEntries / possibleEntries) * 100) : 0,
      average,
      topStudent,
    }
  }, [classGrades, filteredStudents.length, studentReports, subjects.length])

  const handleMarkChange = (studentId, value) => {
    if (value === '' || (/^\d{0,3}$/.test(value) && Number(value) <= 100)) {
      setMarks((current) => ({ ...current, [studentId]: value }))
    }
  }

  const handleSubjectChange = (subjectId) => {
    setSelectedSubject(subjectId)
    setMarks(getMarksFor(grades, subjectId, selectedExam))
  }

  const handleExamChange = (examId) => {
    setSelectedExam(examId)
    setMarks(getMarksFor(grades, selectedSubject, examId))
  }

  const handleSaveMarks = async () => {
    if (!selectedSubject || !selectedExam) {
      setMessage('Choose an exam and subject before saving scores.')
      return
    }

    const rows = filteredStudents
      .map((student) => {
        const rawScore = marks[student.id]
        if (rawScore === '' || rawScore === undefined || rawScore === null) return null

        const score = Number(rawScore)
        const grade = getKenyanGrade(score)
        const existing = gradeLookup[`${student.id}-${selectedSubject}-${selectedExam}`]

        return {
          id: existing?.id,
          student_id: student.id,
          subject_id: selectedSubject,
          exam_id: selectedExam,
          score,
          grade,
        }
      })
      .filter(Boolean)

    if (rows.length === 0) {
      setMessage('Enter at least one score to save.')
      return
    }

    setSaving(true)
    setMessage('')

    const inserts = rows
      .filter((row) => !row.id)
      .map((row) => ({
        student_id: row.student_id,
        subject_id: row.subject_id,
        exam_id: row.exam_id,
        score: row.score,
        grade: row.grade,
      }))
    const updates = rows.filter((row) => row.id)

    const updateResults = await Promise.all(
      updates.map((row) =>
        supabase
          .from('grades')
          .update({ score: row.score, grade: row.grade })
          .eq('id', row.id)
      )
    )
    const updateError = updateResults.find((result) => result.error)?.error
    const insertResult = inserts.length ? await supabase.from('grades').insert(inserts) : { error: null }

    setSaving(false)

    if (updateError || insertResult.error) {
      setMessage(updateError?.message || insertResult.error.message)
      return
    }

    setMessage(`${rows.length} score${rows.length === 1 ? '' : 's'} saved for ${selectedClass}.`)
    fetchData()
  }

  const handleExportCsv = () => {
    const rows = [
      ['Position', 'Student', 'Class', 'Subjects', 'Total', 'Average', 'Mean Grade', 'Points'],
      ...studentReports.map((report, index) => [
        index + 1,
        report.student.full_name,
        report.student.class_grade,
        report.entries.length,
        report.total.toFixed(0),
        report.average.toFixed(1),
        report.meanGrade,
        report.points,
      ]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')

    link.href = URL.createObjectURL(blob)
    link.download = `${selectedClass}-${selectedExamName}-scores.csv`.replaceAll(' ', '-')
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const handleImportCsv = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const importedMarks = {}
      const rows = String(reader.result || '').split(/\r?\n/).filter(Boolean)

      rows.forEach((row) => {
        const [name, score] = row.split(',').map((value) => value.replaceAll('"', '').trim())
        const student = filteredStudents.find((entry) => entry.full_name.toLowerCase() === name.toLowerCase())

        if (student && score !== '' && !Number.isNaN(Number(score)) && Number(score) >= 0 && Number(score) <= 100) {
          importedMarks[student.id] = Number(score)
        }
      })

      setMarks((current) => ({ ...current, ...importedMarks }))
      setMessage(`${Object.keys(importedMarks).length} imported score${Object.keys(importedMarks).length === 1 ? '' : 's'} loaded as drafts.`)
      event.target.value = ''
    }
    reader.readAsText(file)
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this score?')) {
      await supabase.from('grades').delete().eq('id', id)
      fetchData()
    }
  }

  const handleCreateExam = async (event) => {
    event.preventDefault()

    const { error } = await supabase.from('exams').insert([newExam])
    if (error) {
      setMessage(error.message)
      return
    }

    setNewExam({ name: '', term: '1', year: new Date().getFullYear() })
    setMessage('Exam created successfully.')
    fetchData()
  }

  const handleCreateSubject = async (event) => {
    event.preventDefault()

    const { error } = await supabase.from('subjects').insert([{ name: newSubject.name }])
    if (error) {
      setMessage(error.message)
      return
    }

    setNewSubject({ name: '' })
    setMessage('Subject created successfully.')
    fetchData()
  }

  const getGradeColor = (grade) => {
    const colors = {
      A: 'text-emerald-700 bg-emerald-100',
      'A-': 'text-emerald-700 bg-emerald-100',
      'B+': 'text-blue-700 bg-blue-100',
      B: 'text-blue-700 bg-blue-100',
      'B-': 'text-blue-700 bg-blue-100',
      'C+': 'text-amber-700 bg-amber-100',
      C: 'text-amber-700 bg-amber-100',
      'C-': 'text-amber-700 bg-amber-100',
      'D+': 'text-orange-700 bg-orange-100',
      D: 'text-orange-700 bg-orange-100',
      'D-': 'text-orange-700 bg-orange-100',
      E: 'text-red-700 bg-red-100',
    }
    return colors[grade] || 'text-gray-600 bg-gray-100'
  }

  return (
    <Layout>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Exam Office</p>
          <h1 className="text-3xl font-bold text-gray-800">Scores & Gradebook</h1>
          <p className="mt-1 text-gray-500">
            Capture marks, monitor completion, analyze performance, and prepare reports from one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleImportCsv} />
          <ActionButton icon={Upload} label="Import CSV" tone="light" onClick={() => fileInputRef.current?.click()} />
          <ActionButton icon={Download} label="Export" tone="light" onClick={handleExportCsv} />
          <ActionButton icon={Printer} label="Print" tone="primary" onClick={() => window.print()} />
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard label="Learners" value={stats.students} icon={Users} color="border-blue-500" />
        <MetricCard label="Subjects" value={stats.subjects} icon={BookOpen} color="border-emerald-500" />
        <MetricCard label="Captured Scores" value={stats.capturedEntries} icon={ClipboardList} color="border-amber-500" />
        <MetricCard label="Completion" value={`${stats.completion}%`} icon={CheckCircle2} color="border-purple-500" />
      </div>

      <div className="mb-6 rounded-lg bg-white p-4 shadow-md">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          <select
            className="rounded border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedClass}
            onChange={(event) => setSelectedClass(event.target.value)}
          >
            {classes.map((className) => (
              <option key={className} value={className}>{className}</option>
            ))}
          </select>
          <select
            className="rounded border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedExam}
            onChange={(event) => handleExamChange(event.target.value)}
          >
            <option value="">Select Exam</option>
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>{exam.name} - Term {exam.term} ({exam.year})</option>
            ))}
          </select>
          <select
            className="rounded border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedSubject}
            onChange={(event) => handleSubjectChange(event.target.value)}
          >
            <option value="">Select Subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>
          <div className="relative lg:col-span-2">
            <Search size={18} className="absolute left-3 top-3.5 text-gray-400" />
            <input
              className="w-full rounded border border-gray-300 p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search learner..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded px-4 py-2 font-medium transition ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-white text-gray-700 shadow-sm hover:bg-blue-50'
              }`}
            >
              <Icon size={18} /> {tab.label}
            </button>
          )
        })}
      </div>

      {message && (
        <div className={`mb-6 rounded border px-4 py-3 ${
          message.toLowerCase().includes('success') || message.toLowerCase().includes('saved')
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-amber-200 bg-amber-50 text-amber-700'
        }`}>
          {message}
        </div>
      )}

      {activeTab === 'entry' && (
        <ScoreEntry
          filteredStudents={filteredStudents}
          getGradeColor={getGradeColor}
          gradeLookup={gradeLookup}
          handleDelete={handleDelete}
          handleMarkChange={handleMarkChange}
          handleSaveMarks={handleSaveMarks}
          marks={marks}
          saving={saving}
          selectedClass={selectedClass}
          selectedExam={selectedExam}
          selectedExamName={selectedExamName}
          selectedSubject={selectedSubject}
          selectedSubjectName={selectedSubjectName}
        />
      )}

      {activeTab === 'analysis' && (
        <Analysis
          getGradeColor={getGradeColor}
          selectedClass={selectedClass}
          selectedExamName={selectedExamName}
          stats={stats}
          studentReports={studentReports}
          subjectSummary={subjectSummary}
        />
      )}

      {activeTab === 'reports' && (
        <Reports
          getGradeColor={getGradeColor}
          handleExportCsv={handleExportCsv}
          selectedClass={selectedClass}
          selectedExamName={selectedExamName}
          studentReports={studentReports}
        />
      )}

      {activeTab === 'setup' && (
        <Setup
          examTypes={examTypes}
          exams={exams}
          handleCreateExam={handleCreateExam}
          handleCreateSubject={handleCreateSubject}
          newExam={newExam}
          newSubject={newSubject}
          setNewExam={setNewExam}
          setNewSubject={setNewSubject}
          subjects={subjects}
        />
      )}
    </Layout>
  )
}

function ScoreEntry({
  filteredStudents,
  getGradeColor,
  gradeLookup,
  handleDelete,
  handleMarkChange,
  handleSaveMarks,
  marks,
  saving,
  selectedClass,
  selectedExam,
  selectedExamName,
  selectedSubject,
  selectedSubjectName,
}) {
  return (
    <div className="rounded-lg bg-white shadow-md">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Marksheet</h2>
          <p className="text-sm text-gray-500">{selectedClass} - {selectedSubjectName} - {selectedExamName}</p>
        </div>
        <button
          onClick={handleSaveMarks}
          disabled={saving || !selectedSubject || !selectedExam}
          className="flex items-center justify-center gap-2 rounded bg-green-600 px-5 py-3 font-medium text-white transition hover:bg-green-700 disabled:bg-gray-400"
        >
          <Save size={18} /> {saving ? 'Saving...' : 'Save Scores'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="p-4 font-semibold">No.</th>
              <th className="p-4 font-semibold">Learner</th>
              <th className="p-4 font-semibold">Score</th>
              <th className="p-4 font-semibold">Grade</th>
              <th className="p-4 font-semibold">Points</th>
              <th className="p-4 font-semibold">Remark</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student, index) => {
              const score = marks[student.id]
              const grade = score === '' || score === undefined ? '-' : getKenyanGrade(score)
              const existing = gradeLookup[`${student.id}-${selectedSubject}-${selectedExam}`]

              return (
                <tr key={student.id} className="border-b border-gray-100 hover:bg-blue-50/40">
                  <td className="p-4 text-gray-500">{index + 1}</td>
                  <td className="p-4">
                    <p className="font-semibold text-gray-800">{student.full_name}</p>
                    <p className="text-xs text-gray-500">{student.class_grade}</p>
                  </td>
                  <td className="p-4">
                    <input
                      className="w-24 rounded border border-gray-300 p-2 text-center font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      inputMode="numeric"
                      max="100"
                      min="0"
                      placeholder="-"
                      value={score ?? ''}
                      onChange={(event) => handleMarkChange(student.id, event.target.value)}
                    />
                  </td>
                  <td className="p-4">
                    <span className={`rounded-full px-3 py-1 text-sm font-bold ${getGradeColor(grade)}`}>
                      {grade}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-gray-700">{gradePoints[grade] || '-'}</td>
                  <td className="p-4 text-gray-600">{grade === '-' ? '-' : getGradeRemark(grade)}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      existing ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {existing ? 'Saved' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-4">
                    {existing ? (
                      <button
                        onClick={() => handleDelete(existing.id)}
                        className="rounded p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                        title="Delete score"
                      >
                        <Trash2 size={18} />
                      </button>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {filteredStudents.length === 0 && (
        <div className="p-8 text-center text-gray-500">No learners found for this class.</div>
      )}
    </div>
  )
}

function Analysis({ getGradeColor, selectedClass, selectedExamName, stats, studentReports, subjectSummary }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow-md">
          <p className="text-sm text-gray-500">Class Mean</p>
          <p className="mt-1 text-3xl font-bold text-gray-800">{stats.average.toFixed(1)}%</p>
          <p className="text-sm text-gray-500">{selectedClass} - {selectedExamName}</p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-md">
          <p className="text-sm text-gray-500">Mean Grade</p>
          <p className="mt-1 text-3xl font-bold text-gray-800">{stats.average ? getKenyanGrade(stats.average) : '-'}</p>
          <p className="text-sm text-gray-500">Based on saved scores</p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-md">
          <p className="text-sm text-gray-500">Leading Learner</p>
          <p className="mt-1 text-xl font-bold text-gray-800">{stats.topStudent?.student.full_name || '-'}</p>
          <p className="text-sm text-gray-500">{stats.topStudent ? `${stats.topStudent.average.toFixed(1)}% average` : 'No scores yet'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-md">
          <h2 className="mb-4 text-lg font-bold text-gray-800">Subject Performance</h2>
          <div className="space-y-4">
            {subjectSummary.map((subject) => (
              <div key={subject.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{subject.name}</span>
                  <span className="text-gray-500">{subject.average.toFixed(1)}% mean</span>
                </div>
                <div className="h-3 overflow-hidden rounded bg-gray-100">
                  <div className="h-full rounded bg-blue-600" style={{ width: `${Math.min(subject.average, 100)}%` }} />
                </div>
                <p className="mt-1 text-xs text-gray-500">{subject.entries} entries - {subject.passRate}% pass rate</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-white p-5 shadow-md">
          <h2 className="mb-4 text-lg font-bold text-gray-800">Top Learners</h2>
          <div className="space-y-3">
            {studentReports.slice(0, 8).map((report, index) => (
              <div key={report.student.id} className="flex items-center justify-between rounded border border-gray-100 p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded bg-blue-100 text-sm font-bold text-blue-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-gray-800">{report.student.full_name}</p>
                    <p className="text-xs text-gray-500">{report.entries.length} subjects captured</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">{report.average.toFixed(1)}%</p>
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${getGradeColor(report.meanGrade)}`}>
                    {report.meanGrade}
                  </span>
                </div>
              </div>
            ))}
            {studentReports.length === 0 && <p className="text-center text-gray-500">No scores to analyze yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Reports({ getGradeColor, handleExportCsv, selectedClass, selectedExamName, studentReports }) {
  return (
    <div className="rounded-lg bg-white shadow-md">
      <div className="flex flex-col gap-3 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Report Preparation</h2>
          <p className="text-sm text-gray-500">{selectedClass} - {selectedExamName}</p>
        </div>
        <div className="flex gap-2">
          <ActionButton icon={Download} label="Download Summary" tone="light" onClick={handleExportCsv} />
          <ActionButton icon={Printer} label="Print Reports" tone="primary" onClick={() => window.print()} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="p-4 font-semibold">Position</th>
              <th className="p-4 font-semibold">Learner</th>
              <th className="p-4 font-semibold">Subjects</th>
              <th className="p-4 font-semibold">Total Marks</th>
              <th className="p-4 font-semibold">Average</th>
              <th className="p-4 font-semibold">Mean Grade</th>
              <th className="p-4 font-semibold">Points</th>
              <th className="p-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {studentReports.map((report, index) => (
              <tr key={report.student.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-4 font-bold text-gray-700">{index + 1}</td>
                <td className="p-4">
                  <p className="font-semibold text-gray-800">{report.student.full_name}</p>
                  <p className="text-xs text-gray-500">{report.student.class_grade}</p>
                </td>
                <td className="p-4">{report.entries.length}</td>
                <td className="p-4 font-semibold">{report.total.toFixed(0)}</td>
                <td className="p-4 font-semibold">{report.average.toFixed(1)}%</td>
                <td className="p-4">
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${getGradeColor(report.meanGrade)}`}>
                    {report.meanGrade}
                  </span>
                </td>
                <td className="p-4">{report.points}</td>
                <td className="p-4">
                  <button className="rounded p-2 text-blue-600 transition hover:bg-blue-50" title="Print learner report">
                    <Printer size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {studentReports.length === 0 && (
        <div className="p-8 text-center text-gray-500">No saved scores available for reports.</div>
      )}
    </div>
  )
}

function Setup({
  examTypes,
  exams,
  handleCreateExam,
  handleCreateSubject,
  newExam,
  newSubject,
  setNewExam,
  setNewSubject,
  subjects,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-4 text-lg font-bold text-gray-800">Create Exam</h2>
        <form onSubmit={handleCreateExam} className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <select
            className="rounded border border-gray-300 p-3 md:col-span-2"
            value={newExam.name}
            onChange={(event) => setNewExam({ ...newExam, name: event.target.value })}
            required
          >
            <option value="">Exam Type</option>
            {examTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select
            className="rounded border border-gray-300 p-3"
            value={newExam.term}
            onChange={(event) => setNewExam({ ...newExam, term: event.target.value })}
            required
          >
            <option value="1">Term 1</option>
            <option value="2">Term 2</option>
            <option value="3">Term 3</option>
          </select>
          <input
            className="rounded border border-gray-300 p-3"
            min="2020"
            type="number"
            value={newExam.year}
            onChange={(event) => setNewExam({ ...newExam, year: event.target.value })}
            required
          />
          <button className="rounded bg-blue-600 p-3 font-medium text-white hover:bg-blue-700 md:col-span-4">
            <Plus size={18} className="mr-2 inline" /> Add Exam
          </button>
        </form>

        <div className="mt-6 space-y-2">
          {exams.slice(0, 8).map((exam) => (
            <div key={exam.id} className="flex items-center justify-between rounded border border-gray-100 p-3">
              <p className="font-medium text-gray-800">{exam.name}</p>
              <p className="text-sm text-gray-500">Term {exam.term} - {exam.year}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-4 text-lg font-bold text-gray-800">Create Subject</h2>
        <form onSubmit={handleCreateSubject} className="flex flex-col gap-4 md:flex-row">
          <input
            className="flex-1 rounded border border-gray-300 p-3"
            placeholder="Subject name"
            value={newSubject.name}
            onChange={(event) => setNewSubject({ name: event.target.value })}
            required
          />
          <button className="rounded bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700">
            <Plus size={18} className="mr-2 inline" /> Add Subject
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <span key={subject.id} className="rounded-full bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700">
              {subject.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function MetricCard({ color, icon: Icon, label, value }) {
  return (
    <div className={`rounded-lg border-l-4 bg-white p-4 shadow ${color}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <Icon size={28} className="text-gray-400" />
      </div>
    </div>
  )
}

function ActionButton({ icon: Icon, label, onClick, tone }) {
  const styles = tone === 'primary'
    ? 'bg-blue-600 text-white hover:bg-blue-700'
    : 'bg-white text-gray-700 shadow-sm hover:bg-gray-50'

  return (
    <button onClick={onClick} className={`flex items-center gap-2 rounded px-4 py-2 font-medium transition ${styles}`}>
      <Icon size={18} /> {label}
    </button>
  )
}
