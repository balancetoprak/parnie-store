import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const featureGroupsSchema = z.array(z.object({ title: z.string().min(1).max(80), items: z.array(z.string().min(1).max(240)).max(100) })).max(30).optional();
const purchaseOptionsSchema = z.array(z.object({ id: z.string().min(1).max(100), label: z.string().min(1).max(80), price_cents: z.number().int().min(1).max(100000000) })).max(30).optional();
const gameSchema = z.object({ name: z.string().trim().min(1).max(80), slug: z.string().trim().max(100).optional(), description: z.string().max(10000).optional(), imageUrl: z.string().url().or(z.literal('')).optional(), isPublished: z.boolean().optional() });
const productSchema = z.object({ gameId: z.string().uuid(), name: z.string().trim().min(1).max(100), slug: z.string().trim().max(120).optional(), shortDescription: z.string().max(500).optional(), description: z.string().max(30000).optional(), imageUrl: z.string().url().or(z.literal('')).optional(), priceCents: z.number().int().min(0).max(100000000), currency: z.enum(['EUR','USD']).default('EUR'), isPublished: z.boolean().optional(), status: z.enum(['draft','active','paused','unavailable']).optional(), availabilityStatus: z.enum(['undetected','updating','testing','detected','unavailable']).optional(), availabilityNote: z.string().max(500).optional(), featureGroups: featureGroupsSchema, purchaseOptions: purchaseOptionsSchema, galleryUrls: z.array(z.string().url()).max(30).optional(), systemRequirements: z.record(z.string(), z.unknown()).optional(), downloadFilePath: z.string().max(500).optional() });


async function productSlugAvailable(db: any, slug: string, currentId?: string) {
  let query = db.from('products').select('id').eq('slug', slug);
  if (currentId) query = query.neq('id', currentId);
  const { data: productConflict, error: productError } = await query.limit(1).maybeSingle();
  if (productError) throw productError;
  const { data: gameConflict, error: gameError } = await db.from('games').select('id').eq('slug', slug).limit(1).maybeSingle();
  if (gameError) throw gameError;
  return !productConflict && !gameConflict;
}

async function adminDb() {
  const auth = await createSupabaseServerClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user || user.app_metadata?.role !== 'admin') return null;
  return createSupabaseServiceClient();
}

