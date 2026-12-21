import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

// İsteği yapan kişinin aktif PATRON olduğunu doğrular
async function requireBoss(req) {
  const token = (req.headers.get('authorization') || '').replace('Bearer ', '').trim();
  if (!token) return null;
  const admin = adminClient();
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data || !data.user) return null;
  const { data: p } = await admin
    .from('profiles')
    .select('role,is_active')
    .eq('id', data.user.id)
    .maybeSingle();
  if (!p || p.role !== 'boss' || !p.is_active) return null;
  return { admin, user: data.user };
}

const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

export async function POST(req) {
  const ctx = await requireBoss(req);
  if (!ctx) return fail('Forbidden', 403);
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return fail('Invalid body');
  }
  const email = String(body.email || '').trim();
  const password = String(body.password || '');
  const fullName = String(body.full_name || '').trim();
  if (!email || password.length < 8) return fail('Email and password (min 8 chars) required');

  const { data, error } = await ctx.admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error) return fail(error.message);

  const { error: upErr } = await ctx.admin
    .from('profiles')
    .update({
      full_name: fullName || email.split('@')[0],
      role: 'employee',
      is_active: true,
      can_view_prices: !!body.can_view_prices,
      can_add_stock: !!body.can_add_stock,
      can_remove_stock: !!body.can_remove_stock,
      can_manage_products: !!body.can_manage_products,
      can_export_excel: !!body.can_export_excel,
    })
    .eq('id', data.user.id);
  if (upErr) return fail(upErr.message, 500);

  return NextResponse.json({ ok: true, id: data.user.id });
}

export async function PATCH(req) {
  const ctx = await requireBoss(req);
  if (!ctx) return fail('Forbidden', 403);
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return fail('Invalid body');
  }
  const id = String(body.id || '');
  const password = String(body.password || '');
  if (!id || password.length < 8) return fail('Password must be at least 8 characters');
  const { error } = await ctx.admin.auth.admin.updateUserById(id, { password });
  if (error) return fail(error.message);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req) {
  const ctx = await requireBoss(req);
  if (!ctx) return fail('Forbidden', 403);
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return fail('Invalid body');
  }
  const id = String(body.id || '');
  if (!id) return fail('Missing id');
  if (id === ctx.user.id) return fail('You cannot delete yourself');
  const { data: target } = await ctx.admin.from('profiles').select('role').eq('id', id).maybeSingle();
  if (target && target.role === 'boss') return fail('Cannot delete a boss account');
  const { error } = await ctx.admin.auth.admin.deleteUser(id);
  if (error) return fail(error.message);
  return NextResponse.json({ ok: true });
}
