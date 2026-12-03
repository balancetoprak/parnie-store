import { NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import { hashValue } from '@/lib/discord-security';

export const dynamic = 'force-dynamic';
const schema = z.object({ discordUserId: z.string().min(1), discordGuildId: z.string().optional(), discordUsername: z.string().optional(), expiresInMinutes: z.number().int().min(5).max(60).optional() });

export async function POST(request: Request) {
  const secret = process.env.DISCORD_BOT_API_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashValue(token);
  const expiresAt = new Date(Date.now() + (parsed.data.expiresInMinutes ?? 20) * 60_000).toISOString();
  const db = createSupabaseServiceClient();
  const { error } = await db.from('discord_verification_sessions').insert({
    token_hash: tokenHash,
    discord_user_id: parsed.data.discordUserId,
    discord_guild_id: parsed.data.discordGuildId ?? null,
    discord_username: parsed.data.discordUsername ?? null,
    expires_at: expiresAt,
    status: 'pending',
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  return NextResponse.json({ ok: true, token, url: `${base}/verify/discord?token=${token}`, expiresAt });
}
