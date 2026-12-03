import { NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export async function GET() {
  try {
    const db = createSupabaseServiceClient();
    const [gamesR, productsR] = await Promise.all([
      db.from('games').select('id,name,slug,description,image_url').eq('is_published', true).order('name'),
      db.from('products').select('id,name,slug,short_description,price_cents,currency,image_url,games(name,slug)').eq('is_published', true).neq('status', 'unavailable').order('created_at', { ascending: false }).limit(12),
    ]);
    if (gamesR.error) throw gamesR.error;
    if (productsR.error) throw productsR.error;
    const products = (productsR.data ?? []).map((p: any) => ({ ...p, game: Array.isArray(p.games) ? p.games[0] ?? null : p.games }));
    return NextResponse.json({ games: gamesR.data ?? [], products });
  } catch (e) {
    return NextResponse.json({ games: [], products: [] }, { status: 200 });
  }
}
