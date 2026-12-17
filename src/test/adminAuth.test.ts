// @vitest-environment node
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { provisionAdminAccount, validateAdminPassword } from '../../server/adminProvision'
import { applyCors, isAllowedCorsOrigin, requireAdminUser } from '../../server/http'

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: '',
    setHeader(name: string, val: string) {
      this.headers[name] = val
    },
    end(chunk?: string) {
      if (chunk) this.body = chunk
    },
  }
  return res as unknown as ServerResponse & { statusCode: number; body: string }
}

function createMockReq(
  authHeader?: string,
  extraHeaders?: Record<string, string>,
  method = 'GET'
): IncomingMessage {
  return {
    method,
    headers: {
      ...(authHeader ? { authorization: authHeader } : {}),
      ...(extraHeaders || {}),
    },
  } as unknown as IncomingMessage
}

function createAuthVerificationMock(opts: {
  authUser?: { id: string; email?: string } | null
  authError?: { message: string } | null
  adminRow?: {
    id: string
    user_id: string | null
    email: string
    full_name: string | null
    is_active: boolean
  } | null
}) {
  const maybeSingle = vi.fn().mockResolvedValue({ data: opts.adminRow ?? null, error: null })
  const eq = vi.fn().mockReturnValue({ maybeSingle })
  const select = vi.fn().mockReturnValue({ eq })
  const from = vi.fn().mockReturnValue({ select })

  return {
    supabase: {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: opts.authUser ?? null },
          error: opts.authError ?? null,
        }),
      },
      from,
    } as unknown as SupabaseClient,
    spies: { eq, from },
  }
}

describe('requireAdminUser strict Auth user_id authorization', () => {
  it('returns 401 when Bearer token is missing or invalid', async () => {
    const { supabase } = createAuthVerificationMock({})
    const resMissing = createMockRes()
    const resultMissing = await requireAdminUser(createMockReq(), resMissing, supabase)
    expect(resultMissing).toBeNull()
    expect(resMissing.statusCode).toBe(401)

    const { supabase: badJwtSupabase } = createAuthVerificationMock({
      authUser: null,
      authError: { message: 'JWT expired' },
    })
    const resInvalid = createMockRes()
    const resultInvalid = await requireAdminUser(
      createMockReq('Bearer bad-token'),
      resInvalid,
      badJwtSupabase
    )
    expect(resultInvalid).toBeNull()
    expect(resInvalid.statusCode).toBe(401)
  })

  it('rejects authenticated user when no admin_users row matches user.id (403)', async () => {
    const { supabase, spies } = createAuthVerificationMock({
      authUser: { id: 'auth-uid-999', email: 'guest@example.com' },
      adminRow: null,
    })

    const res = createMockRes()
    const result = await requireAdminUser(createMockReq('Bearer valid-jwt'), res, supabase)
    expect(result).toBeNull()
    expect(res.statusCode).toBe(403)
    expect(spies.eq).toHaveBeenCalledWith('user_id', 'auth-uid-999')
  })

  it('rejects inactive admin or email/user_id mismatches (403)', async () => {
    const { supabase: inactiveSupabase } = createAuthVerificationMock({
      authUser: { id: 'uid-1', email: 'admin@galaxycottage.com' },
      adminRow: {
        id: 'row-1',
        user_id: 'uid-1',
        email: 'admin@galaxycottage.com',
        full_name: 'Hotel Admin',
        is_active: false,
      },
    })
    const resInactive = createMockRes()
    expect(
      await requireAdminUser(createMockReq('Bearer jwt-1'), resInactive, inactiveSupabase)
    ).toBeNull()
    expect(resInactive.statusCode).toBe(403)

    const { supabase: mismatchUidSupabase } = createAuthVerificationMock({
      authUser: { id: 'uid-1', email: 'admin@galaxycottage.com' },
      adminRow: {
        id: 'row-1',
        user_id: 'uid-other',
        email: 'admin@galaxycottage.com',
        full_name: 'Hotel Admin',
        is_active: true,
      },
    })
    const resMismatchUid = createMockRes()
    expect(
      await requireAdminUser(createMockReq('Bearer jwt-2'), resMismatchUid, mismatchUidSupabase)
    ).toBeNull()
    expect(resMismatchUid.statusCode).toBe(403)

    const { supabase: mismatchEmailSupabase } = createAuthVerificationMock({
      authUser: { id: 'uid-1', email: 'attacker@example.com' },
      adminRow: {
        id: 'row-1',
        user_id: 'uid-1',
        email: 'admin@galaxycottage.com',
        full_name: 'Hotel Admin',
        is_active: true,
      },
    })
    const resMismatchEmail = createMockRes()
    expect(
      await requireAdminUser(
        createMockReq('Bearer jwt-3'),
        resMismatchEmail,
        mismatchEmailSupabase
      )
    ).toBeNull()
    expect(resMismatchEmail.statusCode).toBe(403)
  })

  it('grants access only when Auth user.id, email, and active admin_users record match', async () => {
    const { supabase } = createAuthVerificationMock({
      authUser: { id: 'uid-admin-1', email: 'Admin@GalaxyCottage.com' },
      adminRow: {
        id: 'row-1',
        user_id: 'uid-admin-1',
        email: 'admin@galaxycottage.com',
        full_name: 'General Manager',
        is_active: true,
      },
    })

    const res = createMockRes()
    const authorized = await requireAdminUser(createMockReq('Bearer good-jwt'), res, supabase)
    expect(authorized).not.toBeNull()
    expect(authorized?.user.id).toBe('uid-admin-1')
    expect(authorized?.adminEmail).toBe('admin@galaxycottage.com')
    expect(authorized?.fullName).toBe('General Manager')
  })
})

