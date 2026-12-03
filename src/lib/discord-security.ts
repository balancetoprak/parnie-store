import crypto from 'node:crypto';

export function hashValue(value: string) {
  const salt = process.env.DISCORD_IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'change-me';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

export function getClientIp(request: Request) {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip') || request.headers.get('cf-connecting-ip') || 'unknown';
}
