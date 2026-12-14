// create-order — the ONLY way an order enters the system.
//
// Why this exists: the old flow wrote "paid" orders straight from the
// browser using the client's own total. Anyone could edit the price in
// devtools or skip payment entirely, and the order still appeared.
//
// This function is the server-side replacement. It:
//   1. accepts dish ids + quantities only (never a price),
//   2. re-reads every price from public.menu_items,
//   3. computes the amount itself,
//   4. asks Paystack whether that reference was really paid,
//   5. confirms the paid amount equals the server-computed amount,
//   6. and only then writes the order.
//
// Important: uses the npm: specifier. The jsr: and esm.sh specifiers do
// not resolve reliably on this project's edge runtime and cause BOOT_ERROR.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (b, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const { items, customer, reference } = body || {};

  // ── 1. validate input shape ──
  if (!reference || typeof reference !== 'string' || reference.length > 80)
    return json({ error: 'Missing payment reference' }, 400);
  if (!Array.isArray(items) || items.length === 0 || items.length > 60)
    return json({ error: 'Invalid basket' }, 400);

  const c = customer || {};
  const name = String(c.name || '').trim();
  const phone = String(c.phone || '').trim();
  const address = String(c.address || '').trim();
  const email = String(c.email || '').trim();
  const note = String(c.note || '').trim().slice(0, 500);
  if (name.length < 2 || name.length > 80) return json({ error: 'Invalid name' }, 400);
  if (!/^[0-9+\-() ]{7,20}$/.test(phone)) return json({ error: 'Invalid phone' }, 400);
  if (address.length < 5 || address.length > 300) return json({ error: 'Invalid address' }, 400);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Invalid email' }, 400);

  const db = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } },
  );

  // ── 2. price the basket from the database, ignoring any client prices ──
  const wanted = new Map();
  for (const raw of items) {
    const id = Number(raw && raw.id);
    const qty = Number(raw && raw.qty);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 30)
      return json({ error: 'Invalid item' }, 400);
    wanted.set(id, (wanted.get(id) || 0) + qty);
  }

  const ids = [...wanted.keys()];
  const { data: rows, error: menuErr } = await db
    .from('menu_items')
    .select('id, name, price, active')
    .in('id', ids);

  if (menuErr) return json({ error: 'Menu unavailable' }, 503);
  if (!rows || rows.length !== ids.length) return json({ error: 'Unknown dish in basket' }, 400);

  const lineItems = [];
  let totalKobo = 0;
  for (const row of rows) {
    if (!row.active) return json({ error: row.name + ' is unavailable' }, 409);
    const qty = wanted.get(row.id);
    const unitKobo = Math.round(Number(row.price) * 100);
    totalKobo += unitKobo * qty;
    lineItems.push({ id: row.id, name: row.name, qty, unit_kobo: unitKobo });
  }

  // ── 3. ask Paystack what was actually paid ──
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!secret) return json({ error: 'Payment verification is not configured' }, 500);

  const vr = await fetch(
    'https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference),
    { headers: { Authorization: 'Bearer ' + secret } },
  );
  if (!vr.ok) return json({ error: 'Could not reach payment provider' }, 502);

  const v = await vr.json();
  const tx = v && v.data;
  if (!tx || v.status !== true) return json({ error: 'Payment not found' }, 402);
  if (tx.status !== 'success') return json({ error: 'Payment was not successful' }, 402);
  if (tx.currency !== 'NGN') return json({ error: 'Unexpected currency' }, 402);
  if (Number(tx.amount) !== totalKobo)
    return json({ error: 'Amount mismatch', expected_kobo: totalKobo, paid_kobo: Number(tx.amount) }, 409);

  // ── 4. store the verified order exactly once ──
  const { data: existing } = await db
    .from('orders').select('id, status').eq('reference', reference).maybeSingle();
  if (existing) return json({ order_id: existing.id, status: existing.status, duplicate: true });

  const { data: saved, error: saveErr } = await db
    .from('orders')
    .insert({
      reference,
      status: 'paid',
      amount_kobo: totalKobo,
      items: lineItems,
      customer_name: name,
      phone,
      email: email || null,
      address,
      note: note || null,
      paystack_data: {
        reference: tx.reference,
        paid_at: tx.paid_at,
        channel: tx.channel,
        currency: tx.currency,
        amount: tx.amount,
      },
      paid_at: tx.paid_at || new Date().toISOString(),
    })
    .select('id, status')
    .single();

  if (saveErr) {
    if (String(saveErr.code) === '23505') return json({ error: 'Order already recorded' }, 409);
    return json({ error: 'Could not record order' }, 500);
  }

  return json({ order_id: saved.id, status: saved.status, amount_kobo: totalKobo });
});