describe('provisionAdminAccount server-side provisioning & duplicate protection', () => {
  it('enforces strong passwords and valid emails', () => {
    expect(() => validateAdminPassword('short1')).toThrow(/at least 10 characters/i)
    expect(() => validateAdminPassword('onlyletterslong')).toThrow(/letters and numbers/i)
    expect(validateAdminPassword('GalaxyCottage2026!')).toBe('GalaxyCottage2026!')
  })

  it('creates a new Auth user and links user_id into public.admin_users cleanly', async () => {
    const insertSingle = vi.fn().mockResolvedValue({ data: { id: 'admin-row-1' }, error: null })
    const insertSelect = vi.fn().mockReturnValue({ single: insertSingle })
    const insert = vi.fn().mockReturnValue({ select: insertSelect })

    const ilike = vi.fn().mockResolvedValue({ data: [], error: null })
    const uidMaybeSingle = vi.fn().mockResolvedValue({ data: null, error: null })
    const uidEq = vi.fn().mockReturnValue({ maybeSingle: uidMaybeSingle })

    const select = vi.fn().mockReturnValue({ ilike, eq: uidEq })
    const from = vi.fn().mockReturnValue({ select, insert })

    const createUser = vi.fn().mockResolvedValue({
      data: { user: { id: 'auth-new-123', email: 'boss@galaxycottage.com' } },
      error: null,
    })

    const supabase = {
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({ data: { users: [] }, error: null }),
          createUser,
        },
      },
      from,
    } as unknown as SupabaseClient

    const res = await provisionAdminAccount(supabase, {
      email: 'Boss@GalaxyCottage.com',
      password: 'StrongPassword2026',
      fullName: 'Managing Director',
    })

    expect(res.action).toBe('created')
    expect(res.authUserId).toBe('auth-new-123')
    expect(res.adminRecordId).toBe('admin-row-1')
    expect(res.email).toBe('boss@galaxycottage.com')
    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'boss@galaxycottage.com',
        email_confirm: true,
      })
    )
    expect(insert).toHaveBeenCalledWith({
      user_id: 'auth-new-123',
      email: 'boss@galaxycottage.com',
      full_name: 'Managing Director',
      is_active: true,
    })
  })

  it('reuses existing Auth user & links existing unlinked admin_users row without creating duplicates', async () => {
    const updateSingle = vi.fn().mockResolvedValue({ data: { id: 'existing-row-1' }, error: null })
    const updateSelect = vi.fn().mockReturnValue({ single: updateSingle })
    const updateEq = vi.fn().mockReturnValue({ select: updateSelect })
    const update = vi.fn().mockReturnValue({ eq: updateEq })
    const insert = vi.fn()

    const ilike = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'existing-row-1',
          user_id: null,
          email: 'owner@galaxycottage.com',
          full_name: null,
          is_active: false,
        },
      ],
      error: null,
    })
    const uidMaybeSingle = vi.fn().mockResolvedValue({ data: null, error: null })
    const uidEq = vi.fn().mockReturnValue({ maybeSingle: uidMaybeSingle })

    const select = vi.fn().mockReturnValue({ ilike, eq: uidEq })
    const from = vi.fn().mockReturnValue({ select, update, insert })

    const createUser = vi.fn()
    const supabase = {
      auth: {
        admin: {
          listUsers: vi.fn().mockResolvedValue({
            data: {
              users: [{ id: 'existing-auth-uid', email: 'owner@galaxycottage.com' }],
            },
            error: null,
          }),
          createUser,
        },
      },
      from,
    } as unknown as SupabaseClient

    const res = await provisionAdminAccount(supabase, {
      email: 'owner@galaxycottage.com',
      fullName: 'Hotel Owner',
    })

    expect(res.action).toBe('linked_existing')
    expect(res.authUserId).toBe('existing-auth-uid')
    expect(createUser).not.toHaveBeenCalled()
    expect(insert).not.toHaveBeenCalled()
    expect(update).toHaveBeenCalledWith({
      user_id: 'existing-auth-uid',
      email: 'owner@galaxycottage.com',
      full_name: 'Hotel Owner',
      is_active: true,
    })
  })
})

