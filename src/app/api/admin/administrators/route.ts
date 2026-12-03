import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import { usernameIdentity } from '@/lib/auth/username';

async function ownerContext() {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin' || user.app_metadata?.admin_level !== 'owner') return null;
  return { user, db: createSupabaseServiceClient() };
}

export async function GET() {
  try {
    const context = await ownerContext();
    if (!context) return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
    const { data, error } = await context.db.from('profiles').select('id, username, created_at, role').eq('role', 'admin').order('created_at', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ administrators: data ?? [], ownerId: context.user.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load administrators.' }, { status: 503 });
  }
}

const createSchema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(14).max(72),
});

export async function POST(request: Request) {
  try {
    const context = await ownerContext();
    if (!context) return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
    const parsed = createSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Use a 3–24 character username and a password of at least 14 characters.' }, { status: 400 });
    const username = parsed.data.username;
    const email = usernameIdentity(username);
    const { data, error } = await context.db.auth.admin.createUser({
      email, password: parsed.data.password, email_confirm: true,
      user_metadata: { username }, app_metadata: { role: 'admin', admin_level: 'admin' },
    });
    if (error) return NextResponse.json({ error: error.message.includes('already') ? 'That username is already in use.' : error.message }, { status: 400 });
    const { error: profileError } = await context.db.from('profiles').upsert({
      id: data.user.id, username, role: 'admin', approval_status: 'approved', updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });
    if (profileError) {
      await context.db.auth.admin.deleteUser(data.user.id);
      throw profileError;
    }
    return NextResponse.json({ ok: true, administrator: { id: data.user.id, username } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not create administrator.' }, { status: 503 });
  }
}

const deleteSchema = z.object({ id: z.string().uuid() });
export async function DELETE(request: Request) {
  try {
    const context = await ownerContext();
    if (!context) return NextResponse.json({ error: 'Owner access required.' }, { status: 403 });
    const parsed = deleteSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid administrator.' }, { status: 400 });
    if (parsed.data.id === context.user.id) return NextResponse.json({ error: 'You cannot remove your own owner account.' }, { status: 400 });
    const { data: target, error: lookupError } = await context.db.auth.admin.getUserById(parsed.data.id);
    if (lookupError || !target.user) return NextResponse.json({ error: 'Administrator not found.' }, { status: 404 });
    if (target.user.app_metadata?.admin_level === 'owner') return NextResponse.json({ error: 'The owner account cannot be removed here.' }, { status: 403 });
    const { error } = await context.db.auth.admin.deleteUser(parsed.data.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not remove administrator.' }, { status: 503 });
  }
}
