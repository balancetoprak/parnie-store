import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']);

export async function POST(request: Request) {
  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    if (!user || user.app_metadata?.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const form = await request.formData();
    const file = form.get('file');
    const kind = String(form.get('kind') || 'delivery');
    if (!(file instanceof File)) return NextResponse.json({ error: 'Choose a file first.' }, { status: 400 });
    if (file.size < 1 || file.size > MAX_BYTES) return NextResponse.json({ error: 'File must be between 1 byte and 50 MB.' }, { status: 400 });

    const db = createSupabaseServiceClient();
    const safeName = file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-120) || 'upload.bin';
    const path = `${randomUUID()}-${safeName}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const contentType = file.type || 'application/octet-stream';

    if (kind === 'image') {
      if (!IMAGE_TYPES.has(contentType)) return NextResponse.json({ error: 'Image must be PNG, JPG, WEBP, GIF, or SVG.' }, { status: 400 });
      await db.storage.createBucket('product-images', { public: true }).catch(() => null);
      const { error } = await db.storage.from('product-images').upload(path, bytes, { contentType, upsert: false });
      if (error) throw error;
      const { data } = db.storage.from('product-images').getPublicUrl(path);
      return NextResponse.json({ path, url: data.publicUrl, name: file.name, size: file.size, kind }, { status: 201 });
    }

    const { error } = await db.storage.from('digital-products').upload(path, bytes, { contentType, upsert: false });
    if (error) throw error;
    return NextResponse.json({ path, name: file.name, size: file.size, kind: 'delivery' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Upload failed.' }, { status: 400 });
  }
}
