import { useEffect, useState } from 'react'
import { supabase } from '../utils/supabaseClient'
import { normalizeRole } from '../utils/roles'

export function useProfile() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      setLoading(true)
      setError(null)

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (!active) return

      if (sessionError) {
        setError(sessionError)
        setLoading(false)
        return
      }

      const currentSession = sessionData.session
      setSession(currentSession)

      if (!currentSession?.user) {
        setProfile(null)
        setLoading(false)
        return
      }

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('id, email, role')
        .eq('id', currentSession.user.id)
        .maybeSingle()

      if (!active) return

      if (profileError) {
        setError(profileError)
        setProfile(null)
      } else {
        setProfile(data ? { ...data, role: normalizeRole(data.role) } : null)
      }

      setLoading(false)
    }

    loadProfile()

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      loadProfile()
    })

    return () => {
      active = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  return { session, profile, loading, error }
}
