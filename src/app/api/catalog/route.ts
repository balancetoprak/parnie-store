import { NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = createSupabaseServiceClient();
    const { data, error } = await db.from('products')
      .select('id,name,slug,short_description,image_url,price_cents,currency,game_id,games(name,slug)')
      .eq('is_published', true).eq('status', 'active')
      .order('created_at', { ascending: false }).limit(12);
    if (error) throw error;
    const products = (data ?? []).map((item: any) => {
      const game = Array.isArray(item.games) ? item.games[0] : item.games;
      return { id: item.id, name: item.name, slug: item.slug, shortDescription: item.short_description, imageUrl: item.image_url, priceCents: item.price_cents, currency: item.currency, gameName: game?.name ?? 'Digital product', gameSlug: game?.slug ?? '' };
    });
    return NextResponse.json({ products }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ products: [], error: 'The live catalogue is temporarily unavailable.' }, { status: 503 });
  }
}
