import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    const ids = new URL(request.url).searchParams.getAll('id').filter(x => /^[0-9a-f-]{36}$/i.test(x)).slice(0,30);
    if (!ids.length) return NextResponse.json({ products: [] });
    const db = await createSupabaseServerClient();
    const { data, error } = await db.from('products').select('id,game_id,name,slug,short_description,image_url,price_cents,currency,purchase_options,is_published,status').in('id',ids).eq('is_published',true).eq('status','active');
    if (error) throw error;
    const gameIds = [...new Set((data ?? []).map(p => p.game_id))];
    const { data: games, error: gameError } = await db.from('games').select('id,name,slug').in('id',gameIds).eq('is_published',true);
    if (gameError) throw gameError;
    return NextResponse.json({ products: (data ?? []).filter(p => games?.some(g => g.id === p.game_id)).map(p => ({ ...p, game: games?.find(g => g.id === p.game_id) })) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load cart.' }, { status: 503 }); }
}
