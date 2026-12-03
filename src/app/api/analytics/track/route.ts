import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const visitorId = String(body.visitorId ?? '');
    const eventName = String(body.eventName ?? '');
    const path = String(body.path ?? '/').slice(0, 300);
    if (!/^[0-9a-f-]{36}$/i.test(visitorId) || !['page_view','heartbeat'].includes(eventName)) return NextResponse.json({ error: 'Invalid analytics event' }, { status: 400 });
    const db = createSupabaseServiceClient();
    const { error } = await db.from('analytics_events').insert({ visitor_id: visitorId, event_name: eventName, page_path: path });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Analytics tracking is not configured' }, { status: 503 }); }
}