describe('CORS origin allowlist enforcement', () => {
  it('allows primary custom domain, old vercel domain, and localhost origins and rejects arbitrary external origins', () => {
    expect(isAllowedCorsOrigin('https://galaxycottage.com.ng')).toBe(true)
    expect(isAllowedCorsOrigin('https://www.galaxycottage.com.ng')).toBe(true)
    expect(isAllowedCorsOrigin('https://galaxy-cottage-hotel.vercel.app')).toBe(true)
    expect(isAllowedCorsOrigin('http://localhost:5173')).toBe(true)
    expect(isAllowedCorsOrigin('http://127.0.0.1:4173')).toBe(true)
    expect(isAllowedCorsOrigin('https://evil-site.example')).toBe(false)
    expect(isAllowedCorsOrigin('https://galaxycottage.com.ng.evil.com')).toBe(false)
    expect(isAllowedCorsOrigin('https://galaxy-cottage-hotel.vercel.app.evil.com')).toBe(false)

    const allowedRes = createMockRes()
    const allowedReq = createMockReq(undefined, { origin: 'https://galaxycottage.com.ng' })
    expect(applyCors(allowedReq, allowedRes)).toBe(false)
    const headersObj = (allowedRes as unknown as { headers: Record<string, string> }).headers
    expect(headersObj['Access-Control-Allow-Origin']).toBe('https://galaxycottage.com.ng')
    expect(headersObj['Access-Control-Allow-Origin']).not.toBe('*')

    const deniedRes = createMockRes()
    const deniedReq = createMockReq(undefined, { origin: 'https://evil-site.example' })
    expect(applyCors(deniedReq, deniedRes)).toBe(true)
    expect(deniedRes.statusCode).toBe(403)
    const deniedHeaders = (deniedRes as unknown as { headers: Record<string, string> }).headers
    expect(deniedHeaders['Access-Control-Allow-Origin']).toBeUndefined()
  })
})
