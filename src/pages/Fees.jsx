import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Wallet, CheckCircle, AlertCircle } from 'lucide-react'
import { feeSettings, formatCurrency, paymentMethods } from '../utils/schoolConfig'

export default function Fees() {
  const [students, setStudents] = useState([])
  const [payments, setPayments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [newPayment, setNewPayment] = useState({ 
    student_id: '', 
    amount_paid: '', 
    payment_method: 'mpesa', 
    reference_number: '',
    term: '1',
    year: new Date().getFullYear()
  })
  const [stats, setStats] = useState({ total: 0, collected: 0, outstanding: 0 })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [studentsData, paymentsData] = await Promise.all([
      supabase.from('students').select('*'),
      supabase.from('fee_payments').select('*, students(full_name, class_grade)')
    ])

    if (studentsData.data) setStudents(studentsData.data)
    if (paymentsData.data) {
      setPayments(paymentsData.data)
      calculateStats(paymentsData.data, studentsData.data)
    }
  }

  const calculateStats = (paymentsData, studentsData) => {
    const collected = paymentsData.reduce((sum, p) => sum + parseFloat(p.amount_paid), 0)
    const totalExpected = studentsData.length * feeSettings.expectedPerTerm
    setStats({
      total: totalExpected,
      collected: collected,
      outstanding: totalExpected - collected
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('fee_payments').insert([newPayment])
    
    if (error) alert(error.message)
    else {
      fetchData()
      setShowForm(false)
      setNewPayment({ student_id: '', amount_paid: '', payment_method: 'mpesa', reference_number: '', term: '1', year: new Date().getFullYear() })
    }
  }

  const getPaymentStatus = (studentId) => {
    const studentPayments = payments.filter(p => p.student_id === studentId)
    const totalPaid = studentPayments.reduce((sum, p) => sum + parseFloat(p.amount_paid), 0)
    return totalPaid >= feeSettings.expectedPerTerm ? 'paid' : 'partial'
  }

  const getPaymentMethodLabel = (value) =>
    paymentMethods.find((method) => method.value === value)?.label || value

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Fee Management</h1>
          <p className="text-gray-500 mt-1">Track school fees, M-Pesa receipts, bursaries, and balances</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-green-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-green-700 transition"
        >
          <Plus size={20} /> Record Payment
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <p className="text-gray-500 text-sm">Total Expected</p>
          <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.total)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <p className="text-gray-500 text-sm">Collected</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.collected)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <p className="text-gray-500 text-sm">Outstanding</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.outstanding)}</p>
        </div>
      </div>

      {/* Payment Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-green-600">
          <h3 className="text-lg font-bold mb-4 text-gray-800">Record Fee Payment</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newPayment.student_id}
              onChange={(e) => setNewPayment({...newPayment, student_id: e.target.value})}
              required
            >
              <option value="">Select Student</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
            <input 
              type="number" 
              placeholder="Amount Paid" 
              className="p-3 border border-gray-300 rounded"
              value={newPayment.amount_paid}
              onChange={(e) => setNewPayment({...newPayment, amount_paid: e.target.value})}
              required
            />
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newPayment.payment_method}
              onChange={(e) => setNewPayment({...newPayment, payment_method: e.target.value})}
            >
              {paymentMethods.map((method) => (
                <option key={method.value} value={method.value}>{method.label}</option>
              ))}
            </select>
            <input 
              placeholder="M-Pesa code, bank slip, or receipt no." 
              className="p-3 border border-gray-300 rounded"
              value={newPayment.reference_number}
              onChange={(e) => setNewPayment({...newPayment, reference_number: e.target.value})}
            />
            <select 
              className="p-3 border border-gray-300 rounded"
              value={newPayment.term}
              onChange={(e) => setNewPayment({...newPayment, term: e.target.value})}
            >
              <option value="1">Term 1</option>
              <option value="2">Term 2</option>
              <option value="3">Term 3</option>
            </select>
            <button type="submit" className="bg-green-600 text-white p-3 rounded hover:bg-green-700 transition">
              Save Payment
            </button>
          </form>
        </div>
      )}

      {/* Payments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold">Student</th>
              <th className="p-4 font-semibold">Class</th>
              <th className="p-4 font-semibold">Amount Paid</th>
              <th className="p-4 font-semibold">Method</th>
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-4">{p.students?.full_name}</td>
                <td className="p-4">{p.students?.class_grade}</td>
                <td className="p-4 font-bold text-green-600">{formatCurrency(p.amount_paid)}</td>
                <td className="p-4">{getPaymentMethodLabel(p.payment_method)}</td>
                <td className="p-4">{new Date(p.payment_date).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 w-fit
                    ${getPaymentStatus(p.student_id) === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {getPaymentStatus(p.student_id) === 'paid' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                    {getPaymentStatus(p.student_id) === 'paid' ? 'Paid' : 'Partial'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <Wallet size={48} className="mx-auto mb-2" />
            <p>No payments recorded yet.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}
