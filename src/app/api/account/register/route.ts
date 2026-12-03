import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

const schema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/, 'Use 3–24 letters, numbers or underscores.'),
  password: z.string().min(10, 'Use at least 10 characters.').max(72),
});

// Supabase Auth requires an email or phone identifier. This deterministic alias is
// generated and used only on the server; customers never enter or see an email.
function internalIdentity(username: string) {
  return `${username.toLowerCase()}@accounts.parniestore.invalid`;
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid details.' }, { status: 400 });
    const { username, password } = parsed.data;
    const db = createSupabaseServiceClient();
    const { data, error } = await db.auth.admin.createUser({
      email: internalIdentity(username), password, email_confirm: true,
      user_metadata: { username: username.toLowerCase(), account_type: 'customer' },
      app_metadata: { role: 'customer' },
    });
    if (error) {
      const message = /already|registered|exists/i.test(error.message) ? 'That username is already taken.' : 'Could not create your account. Please try again.';
      return NextResponse.json({ error: message }, { status: 400 });
    }
    if (!data.user) return NextResponse.json({ error: 'Account creation failed.' }, { status: 500 });
    return NextResponse.json({ ok: true, message: 'Account created. Your registration is waiting for administrator approval.' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Registration is unavailable.' }, { status: 503 });
  }
}
