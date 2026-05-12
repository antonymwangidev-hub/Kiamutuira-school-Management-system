import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const allowedRoles = new Set([
  'admin',
  'principal',
  'secretary',
  'teacher',
  'exam_officer',
  'bursar',
  'librarian',
  'parent',
])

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
    return jsonResponse({ error: 'Role assignment is not configured.' }, 500)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return jsonResponse({ error: 'You must be signed in as an admin.' }, 401)
  }

  let payload: { id?: string; email?: string; role?: string }
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400)
  }

  const id = String(payload.id || '').trim()
  const email = String(payload.email || '').trim().toLowerCase()
  const role = normalizeRole(payload.role)

  if (!id) {
    return jsonResponse({ error: 'Select a valid user.' }, 400)
  }

  if (!allowedRoles.has(role)) {
    return jsonResponse({ error: 'Choose a valid role.' }, 400)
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
    return jsonResponse({ error: 'Only administrators can assign roles.' }, 403)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const { data: authUser, error: authUserError } = await adminClient.auth.admin.getUserById(id)
  if (authUserError || !authUser.user) {
    return jsonResponse({ error: 'The selected auth user no longer exists.' }, 404)
  }

  const profileEmail = email || authUser.user.email || ''
  const { error: upsertError } = await adminClient.from('profiles').upsert({
    id,
    email: profileEmail,
    role,
  })

  if (upsertError) {
    return jsonResponse({ error: upsertError.message }, 400)
  }

  const { error: updateUserError } = await adminClient.auth.admin.updateUserById(id, {
    user_metadata: {
      ...authUser.user.user_metadata,
      role,
    },
  })

  if (updateUserError) {
    return jsonResponse({ error: updateUserError.message }, 400)
  }

  return jsonResponse({
    user: {
      id,
      email: profileEmail,
      role,
      hasProfile: true,
    },
  })
})
