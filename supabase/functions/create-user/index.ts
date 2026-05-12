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
    return jsonResponse({ error: 'User creation is not configured.' }, 500)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return jsonResponse({ error: 'You must be signed in as an admin.' }, 401)
  }

  let payload: { email?: string; password?: string; role?: string }
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400)
  }

  const email = String(payload.email || '').trim().toLowerCase()
  const password = String(payload.password || '')
  const role = normalizeRole(payload.role)

  if (!email || !email.includes('@')) {
    return jsonResponse({ error: 'Enter a valid email address.' }, 400)
  }

  if (password.length < 8) {
    return jsonResponse({ error: 'Temporary password must be at least 8 characters.' }, 400)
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
    return jsonResponse({ error: 'Only administrators can create users.' }, 403)
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role,
      must_change_password: true,
    },
  })

  if (createError || !created.user) {
    return jsonResponse({ error: createError?.message || 'Could not create the user.' }, 400)
  }

  const { error: profileInsertError } = await adminClient.from('profiles').insert({
    id: created.user.id,
    email,
    role,
  })

  if (profileInsertError) {
    await adminClient.auth.admin.deleteUser(created.user.id)
    return jsonResponse({ error: profileInsertError.message }, 400)
  }

  return jsonResponse({
    user: {
      id: created.user.id,
      email,
      role,
    },
  })
})
