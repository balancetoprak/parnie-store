import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import { getClientIp, hashValue } from '@/lib/discord-security';

export const dynamic = 'force-dynamic';
const schema = z.object({ token: z.string().min(20) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid token.' }, { status: 400 });
  const db = createSupabaseServiceClient();
  const tokenHash = hashValue(parsed.data.token);
  const { data: session, error } = await db.from('discord_verification_sessions').select('*').eq('token_hash', tokenHash).maybeSingle();
  if (error || !session) return NextResponse.json({ error: 'Verification session not found.' }, { status: 404 });
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await db.from('discord_verification_sessions').update({ status: 'expired' }).eq('id', session.id);
    return NextResponse.json({ error: 'Verification session expired.' }, { status: 410 });
  }

  const ip = getClientIp(request);
  const ipHash = hashValue(ip);
  const uaHash = hashValue(request.headers.get('user-agent') || 'unknown');

  await db.from('discord_ip_observations').upsert({
    ip_hash: ipHash,
    discord_user_id: session.discord_user_id,
    source: 'verify',
    session_id: session.id,
    last_seen_at: new Date().toISOString(),
    metadata: { guild_id: session.discord_guild_id, username: session.discord_username },
  }, { onConflict: 'ip_hash,discord_user_id,source' });

  const { data: bannedByIp } = await db.from('discord_bans').select('id,discord_user_id,reason').eq('active', true).eq('ip_hash', ipHash);
  const { data: bannedUser } = await db.from('discord_bans').select('id,reason').eq('active', true).eq('discord_user_id', session.discord_user_id).limit(1).maybeSingle();
  const { data: linked } = await db.from('discord_ip_observations').select('discord_user_id').eq('ip_hash', ipHash);
  const linkedUserIds = Array.from(new Set([session.discord_user_id, ...(linked ?? []).map((r: any) => r.discord_user_id)]));

  let blocked = Boolean(bannedUser) || Boolean((bannedByIp ?? []).length);
  let altBansCreated: string[] = [];
  if (blocked) {
    for (const uid of linkedUserIds) {
      const { data: existing } = await db.from('discord_bans').select('id').eq('active', true).eq('discord_user_id', uid).limit(1).maybeSingle();
      if (!existing) {
        await db.from('discord_bans').insert({ discord_user_id: uid, discord_guild_id: session.discord_guild_id, ip_hash: ipHash, reason: 'Alt account linked to banned IP', banned_by_bot: true, active: true });
        altBansCreated.push(uid);
      }
    }
  }

  await db.from('discord_verification_sessions').update({
    status: blocked ? 'blocked' : 'verified',
    verified_at: new Date().toISOString(),
    ip_hash: ipHash,
    user_agent_hash: uaHash,
  }).eq('id', session.id);

  return NextResponse.json({
    ok: !blocked,
    status: blocked ? 'blocked' : 'verified',
    discordUserId: session.discord_user_id,
    linkedAccounts: linkedUserIds,
    altBansCreated,
    message: blocked ? 'Verification blocked: this IP or a linked account is banned. Linked accounts were flagged for bot enforcement.' : 'Verification completed. You can return to Discord.',
  });
}
