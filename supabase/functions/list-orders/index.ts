// list-orders — staff only.
//
// Replaces two earlier problems:
//   1. admin.html held `const ADMIN_PASS = 'Timeout@2026'` in page source,
//      so anyone could read the password and sign in.
//   2. orders lived at an open Firebase path that returned every customer's
//      name, phone and address to anyone who asked.
//
// Access here requires a real Supabase Auth session AND a row in the
// staff allow-list. The orders table enforces the same rule again via
// row-level security, so a bug in this function still cannot leak data.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

const json = (b, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Sign in required' }, 401);

  const db = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: 'Bearer ' + token } }, auth: { persistSession: false } },
  );

  const { data: userData, error: userErr } = await db.auth.getUser(token);
  if (userErr || !userData || !userData.user) return json({ error: 'Sign in required' }, 401);

  // Second gate: a valid account that is NOT staff still sees nothing.
  const { data: staffRow } = await db
    .from('staff').select('role, active').eq('user_id', userData.user.id).maybeSingle();
  if (!staffRow || !staffRow.active) return json({ error: 'Not a staff account' }, 403);

  const url = new URL(req.url);
  const since = url.searchParams.get('since');
  const status = url.searchParams.get('status');
  const limit = Math.min(Number(url.searchParams.get('limit')) || 100, 500);

  let q = db
    .from('orders')
    .select('id, reference, status, amount_kobo, items, customer_name, phone, email, address, note, created_at, paid_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (since && !Number.isNaN(Date.parse(since))) q = q.gte('created_at', since);
  if (status) q = q.eq('status', status);

  const { data, error } = await q;
  if (error) return json({ error: 'Could not read orders' }, 500);

  return json({ orders: data, count: (data || []).length });
});
