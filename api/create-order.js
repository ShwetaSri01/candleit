import { randomUUID } from 'node:crypto'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return res.status(500).json({ error: 'Payment gateway is not configured' })

  const amount = Number(req.body?.amount)
  if (!Number.isSafeInteger(amount) || amount < 100) {
    return res.status(400).json({ error: 'Amount must be at least 100 paise' })
  }

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency: 'INR',
        receipt: 'candleit_' + randomUUID().replaceAll('-', '').slice(0, 32),
      }),
    })
    const data = await response.json()
    if (!response.ok) {
      const status = response.status === 401 ? 401 : 500
      return res.status(status).json({ error: data.error?.description || 'Unable to create Razorpay order' })
    }
    return res.status(200).json({ order_id: data.id, amount: data.amount, currency: data.currency })
  } catch {
    return res.status(500).json({ error: 'Razorpay order creation failed' })
  }
}
