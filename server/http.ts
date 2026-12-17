import type { IncomingMessage, ServerResponse } from 'node:http'
import type { SupabaseClient, User } from '@supabase/supabase-js'

export interface JsonResponse extends ServerResponse {
  status?: (code: number) => JsonResponse
  json?: (body: unknown) => void
}

const DEFAULT_PRODUCTION_ORIGINS = [
  'https://galaxycottage.com.ng',
  'https://www.galaxycottage.com.ng',
  'https://galaxy-cottage-hotel.vercel.app',
]
const LOCAL_DEV_ORIGIN_PATTERN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/

export function getAllowedOriginSet(): Set<string> {
  const allowed = new Set<string>(DEFAULT_PRODUCTION_ORIGINS)
  const configuredSiteUrl = (process.env.SITE_URL || '').trim()
  if (configuredSiteUrl) {
    try {
      const parsed = new URL(configuredSiteUrl)
      if (parsed.protocol === 'https:' || LOCAL_DEV_ORIGIN_PATTERN.test(parsed.origin)) {
        allowed.add(parsed.origin)
      }
    } catch {
      // Ignore invalid SITE_URL
    }
  }
  return allowed
}

export function isAllowedCorsOrigin(origin: string | undefined): origin is string {
  if (!origin) return false
  const normalized = origin.trim()
  if (LOCAL_DEV_ORIGIN_PATTERN.test(normalized)) {
    return true
  }
  return getAllowedOriginSet().has(normalized)
}

export function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export function applyCors(req: IncomingMessage, res: ServerResponse): boolean {
  const originHeader = req.headers.origin
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader

  if (origin) {
    if (!isAllowedCorsOrigin(origin)) {
      sendJson(res, 403, { error: 'Origin not allowed by CORS policy.' })
      return true
    }
    res.setHeader('Access-Control-Allow-Origin', origin.trim())
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return true
  }
  return false
}

export async function readRawBody(req: IncomingMessage & { body?: unknown }): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body
  if (typeof req.body === 'string') return Buffer.from(req.body, 'utf8')

  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }

  if (chunks.length > 0) {
    return Buffer.concat(chunks)
  }

  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body), 'utf8')
  }

  return Buffer.alloc(0)
}

export async function readJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage & { body?: unknown }
): Promise<T> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as T
  }
  const raw = await readRawBody(req)
  const text = raw.toString('utf8').trim()
  if (!text) return {} as T
  return JSON.parse(text) as T
}

export function getQueryParams(req: IncomingMessage): URLSearchParams {
  const url = req.url || '/'
  const idx = url.indexOf('?')
  return new URLSearchParams(idx >= 0 ? url.slice(idx + 1) : '')
}

export async function requireAdminUser(
  req: IncomingMessage,
  res: ServerResponse,
  supabase: SupabaseClient
): Promise<{ user: User; adminEmail: string; fullName: string | null } | null> {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!token) {
    sendJson(res, 401, { error: 'Administrator authentication token is required.' })
    return null
  }

  const { data: userResult, error: authError } = await supabase.auth.getUser(token)
  if (authError || !userResult?.user || !userResult.user.email) {
    sendJson(res, 401, { error: 'Invalid or expired administrator session.' })
    return null
  }

  const user = userResult.user
  const email = user.email!.trim().toLowerCase()

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('id, email, full_name, is_active, user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError) {
    sendJson(res, 500, { error: 'Unable to verify administrator privileges.' })
    return null
  }

  if (!adminRow) {
    sendJson(res, 403, {
      error:
        'Access denied. Your authenticated user ID is not linked to an authorized administrator record.',
    })
    return null
  }

  if (!adminRow.is_active) {
    sendJson(res, 403, { error: 'Access denied. Administrator account is inactive.' })
    return null
  }

  if (String(adminRow.user_id || '') !== user.id) {
    sendJson(res, 403, { error: 'Access denied. Administrator user ID mismatch.' })
    return null
  }

  if (String(adminRow.email || '').trim().toLowerCase() !== email) {
    sendJson(res, 403, { error: 'Access denied. Administrator email mismatch.' })
    return null
  }

  return {
    user,
    adminEmail: email,
    fullName: adminRow.full_name ? String(adminRow.full_name) : null,
  }
}
