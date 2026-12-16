// @vitest-environment node
import crypto from 'node:crypto'
import { afterEach, describe, expect, it } from 'vitest'
import { getServerConfig } from '../../server/env'
import { evaluatePaystackTransaction, verifyPaystackSignature } from '../../server/paystack'

describe('Paystack Server Verification, Webhook Signatures & Live-Mode Safety', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('verifies valid Paystack HMAC SHA-512 webhook signatures and rejects tampered payloads', () => {
    const secret = 'sk_test_1234567890abcdef'
    const payload = JSON.stringify({
      event: 'charge.success',
      data: {
        id: 9012345,
        reference: 'GCPAY-20261214-ABCD1234',
        amount: 24000000,
        currency: 'NGN',
        status: 'success',
      },
    })

    const validSignature = crypto.createHmac('sha512', secret).update(payload).digest('hex')

    expect(verifyPaystackSignature(payload, validSignature, secret)).toBe(true)
    expect(verifyPaystackSignature(`${payload} `, validSignature, secret)).toBe(false)
    expect(verifyPaystackSignature(payload, 'invalid-signature', secret)).toBe(false)
    expect(verifyPaystackSignature(payload, undefined, secret)).toBe(false)
  })

  it('evaluates Paystack transactions: accepts exact match, rejects tampered amount/currency, and handles failed & abandoned', () => {
    const expectedKobo = 12000000 // ₦120,000

    const paid = evaluatePaystackTransaction(
      {
        id: 1,
        status: 'success',
        reference: 'REF-1',
        amount: 12000000,
        currency: 'NGN',
        channel: 'card',
        gateway_response: 'Successful',
      },
      expectedKobo
    )
    expect(paid.kind).toBe('paid')

    // Underpayment / tampered amount must NEVER verify as paid
    const tamperedAmount = evaluatePaystackTransaction(
      {
        id: 2,
        status: 'success',
        reference: 'REF-2',
        amount: 10000,
        currency: 'NGN',
      },
      expectedKobo
    )
    expect(tamperedAmount.kind).toBe('failed')

    // Wrong currency must fail
    const wrongCurrency = evaluatePaystackTransaction(
      {
        id: 3,
        status: 'success',
        reference: 'REF-3',
        amount: 12000000,
        currency: 'USD',
      },
      expectedKobo
    )
    expect(wrongCurrency.kind).toBe('failed')

    // Failed transaction
    const failed = evaluatePaystackTransaction(
      {
        id: 4,
        status: 'failed',
        reference: 'REF-4',
        amount: 12000000,
        currency: 'NGN',
        gateway_response: 'Declined by issuer',
      },
      expectedKobo
    )
    expect(failed.kind).toBe('failed')

    // Abandoned checkout keeps booking pending (unconfirmed)
    const abandoned = evaluatePaystackTransaction(
      {
        id: 5,
        status: 'abandoned',
        reference: 'REF-5',
        amount: 12000000,
        currency: 'NGN',
      },
      expectedKobo
    )
    expect(abandoned.kind).toBe('pending')
    if (abandoned.kind === 'pending') {
      expect(abandoned.paystackStatus).toBe('abandoned')
    }
  })

  it('blocks live Paystack secret keys while PAYSTACK_ALLOW_LIVE is false', () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key'
    process.env.PAYSTACK_SECRET_KEY = 'sk_live_should_be_blocked'
    process.env.PAYSTACK_ALLOW_LIVE = 'false'

    expect(() => getServerConfig({ requirePaystack: true })).toThrow(/Live Paystack key blocked/i)

    process.env.PAYSTACK_SECRET_KEY = 'sk_test_valid_test_key'
    const cfg = getServerConfig({ requirePaystack: true })
    expect(cfg.paystackMode).toBe('test')
  })
})