export async function GET() {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const [gamesResult, productsResultRaw] = await Promise.all([
      db.from('games').select('id,name,slug,description,image_url,is_published,sort_order,created_at').order('name'),
      db.from('products').select('id,game_id,name,slug,short_description,description,image_url,price_cents,currency,is_published,status,availability_status,availability_note,availability_changed_at,feature_groups,purchase_options,gallery_urls,system_requirements,download_file_path,created_at').order('created_at', { ascending: false }),
    ]);
    let products: any[] = [];
    if (productsResultRaw.error && /availability_status|availability_note|availability_changed_at|column/i.test(productsResultRaw.error.message || '')) {
      const fallback = await db.from('products').select('id,game_id,name,slug,short_description,description,image_url,price_cents,currency,is_published,status,feature_groups,purchase_options,gallery_urls,system_requirements,download_file_path,created_at').order('created_at', { ascending: false });
      if (fallback.error) throw fallback.error;
      products = (fallback.data ?? []).map((p: any) => ({ ...p, availability_status: p.status === 'unavailable' ? 'unavailable' : 'undetected', availability_note: '', availability_changed_at: p.created_at }));
    } else {
      if (productsResultRaw.error) throw productsResultRaw.error;
      products = productsResultRaw.data ?? [];
    }
    if (gamesResult.error) throw gamesResult.error;
    const games = gamesResult.data ?? [];
    products = products.map((p: any) => ({ ...p, game: games.find((g: any) => g.id === p.game_id)?.name ?? 'Unknown game', game_slug: games.find((g: any) => g.id === p.game_id)?.slug ?? '' }));
    return NextResponse.json({ games, products }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load catalogue.' }, { status: 503 }); }
}

export async function POST(request: Request) {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    if (body.kind === 'game') {
      const parsed = gameSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid game.' }, { status: 400 });
      const v = parsed.data;
      const { data, error } = await db.from('games').insert({ name: v.name, slug: slugify(v.slug || v.name), description: v.description || '', image_url: v.imageUrl || null, is_published: v.isPublished ?? false }).select().single();
      if (error) throw error;
      return NextResponse.json({ game: data }, { status: 201 });
    }
    if (body.kind === 'product') {
      const parsed = productSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid product.' }, { status: 400 });
      const v = parsed.data;
      const productSlug = slugify(v.slug || v.name);
      if (!await productSlugAvailable(db, productSlug)) return NextResponse.json({ error: 'That product URL slug is already used by another product or game. Choose a unique slug.' }, { status: 409 });
      const availabilityStatus = v.availabilityStatus ?? 'undetected'; const availabilityNote = v.availabilityNote || ''; const { data, error } = await db.from('products').insert({ game_id: v.gameId, name: v.name, slug: productSlug, short_description: v.shortDescription || '', description: v.description || '', image_url: v.imageUrl || null, price_cents: v.priceCents, currency: v.currency.toUpperCase(), is_published: v.isPublished ?? false, status: v.status ?? 'draft', availability_status: availabilityStatus, availability_note: availabilityNote, availability_changed_at: new Date().toISOString(), feature_groups: v.featureGroups ?? [], purchase_options: v.purchaseOptions ?? [], gallery_urls: v.galleryUrls ?? [], system_requirements: v.systemRequirements ?? {}, download_file_path: v.downloadFilePath || null }).select().single(); if(!error && data?.id){ await db.from('product_status_history').insert({ product_id: data.id, status: availabilityStatus, note: availabilityNote }); }
      if (error) throw error;
      return NextResponse.json({ product: data }, { status: 201 });
    }
    return NextResponse.json({ error: 'Unknown catalogue item.' }, { status: 400 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not create catalogue item.' }, { status: 400 }); }
}

export async function PATCH(request: Request) {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    if (!body.id || typeof body.id !== 'string') return NextResponse.json({ error: 'Missing item ID.' }, { status: 400 });
    if (body.kind === 'game') {
      const parsed = gameSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid game.' }, { status: 400 });
      const v = parsed.data;
      const { data, error } = await db.from('games').update({ name: v.name, slug: slugify(v.slug || v.name), description: v.description || '', image_url: v.imageUrl || null, is_published: v.isPublished ?? false, updated_at: new Date().toISOString() }).eq('id', body.id).select().single();
      if (error) throw error;
      return NextResponse.json({ game: data });
    }
    if (body.kind === 'product') {
      const parsed = productSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid product.' }, { status: 400 });
      const v = parsed.data;
      const productSlug = slugify(v.slug || v.name);
      if (!await productSlugAvailable(db, productSlug, body.id)) return NextResponse.json({ error: 'That product URL slug is already used by another product or game. Choose a unique slug.' }, { status: 409 });
      const { data: existing } = await db.from('products').select('availability_status,availability_note').eq('id', body.id).maybeSingle(); const availabilityStatus = v.availabilityStatus ?? existing?.availability_status ?? 'undetected'; const availabilityNote = v.availabilityNote ?? existing?.availability_note ?? ''; const changed = availabilityStatus !== (existing?.availability_status ?? 'undetected') || availabilityNote !== (existing?.availability_note ?? ''); const { data, error } = await db.from('products').update({ game_id: v.gameId, name: v.name, slug: productSlug, short_description: v.shortDescription || '', description: v.description || '', image_url: v.imageUrl || null, price_cents: v.priceCents, currency: v.currency.toUpperCase(), is_published: v.isPublished ?? false, status: v.status ?? 'draft', availability_status: availabilityStatus, availability_note: availabilityNote, ...(changed ? { availability_changed_at: new Date().toISOString() } : {}), feature_groups: v.featureGroups ?? [], purchase_options: v.purchaseOptions ?? [], gallery_urls: v.galleryUrls ?? [], system_requirements: v.systemRequirements ?? {}, download_file_path: v.downloadFilePath || null, updated_at: new Date().toISOString() }).eq('id', body.id).select().single(); if(!error && data?.id && changed){ await db.from('product_status_history').insert({ product_id: data.id, status: availabilityStatus, note: availabilityNote }); }
      if (error) throw error;
      return NextResponse.json({ product: data });
    }
    return NextResponse.json({ error: 'Unknown catalogue item.' }, { status: 400 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update catalogue item.' }, { status: 400 }); }
}

export async function DELETE(request: Request) {
  try {
    const db = await adminDb();
    if (!db) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    if (!['game','product'].includes(body.kind) || typeof body.id !== 'string') return NextResponse.json({ error: 'Invalid delete request.' }, { status: 400 });
    const table = body.kind === 'game' ? 'games' : 'products';
    const { error } = await db.from(table).delete().eq('id', body.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not delete catalogue item.' }, { status: 400 }); }
}
