import { createHmac, timingSafeEqual } from 'node:crypto'

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false, error: 'Method not allowed' })
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {}
  if (![orderId, paymentId, signature].every(value => typeof value === 'string' && value.length > 0)) {
    return res.status(400).json({ success: false, error: 'Missing payment verification fields' })
  }
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) return res.status(500).json({ success: false, error: 'Payment verification is not configured on the server' })
  const expected = createHmac('sha256', secret).update(orderId + '|' + paymentId).digest()
  const received = Buffer.from(signature, 'hex')
  const valid = received.length === expected.length && timingSafeEqual(expected, received)
  if (!valid) return res.status(400).json({ success: false, error: 'Payment signature verification failed' })
  return res.status(200).json({ success: true, payment_id: paymentId, order_id: orderId })
}
