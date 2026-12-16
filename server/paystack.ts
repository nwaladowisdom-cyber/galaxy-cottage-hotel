import crypto from 'node:crypto'

export interface PaystackInitializeParams {
  secretKey: string
  email: string
  amountKobo: number
  reference: string
  callbackUrl: string
  metadata: Record<string, unknown>
}

export interface PaystackInitializeResponse {
  authorization_url: string
  access_code: string
  reference: string
}

export interface PaystackVerifyData {
  id?: number | string
  status: string
  reference: string
  amount: number
  currency: string
  channel?: string
  gateway_response?: string
  paid_at?: string | null
  created_at?: string | null
}

export type PaystackEvaluation =
  | {
      kind: 'paid'
      reference: string
      amountKobo: number
      currency: string
      channel: string | null
      gatewayResponse: string | null
      transactionId: string | null
      paidAt: string
    }
  | {
      kind: 'failed'
      reference: string
      reason: string
      gatewayResponse: string | null
    }
  | {
      kind: 'pending'
      reference: string
      paystackStatus: string
      reason: string
      gatewayResponse: string | null
    }

export function verifyPaystackSignature(
  rawBody: string | Buffer,
  signatureHeader: string | string[] | undefined,
  secretKey: string
): boolean {
  if (!signatureHeader || !secretKey) return false
  const received = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader
  if (!received) return false

  const expected = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex')
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(received.trim().toLowerCase(), 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function evaluatePaystackTransaction(
  data: PaystackVerifyData,
  expectedAmountKobo: number,
  expectedCurrency = 'NGN'
): PaystackEvaluation {
  const status = String(data.status || '').toLowerCase()
  const reference = String(data.reference || '')
  const gatewayResponse = data.gateway_response ? String(data.gateway_response) : null

  if (status === 'success') {
    const currency = String(data.currency || '').toUpperCase()
    const amount = Number(data.amount)

    if (currency !== expectedCurrency.toUpperCase()) {
      return {
        kind: 'failed',
        reference,
        reason: `Currency mismatch: expected ${expectedCurrency}, got ${currency || 'unknown'}.`,
        gatewayResponse,
      }
    }

    if (!Number.isFinite(amount) || amount !== expectedAmountKobo) {
      return {
        kind: 'failed',
        reference,
        reason: `Amount mismatch: expected ${expectedAmountKobo} kobo, got ${amount} kobo.`,
        gatewayResponse,
      }
    }

    return {
      kind: 'paid',
      reference,
      amountKobo: amount,
      currency,
      channel: data.channel ? String(data.channel) : null,
      gatewayResponse,
      transactionId: data.id != null ? String(data.id) : null,
      paidAt: data.paid_at || new Date().toISOString(),
    }
  }

  if (status === 'failed' || status === 'reversed') {
    return {
      kind: 'failed',
      reference,
      reason: gatewayResponse || 'Payment was declined or failed on Paystack.',
      gatewayResponse,
    }
  }

  const friendlyPendingReason =
    status === 'abandoned'
      ? 'Payment was not completed on the Paystack checkout page.'
      : gatewayResponse || 'Payment is still awaiting confirmation from Paystack.'

  return {
    kind: 'pending',
    reference,
    paystackStatus: status || 'pending',
    reason: friendlyPendingReason,
    gatewayResponse,
  }
}

export async function initializePaystackTransaction(
  params: PaystackInitializeParams
): Promise<PaystackInitializeResponse> {
  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      currency: 'NGN',
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  })

  const payload = (await res.json().catch(() => null)) as {
    status?: boolean
    message?: string
    data?: PaystackInitializeResponse
  } | null

  if (!res.ok || !payload?.status || !payload.data?.authorization_url) {
    throw new Error(payload?.message || `Paystack initialization failed (HTTP ${res.status}).`)
  }

  return payload.data
}

export async function verifyPaystackTransaction(params: {
  secretKey: string
  reference: string
}): Promise<PaystackVerifyData> {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(params.reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${params.secretKey}`,
        'Content-Type': 'application/json',
      },
    }
  )

  const payload = (await res.json().catch(() => null)) as {
    status?: boolean
    message?: string
    data?: PaystackVerifyData
  } | null

  if (!res.ok || !payload?.status || !payload.data) {
    throw new Error(payload?.message || `Unable to verify transaction reference with Paystack (HTTP ${res.status}).`)
  }

  return payload.data
}
