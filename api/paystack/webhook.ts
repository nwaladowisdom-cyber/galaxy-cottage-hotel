import type { VercelRequest, VercelResponse } from '@vercel/node'
import { settleVerifiedPaystackPayment } from '../../server/bookingService.js'
import { createSupabaseAdmin, getServerConfig } from '../../server/env.js'
import { readRawBody, sendJson } from '../../server/http.js'
import {
  verifyPaystackSignature,
  verifyPaystackTransaction,
  type PaystackVerifyData,
} from '../../server/paystack.js'

export const config = {
  api: {
    bodyParser: false,
  },
}

interface PaystackWebhookPayload {
  event?: string
  data?: PaystackVerifyData & {
    id?: number | string
    transaction_reference?: string
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }

  try {
    const serverConfig = getServerConfig({ requirePaystack: true })
    const rawBody = await readRawBody(req)
    const signature = req.headers['x-paystack-signature']

    if (!verifyPaystackSignature(rawBody, signature, serverConfig.paystackSecretKey)) {
      return sendJson(res, 401, { error: 'Invalid Paystack webhook signature.' })
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as PaystackWebhookPayload
    const eventType = String(payload.event || '').trim()
    const data = payload.data

    if (!eventType || !data) {
      return sendJson(res, 400, { error: 'Malformed webhook payload.' })
    }

    const reference = String(data.reference || data.transaction_reference || '').trim()
    const eventKey = `${eventType}:${String(data.id || '')}:${reference}`

    const supabase = createSupabaseAdmin()

    // Duplicate webhook protection via unique event_key
    const { error: dedupeError } = await supabase.from('paystack_webhook_events').insert({
      event_key: eventKey,
      event_type: eventType,
      reference: reference || null,
      payload,
    })

    if (dedupeError) {
      if (dedupeError.code === '23505') {
        return sendJson(res, 200, { received: true, duplicate: true })
      }
      return sendJson(res, 500, { error: dedupeError.message })
    }

    if (eventType === 'charge.success' && reference) {
      // Defense in depth: re-query Paystack verify API directly before settling
      const verifiedTx = await verifyPaystackTransaction({
        secretKey: serverConfig.paystackSecretKey,
        reference,
      })
      const result = await settleVerifiedPaystackPayment(supabase, reference, verifiedTx)
      return sendJson(res, 200, {
        received: true,
        duplicate: false,
        outcome: result.outcome,
      })
    }

    if (eventType === 'charge.failed' && reference) {
      const result = await settleVerifiedPaystackPayment(supabase, reference, {
        ...data,
        status: 'failed',
        reference,
      })
      return sendJson(res, 200, {
        received: true,
        duplicate: false,
        outcome: result.outcome,
      })
    }

    if (eventType === 'refund.processed' && reference) {
      const { data: paymentRow } = await supabase
        .from('payments')
        .select('id, booking_id')
        .eq('reference', reference)
        .maybeSingle()

      if (paymentRow) {
        await supabase
          .from('payments')
          .update({
            status: 'refunded',
            gateway_response: 'Refund processed via Paystack',
            raw_payload: data,
          })
          .eq('id', paymentRow.id)

        await supabase
          .from('bookings')
          .update({
            payment_status: 'refunded',
            booking_status: 'cancelled',
            cancelled_at: new Date().toISOString(),
            cancellation_reason: 'Paystack refund processed',
          })
          .eq('id', paymentRow.booking_id)
      }

      return sendJson(res, 200, { received: true, duplicate: false, outcome: 'refunded' })
    }

    return sendJson(res, 200, { received: true, duplicate: false, ignored: true })
  } catch (err) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Webhook processing error.',
    })
  }
}
