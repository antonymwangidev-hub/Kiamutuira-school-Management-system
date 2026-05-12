import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { supabase } from '../utils/supabaseClient'
import { roleLabels, ROLES } from '../utils/roles'
import { Plus, Save } from 'lucide-react'

const assignableRoles = [
  ROLES.ADMIN,
  ROLES.PRINCIPAL,
  ROLES.SECRETARY,
  ROLES.TEACHER,
  ROLES.EXAM_OFFICER,
  ROLES.BURSAR,
  ROLES.LIBRARIAN,
  ROLES.PARENT,
]

const getEdgeFunctionErrorMessage = async (error, data, functionName) => {
  if (data?.error) return data.error
  if (!error) return ''

  if (error.message === 'Failed to send a request to the Edge Function') {
    return `Could not reach the ${functionName} Edge Function. Deploy it to Supabase and confirm the function secrets are set.`
  }

  if (error.context instanceof Response) {
    const status = error.context.status

    try {
      const body = await error.context.clone().json()
      if (body?.error) return body.error
    } catch {
      const body = await error.context.clone().text()
      if (body) return `Edge Function returned ${status}: ${body}`
    }

    return `Edge Function returned ${status}. Check the ${functionName} function logs in Supabase.`
  }

  return error.message
}

export default function UsersRoles() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [newUser, setNewUser] = useState({ email: '', password: '', role: ROLES.TEACHER })

  const fetchUsers = async () => {
    const { data, error } = await supabase.functions.invoke('list-users')
    const fetchError = await getEdgeFunctionErrorMessage(error, data, 'list-users')

    if (fetchError) setMessage(fetchError)
    else setUsers(data?.users || [])
  }

  useEffect(() => {
    let isMounted = true

    supabase.functions.invoke('list-users').then(async ({ data, error }) => {
      if (!isMounted) return

      const fetchError = await getEdgeFunctionErrorMessage(error, data, 'list-users')
      if (fetchError) setMessage(fetchError)
      else setUsers(data?.users || [])
    })

    return () => {
      isMounted = false
    }
  }, [])

  const handleRoleChange = async (id, role) => {
    setMessage('')
    setLoading(true)
    const selectedUser = users.find((user) => user.id === id)
    const { data, error } = await supabase.functions.invoke('set-user-role', {
      body: {
        id,
        email: selectedUser?.email,
        role,
      },
    })

    const saveError = await getEdgeFunctionErrorMessage(error, data, 'set-user-role')

    if (saveError) {
      setMessage(saveError)
    } else {
      setMessage('Role saved successfully.')
      await fetchUsers()
    }

    setLoading(false)
  }

  const handleCreateProfile = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { data, error } = await supabase.functions.invoke('create-user', {
      body: {
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
      },
    })

    const createError = await getEdgeFunctionErrorMessage(error, data, 'create-user')

    if (createError) {
      setMessage(createError)
    } else {
      setNewUser({ email: '', password: '', role: ROLES.TEACHER })
      setShowForm(false)
      setMessage('User created successfully.')
      await fetchUsers()
    }

    setLoading(false)
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Users & Roles</h1>
          <p className="text-gray-500 mt-1">Assign staff and parent access to the correct dashboard.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus size={20} /> Add User
        </button>
      </div>

      {message && (
        <div className="mb-6 rounded border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          {message}
        </div>
      )}

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-blue-600">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Create User</h2>
          <form onSubmit={handleCreateProfile} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="email"
              placeholder="Email"
              autoComplete="email"
              className="p-3 border border-gray-300 rounded"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Temporary password"
              autoComplete="new-password"
              minLength={8}
              className="p-3 border border-gray-300 rounded"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              required
            />
            <select
              className="p-3 border border-gray-300 rounded"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              {assignableRoles.map((role) => (
                <option key={role} value={role}>{roleLabels[role]}</option>
              ))}
            </select>
            <button disabled={loading} type="submit" className="bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:bg-gray-400">
              Create User
            </button>
          </form>
          <p className="mt-3 text-sm text-gray-500">
            The browser sends this request to a Supabase Edge Function. The service role key stays on the server.
          </p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-700">Email</th>
              <th className="p-4 font-semibold text-gray-700">User ID</th>
              <th className="p-4 font-semibold text-gray-700">Role</th>
              <th className="p-4 font-semibold text-gray-700">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-100">
                <td className="p-4 font-medium text-gray-800">
                  <div>{user.email}</div>
                  {!user.hasProfile && (
                    <div className="mt-1 text-xs text-amber-700">Needs role assignment</div>
                  )}
                </td>
                <td className="p-4 text-sm text-gray-500">{user.id}</td>
                <td className="p-4">
                  <select
                    className="p-2 border border-gray-300 rounded"
                    value={user.role}
                    onChange={(e) => setUsers((current) => current.map((item) => (
                      item.id === user.id ? { ...item, role: e.target.value } : item
                    )))}
                  >
                    {assignableRoles.map((role) => (
                      <option key={role} value={role}>{roleLabels[role]}</option>
                    ))}
                  </select>
                </td>
                <td className="p-4">
                  <button
                    disabled={loading}
                    onClick={() => handleRoleChange(user.id, user.role)}
                    className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700 disabled:bg-gray-400"
                  >
                    <Save size={18} /> Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="p-8 text-center text-gray-500">No registered users found.</div>
        )}
      </div>
    </Layout>
  )
}
