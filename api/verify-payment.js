import { createHmac, timingSafeEqual } from 'node:crypto'

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}
  if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(value => typeof value === 'string' && value.length > 0)) {
    return res.status(400).json({ success: false, error: 'Missing payment verification fields' })
  }
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret) return res.status(500).json({ success: false, error: 'Payment verification is not configured' })

  const expected = createHmac('sha256', secret)
    .update(razorpay_order_id + '|' + razorpay_payment_id)
    .digest('hex')
  const expectedBuffer = Buffer.from(expected, 'hex')
  const receivedBuffer = Buffer.from(razorpay_signature, 'hex')
  const valid = expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer)
  if (!valid) return res.status(400).json({ success: false, error: 'Payment signature verification failed' })
  return res.status(200).json({ success: true, payment_id: razorpay_payment_id, order_id: razorpay_order_id })
}
