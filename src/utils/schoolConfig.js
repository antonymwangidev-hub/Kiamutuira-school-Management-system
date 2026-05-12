export const schoolProfile = {
  name: 'Kiamutuira Secondary School',
  motto: 'In pursuit of excellence',
  address: 'P.O. Box 24, Kenya',
  phone: '+254 7XX XXX XXX',
  email: 'info@school.ac.ke',
  county: 'Kenya',
  type: 'Rural Day and Boarding Secondary School',
}

export const classes = [
  'Form 1 East',
  'Form 1 West',
  'Form 2 East',
  'Form 2 West',
  'Form 3 East',
  'Form 3 West',
  'Form 4 East',
  'Form 4 West',
]

export const commonSubjects = [
  'English',
  'Kiswahili',
  'Mathematics',
  'Biology',
  'Chemistry',
  'Physics',
  'History and Government',
  'Geography',
  'CRE',
  'Agriculture',
  'Business Studies',
  'Computer Studies',
]

export const feeSettings = {
  currency: 'KES',
  expectedPerTerm: 18000,
}

export const paymentMethods = [
  { value: 'mpesa', label: 'M-Pesa PayBill' },
  { value: 'cash', label: 'Cash at Bursar Office' },
  { value: 'bank', label: 'Bank Deposit' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'bursary', label: 'Bursary / NG-CDF' },
  { value: 'waiver', label: 'School Fee Waiver' },
]

export const noticeCategories = {
  general: 'General',
  academic: 'Academic',
  exam: 'Exams / CATs',
  fees: 'Fees',
  meeting: 'Parent Meeting',
  boarding: 'Boarding',
  urgent: 'Urgent',
}

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: feeSettings.currency,
    maximumFractionDigits: 0,
  }).format(Number(amount || 0))

export const getKenyanGrade = (score) => {
  const mark = Number(score)

  if (mark >= 80) return 'A'
  if (mark >= 75) return 'A-'
  if (mark >= 70) return 'B+'
  if (mark >= 65) return 'B'
  if (mark >= 60) return 'B-'
  if (mark >= 55) return 'C+'
  if (mark >= 50) return 'C'
  if (mark >= 45) return 'C-'
  if (mark >= 40) return 'D+'
  if (mark >= 35) return 'D'
  if (mark >= 30) return 'D-'
  return 'E'
}

export const gradePoints = {
  A: 12,
  'A-': 11,
  'B+': 10,
  B: 9,
  'B-': 8,
  'C+': 7,
  C: 6,
  'C-': 5,
  'D+': 4,
  D: 3,
  'D-': 2,
  E: 1,
}

export const getGradeRemark = (grade) => {
  if (['A', 'A-'].includes(grade)) return 'Excellent'
  if (['B+', 'B', 'B-'].includes(grade)) return 'Very Good'
  if (['C+', 'C'].includes(grade)) return 'Good'
  if (['C-', 'D+'].includes(grade)) return 'Fair'
  if (['D', 'D-'].includes(grade)) return 'Improve'
  return 'Needs Support'
}
