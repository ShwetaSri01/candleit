const PRODUCT_PRICES = { amber: 799, lavender: 749, bergamot: 849 }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret) return res.status(500).json({ error: 'Payment gateway is not configured on the server' })

  const items = req.body?.items
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'At least one valid cart item is required' })
  let subtotal = 0
  for (const item of items) {
    const price = PRODUCT_PRICES[item?.id]
    const quantity = item?.quantity
    if (!price || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ error: 'Invalid cart item or quantity' })
    subtotal += price * quantity
  }
  const shipping = subtotal > 999 ? 0 : 99
  const discount = req.body?.couponCode === 'WARM10' ? Math.round(subtotal * 0.1) : 0
  const amount = Math.round((subtotal - discount + shipping) * 100)
  if (!Number.isSafeInteger(amount) || amount < 100) return res.status(400).json({ error: 'Amount must be at least 100 paise' })

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(keyId + ':' + keySecret).toString('base64'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency: 'INR', receipt: 'candleit_' + crypto.randomUUID().replaceAll('-', '').slice(0, 32) }),
    })
    const data = await response.json()
    if (!response.ok) return res.status(response.status === 401 ? 401 : 500).json({ error: data.error?.description || 'Unable to create Razorpay order' })
    return res.status(200).json({ order_id: data.id, amount: data.amount, currency: data.currency })
  } catch {
    return res.status(500).json({ error: 'Razorpay order creation failed' })
  }
}
