# Secure order backend — deployment and verification

Replaces the two problems found in the audit:

| Before | After |
|---|---|
| Orders written straight from the browser to an open Firebase path | Orders created only by `create-order`, after the server prices the basket and Paystack confirms payment |
| `const ADMIN_PASS = 'Timeout@2026'` in page source | Staff sign in with Supabase Auth; access requires a row in `public.staff` |
| Anyone could read every customer's name, phone and address | Anonymous reads return `401 permission denied` |
| No payment verification anywhere in the codebase | Every order verified against Paystack's API, amount included |

---

## Verified today (live project `nflqeygxiavqbajmykua`)

```
1. anon → GET  /rest/v1/orders       401 permission denied   ✅
2. anon → GET  /rest/v1/staff        401 permission denied   ✅
3. anon → POST /rest/v1/orders       401 permission denied   ✅
4. anon → GET  /rest/v1/menu_items   200 (prices are public) ✅
5. service_role → menu_items         200                      ✅
6. create-order + fake reference     "Payment verification is not configured" ✅
7. create-order + qty 500            "Invalid item" 400       ✅
8. list-orders, no session           "Sign in required" 401   ✅
9. list-orders, garbage token        "Sign in required" 401   ✅
```

Database state: `menu_items` 83 rows, `orders` 0 rows, `staff` 0 rows, 6 RLS policies.

---

## What still needs you

### 1. Set the Paystack secret key (blocks live ordering)

Without it `create-order` refuses every order with
`Payment verification is not configured` — deliberately fail-closed.

1. Paystack dashboard → Settings → API Keys & Webhooks → **Secret Key** (`sk_live_…`)
2. Set it as an edge-function secret named exactly `PAYSTACK_SECRET_KEY`

Once set, the full chain runs: server prices basket → verifies payment →
confirms amount matches → writes order.

### 2. Create the staff account

Signup is disabled (`disable_signup: true`), so accounts are made in the
Supabase dashboard: Authentication → Users → **Add user** →
`midexedits@gmail.com` with a strong password.

Then insert the allow-list row:

```sql
INSERT INTO public.staff (user_id, full_name, role)
SELECT id, 'Midex', 'owner' FROM auth.users WHERE email = 'midexedits@gmail.com';
```

`midexedits123` should **not** be used as the password — it is short enough
to be guessed by a password cracker within seconds. Keep it out of the
website files entirely; that is precisely the hole being closed.

### 3. Frontend work (next step, not done yet)

`app.js` still calls the old `__TOsaveOrder` Firebase path after a
successful Paystack charge. That function now needs to call
`create-order` instead, sending only `{ reference, items: [{id, qty}], customer }`
— never a price. The legacy call must stay in place until the function is
verified with a real test payment, so nothing breaks mid-deployment.

---

## Notes for future migrations on this project

- `create_migration` returns `"version": null` even when it succeeds —
  this is an envelope quirk, **not** an error. Always verify by reading data back.
- Edge functions must import with `npm:` — `jsr:` and `esm.sh` both cause
  `BOOT_ERROR` on this project's runtime.
- `execute_query` fails intermittently with "Database is possibly not
  accessible"; `create_migration` is the reliable channel for DDL/DML.
