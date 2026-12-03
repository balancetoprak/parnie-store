import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/admin';
export const dynamic = 'force-dynamic';
const postSchema = z.object({ productId: z.string().uuid(), keys: z.array(z.string().trim().min(2).max(200)).min(1).max(500) });
async function adminDb(){ const auth=await createSupabaseServerClient(); const {data:{user}}=await auth.auth.getUser(); if(!user||user.app_metadata?.role!=='admin') return null; return createSupabaseServiceClient(); }
export async function GET(){ try{ const db=await adminDb(); if(!db) return NextResponse.json({error:'Unauthorized'},{status:401}); const {data,error}=await db.from('product_keys').select('id,product_id,key_value,status,assigned_at,created_at').order('created_at',{ascending:false}).limit(1000); if(error) throw error; return NextResponse.json({keys:data??[]}); }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Failed'},{status:500});}}
export async function POST(request: Request){ try{ const db=await adminDb(); if(!db) return NextResponse.json({error:'Unauthorized'},{status:401}); const body=postSchema.safeParse(await request.json()); if(!body.success) return NextResponse.json({error:'Invalid keys'},{status:400}); const rows=body.data.keys.map(k=>({product_id:body.data.productId,key_value:k,status:'unused'})); const {error}=await db.from('product_keys').insert(rows); if(error) throw error; return NextResponse.json({ok:true,added:rows.length}); }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Failed'},{status:500});}}
