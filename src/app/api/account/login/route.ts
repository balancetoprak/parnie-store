import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

const schema = z.object({ username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/), password: z.string().min(1).max(72) });
const identity = (username: string) => `${username.toLowerCase()}@accounts.parniestore.invalid`;

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Enter a valid username and password.' }, { status: 400 });
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: identity(parsed.data.username), password: parsed.data.password });
    if (error || !data.user) return NextResponse.json({ error: 'Incorrect username or password.' }, { status: 401 });
    const admin = createSupabaseServiceClient();
    const { data: profile, error: profileError } = await admin.from('profiles').select('username,approval_status,role').eq('id', data.user.id).maybeSingle();
    if (profileError || !profile || profile.role !== 'customer' || profile.approval_status !== 'approved') {
      await supabase.auth.signOut();
      const status = profile?.approval_status;
      return NextResponse.json({ error: status === 'rejected' ? 'Your registration was not approved.' : status === 'suspended' ? 'Your account is suspended. Contact support.' : 'Your account is awaiting administrator approval.' }, { status: 403 });
    }
    return NextResponse.json({ ok: true, username: profile.username });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Login is unavailable.' }, { status: 503 });
  }
}
