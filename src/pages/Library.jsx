import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import Layout from '../components/Layout'
import { Plus, Trash2, Book, User, Calendar, Search } from 'lucide-react'

export default function Library() {
  const [books, setBooks] = useState([])
  const [issues, setIssues] = useState([])
  const [students, setStudents] = useState([])
  const [showBookForm, setShowBookForm] = useState(false)
  const [showIssueForm, setShowIssueForm] = useState(false)
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '' })
  const [newIssue, setNewIssue] = useState({ book_id: '', student_id: '', due_date: '' })
  const [activeTab, setActiveTab] = useState('books')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const [booksRes, issuesRes, studentsRes] = await Promise.all([
      supabase.from('library_books').select('*').order('title'),
      supabase.from('book_issues').select('*, library_books(title), students(full_name)').order('created_at', { ascending: false }),
      supabase.from('students').select('*').order('full_name')
    ])
    if (booksRes.data) setBooks(booksRes.data)
    if (issuesRes.data) setIssues(issuesRes.data)
    if (studentsRes.data) setStudents(studentsRes.data)
  }

  const handleAddBook = async (e) => {
    e.preventDefault()
    const { error } = await supabase.from('library_books').insert([{ ...newBook, quantity: 1, available: 1 }])
    if (error) alert(error.message)
    else {
      fetchData()
      setShowBookForm(false)
      setNewBook({ title: '', author: '', isbn: '', category: '' })
    }
  }

  const handleIssueBook = async (e) => {
    e.preventDefault()
    const dueDate = newIssue.due_date || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const { error } = await supabase.from('book_issues').insert([{ ...newIssue, due_date: dueDate }])
    if (error) alert(error.message)
    else {
      // Decrease available count
      const book = books.find(b => b.id === parseInt(newIssue.book_id))
      if (book) {
        await supabase.from('library_books').update({ available: book.available - 1 }).eq('id', book.id)
      }
      fetchData()
      setShowIssueForm(false)
      setNewIssue({ book_id: '', student_id: '', due_date: '' })
    }
  }

  const handleReturn = async (issue) => {
    if(confirm('Confirm return?')) {
      await supabase.from('book_issues').update({ status: 'returned', return_date: new Date().toISOString().split('T')[0] }).eq('id', issue.id)
      // Increase available count
      await supabase.from('library_books').update({ available: issue.library_books.available + 1 }).eq('id', issue.book_id)
      fetchData()
    }
  }

  const handleDeleteBook = async (id) => {
    if(confirm('Delete this book?')) {
      await supabase.from('library_books').delete().eq('id', id)
      fetchData()
    }
  }

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.isbn?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const availableBooks = books.filter(b => b.available > 0)

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Library</h1>
          <p className="text-gray-500 mt-1">Manage books and issue records</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('books')}
            className={`px-4 py-2 rounded ${activeTab === 'books' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            <Book size={20} className="inline mr-2" /> Books
          </button>
          <button 
            onClick={() => setActiveTab('issues')}
            className={`px-4 py-2 rounded ${activeTab === 'issues' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            <User size={20} className="inline mr-2" /> Issues
          </button>
        </div>
      </div>

      {activeTab === 'books' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <div className="relative flex-1 max-w-md">
              <Search size={20} className="absolute left-3 top-3 text-gray-400" />
              <input 
                type="text"
                placeholder="Search books..."
                className="w-full pl-10 p-3 border border-gray-300 rounded"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowBookForm(!showBookForm)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
            >
              <Plus size={20} /> Add Book
            </button>
          </div>

          {showBookForm && (
            <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-l-4 border-green-600">
              <h3 className="text-lg font-bold mb-4">Add New Book</h3>
              <form onSubmit={handleAddBook} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <input placeholder="Title" className="p-3 border rounded" value={newBook.title} onChange={(e) => setNewBook({...newBook, title: e.target.value})} required />
                <input placeholder="Author" className="p-3 border rounded" value={newBook.author} onChange={(e) => setNewBook({...newBook, author: e.target.value})} />
                <input placeholder="ISBN" className="p-3 border rounded" value={newBook.isbn} onChange={(e) => setNewBook({...newBook, isbn: e.target.value})} />
                <input placeholder="Category" className="p-3 border rounded" value={newBook.category} onChange={(e) => setNewBook({...newBook, category: e.target.value})} />
                <button type="submit" className="bg-green-600 text-white p-3 rounded">Save Book</button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left">Title</th>
                  <th className="p-4 text-left">Author</th>
                  <th className="p-4 text-left">ISBN</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Available</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map(book => (
                  <tr key={book.id} className="border-b">
                    <td className="p-4 font-medium">{book.title}</td>
                    <td className="p-4">{book.author}</td>
                    <td className="p-4 text-gray-500">{book.isbn}</td>
                    <td className="p-4">{book.category}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${book.available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {book.available} / {book.quantity}
                      </span>
                    </td>
                    <td className="p-4">
                      <button onClick={() => handleDeleteBook(book.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'issues' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={() => setShowIssueForm(!showIssueForm)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
            >
              <Plus size={20} /> Issue Book
            </button>
          </div>

          {showIssueForm && (
            <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-l-4 border-purple-600">
              <h3 className="text-lg font-bold mb-4">Issue Book to Student</h3>
              <form onSubmit={handleIssueBook} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select className="p-3 border rounded" value={newIssue.book_id} onChange={(e) => setNewIssue({...newIssue, book_id: e.target.value})} required>
                  <option value="">Select Book</option>
                  {availableBooks.map(b => <option key={b.id} value={b.id}>{b.title} ({b.available} available)</option>)}
                </select>
                <select className="p-3 border rounded" value={newIssue.student_id} onChange={(e) => setNewIssue({...newIssue, student_id: e.target.value})} required>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
                </select>
                <input type="date" className="p-3 border rounded" value={newIssue.due_date} onChange={(e) => setNewIssue({...newIssue, due_date: e.target.value})} />
                <button type="submit" className="bg-purple-600 text-white p-3 rounded">Issue</button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left">Book</th>
                  <th className="p-4 text-left">Student</th>
                  <th className="p-4 text-left">Issue Date</th>
                  <th className="p-4 text-left">Due Date</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map(issue => (
                  <tr key={issue.id} className="border-b">
                    <td className="p-4 font-medium">{issue.library_books?.title}</td>
                    <td className="p-4">{issue.students?.full_name}</td>
                    <td className="p-4">{new Date(issue.issue_date).toLocaleDateString()}</td>
                    <td className="p-4">{new Date(issue.due_date).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        issue.status === 'returned' ? 'bg-green-100 text-green-700' : 
                        new Date(issue.due_date) < new Date() ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {issue.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {issue.status === 'issued' && (
                        <button onClick={() => handleReturn(issue)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  )
}
