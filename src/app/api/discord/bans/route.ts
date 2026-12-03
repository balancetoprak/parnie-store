import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const schema = z.object({ discordUserId: z.string().min(1), discordGuildId: z.string().optional(), reason: z.string().max(500).optional(), ipHash: z.string().optional() });

export async function POST(request: Request) {
  const secret = process.env.DISCORD_BOT_API_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const db = createSupabaseServiceClient();
  const { discordUserId, discordGuildId, reason, ipHash } = parsed.data;
  await db.from('discord_bans').insert({ discord_user_id: discordUserId, discord_guild_id: discordGuildId ?? null, ip_hash: ipHash ?? null, reason: reason ?? 'Banned by Discord bot', banned_by_bot: true, active: true });
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  const secret = process.env.DISCORD_BOT_API_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const url = new URL(request.url);
  const since = url.searchParams.get('since');
  const db = createSupabaseServiceClient();
  let q = db.from('discord_bans').select('id,discord_user_id,discord_guild_id,ip_hash,reason,created_at,active').eq('active', true).order('created_at', { ascending: true });
  if (since) q = q.gte('created_at', since);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ bans: data ?? [] });
}
