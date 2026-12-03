import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import { usernameIdentity } from '@/lib/auth/username';

const schema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(1).max(72),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Enter your administrator username and password.' }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: usernameIdentity(parsed.data.username),
      password: parsed.data.password,
    });
    if (error || !data.user) return NextResponse.json({ error: 'Incorrect username or password.' }, { status: 401 });

    if (data.user.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut();
      return NextResponse.json({ error: 'This account does not have administrator access.' }, { status: 403 });
    }

    const service = createSupabaseServiceClient();
    const { data: profile, error: profileError } = await service
      .from('profiles').select('username, role, approval_status').eq('id', data.user.id).maybeSingle();
    if (profileError || !profile || profile.role !== 'admin') {
      await supabase.auth.signOut();
      return NextResponse.json({ error: 'Administrator profile is not configured correctly.' }, { status: 403 });
    }

    return NextResponse.json({ ok: true, username: profile.username });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Administrator login is unavailable.' }, { status: 503 });
  }
}
