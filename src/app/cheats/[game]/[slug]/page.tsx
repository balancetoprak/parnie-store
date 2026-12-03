import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
import ProductDetail from '@/components/store/product-detail';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ game: string; slug: string }> }): Promise<Metadata> {
  const { game: gameSlug, slug } = await params;
  const db = createSupabaseServiceClient();
  const { data: game } = await db.from('games').select('id,name,slug').eq('slug', gameSlug).eq('is_published', true).maybeSingle();
  if (!game) return { title: 'Product' };
  const { data: product } = await db.from('products').select('name,short_description,slug').eq('slug', slug).eq('game_id', game.id).eq('is_published', true).maybeSingle();
  if (!product) return { title: 'Product' };
  return {
    title: product.name,
    description: product.short_description || `${product.name} - premium digital product on ParnieStore.`,
    alternates: { canonical: `/cheats/${game.slug}/${product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ game: string; slug: string }> }) {
  const { game: gameSlug, slug } = await params;
  const db = createSupabaseServiceClient();
  const { data: game } = await db.from('games').select('id,name,slug').eq('slug', gameSlug).eq('is_published', true).maybeSingle();
  if (!game) notFound();
  const { data: product } = await db.from('products').select('id,name,slug,short_description,description,image_url,gallery_urls,price_cents,currency,feature_groups,purchase_options,system_requirements,status,is_published').eq('slug', slug).eq('game_id', game.id).eq('is_published', true).maybeSingle();
  if (!product) notFound();
  return <ProductDetail game={game} product={product as any} />;
}