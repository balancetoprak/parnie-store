import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const db = createSupabaseServiceClient();
    const now = new Date(); const midnight = new Date(); midnight.setUTCHours(0,0,0,0);
    const [users, pending, products, games, reviews, views, activeVisitors, ...weeklyCounts] = await Promise.all([
      db.from('profiles').select('*', { count: 'exact', head: true }),
      db.from('profiles').select('*', { count: 'exact', head: true }).eq('approval_status','pending'),
      db.from('products').select('*', { count: 'exact', head: true }).eq('is_published',true).eq('status','active'),
      db.from('games').select('*', { count: 'exact', head: true }).eq('is_published',true),
      db.from('reviews').select('*', { count: 'exact', head: true }),
      db.from('analytics_events').select('id', { count: 'exact', head: true }).eq('event_name','page_view').gte('created_at',midnight.toISOString()),
      db.rpc('admin_active_visitors_count'),
      ...Array.from({ length: 7 }, (_, index) => { const start = new Date(Date.now() - (6 - index) * 86400000); start.setUTCHours(0,0,0,0); const end = new Date(start); end.setUTCDate(end.getUTCDate() + 1); return db.from('analytics_events').select('id', { count: 'exact', head: true }).eq('event_name','page_view').gte('created_at',start.toISOString()).lt('created_at',end.toISOString()); }),
    ]);
    const errors = [users,pending,products,games,reviews,views,activeVisitors,...weeklyCounts].filter(x => x.error);
    if (errors.length) throw new Error(errors[0].error?.message || 'Analytics query failed. Apply the latest Supabase migration.');
    const visitors = Number(activeVisitors.data ?? 0);
    const weeklyActivity = weeklyCounts.map((result, index) => { const date = new Date(Date.now() - (6 - index) * 86400000); return { day: date.toLocaleDateString('en', { weekday: 'short', timeZone: 'UTC' }), views: result.count ?? 0 }; });
    return NextResponse.json({ activeVisitors: visitors, pageViewsToday: views.count ?? 0, registeredUsers: users.count ?? 0, pendingApprovals: pending.count ?? 0, publishedProducts: products.count ?? 0, games: games.count ?? 0, reviews: reviews.count ?? 0, weeklyActivity, source: 'Live Supabase database', updatedAt: now.toISOString() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Analytics unavailable' }, { status: 503 }); }
}
