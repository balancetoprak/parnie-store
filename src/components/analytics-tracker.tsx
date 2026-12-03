"use client";
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const visitorId = useRef<string | null>(null);
  useEffect(() => {
    if (!visitorId.current) visitorId.current = crypto.randomUUID();
    const id = visitorId.current;
    const send = (eventName: 'page_view'|'heartbeat') => fetch('/api/analytics/track', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: id, eventName, path: pathname }), keepalive: true,
    }).catch(() => undefined);
    if (!pathname.startsWith('/admin')) send('page_view');
    send('heartbeat');
    const timer = window.setInterval(() => send('heartbeat'), 60000);
    return () => window.clearInterval(timer);
  }, [pathname]);
  return null;
}
