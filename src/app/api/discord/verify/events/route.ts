import { NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const secret = process.env.DISCORD_BOT_API_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const url = new URL(request.url);
  const since = url.searchParams.get('since');
  const db = createSupabaseServiceClient();
  let q = db.from('discord_verification_sessions').select('id,discord_user_id,discord_guild_id,discord_username,status,verified_at,created_at').in('status', ['verified', 'blocked']).order('verified_at', { ascending: true });
  if (since) q = q.gte('verified_at', since);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ events: data ?? [] });
}
