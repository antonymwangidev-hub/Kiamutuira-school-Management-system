import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

const normalizeRole = (role: unknown) =>
  String(role || '').trim().toLowerCase().replaceAll('-', '_').replaceAll(' ', '_')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'User listing is not configured.' }, 500)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return jsonResponse({ error: 'You must be signed in as an admin.' }, 401)
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })

  const {
    data: { user: currentUser },
    error: currentUserError,
  } = await userClient.auth.getUser()

  if (currentUserError || !currentUser) {
    return jsonResponse({ error: 'Your session is not valid.' }, 401)
  }

  const { data: currentProfile, error: profileError } = await userClient
    .from('profiles')
    .select('role')
    .eq('id', currentUser.id)
    .single()

  if (profileError || normalizeRole(currentProfile?.role) !== 'admin') {
    return jsonResponse({ error: 'Only administrators can view registered users.' }, 403)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const authUsers = []
  const perPage = 1000
  let page = 1

  while (true) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage })
    if (error) return jsonResponse({ error: error.message }, 400)

    const users = data?.users || []
    authUsers.push(...users)

    if (users.length < perPage) break
    page += 1
  }

  const { data: profiles, error: profilesError } = await adminClient
    .from('profiles')
    .select('id, email, role')

  if (profilesError) {
    return jsonResponse({ error: profilesError.message }, 400)
  }

  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]))
  const users = authUsers
    .map((user) => {
      const profile = profilesById.get(user.id)

      return {
        id: user.id,
        email: profile?.email || user.email || '',
        role: normalizeRole(profile?.role || user.user_metadata?.role || 'teacher'),
        hasProfile: Boolean(profile),
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at,
      }
    })
    .sort((a, b) => a.email.localeCompare(b.email))

  return jsonResponse({ users })
})
