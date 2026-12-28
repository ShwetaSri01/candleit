import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const glyphs: Record<string, ReactNode> = {
  flame: <path d="M12 22c-4 0-7-2.8-7-7 0-3.2 2-5.6 4-7 .2 2 1 3 2 3 2-2 2.5-5 1.5-9 4.6 3 7.5 7.7 7.5 12.6 0 4.2-3.1 7.4-8 7.4Zm0 0c-1.7 0-3-1.3-3-3 0-1.5 1.1-2.9 3-4 1.9 1.1 3 2.5 3 4 0 1.7-1.3 3-3 3Z"/>,
  bag: <><path d="M5 8h14l1.5 13h-17L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.1A8.5 8.5 0 1 1 21 11.5ZM8 11.5h8M8 14.5h5"/>,
  arrow: <path d="M3.5 12h16m-6-6 6 6-6 6"/>,
  leaf: <path d="M20 4c.8 10-2.2 15-9 15a6 6 0 0 1-6-6c0-6.8 5-9.8 15-9ZM3.5 21 15 9.5"/>,
  truck: <><path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></>,
  gift: <><path d="M3 8h18v4H3zm2 4v9h14v-9M12 8v13M12 8H8.5A2.5 2.5 0 1 1 11 5.5L12 8Zm0 0h3.5A2.5 2.5 0 1 0 13 5.5L12 8Z"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  minus: <path d="M5 12h14"/>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
}
function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{glyphs[name]}</svg>
}

const products = [
  { id: 'amber', name: 'Amber & Sandalwood', notes: 'Warm amber · Sandalwood · Vanilla', description: 'Soft vanilla and golden amber settle into smooth sandalwood. A warm, woody scent for winding down.', family: 'Woody', price: 799, badge: 'BESTSELLER', size: 180, burn: 40, occasion: 'Everyday' },
  { id: 'lavender', name: 'Lavender Haze', notes: 'French lavender · White sage · Musk', description: 'Fresh lavender gives way to soft white sage and a clean musk finish. Light it to ease into a quiet evening.', family: 'Floral', price: 749, badge: '', size: 150, burn: 32, occasion: 'Relaxation' },
  { id: 'bergamot', name: 'Bergamot & Basil', notes: 'Bergamot · Sweet basil · Cedar', description: 'Bright citrus and just-picked basil mellow into cedar. A fresh, green scent for sunny mornings.', family: 'Fresh', price: 849, badge: 'NEW', size: 200, burn: 45, occasion: 'Gifting' },
]
type Product = typeof products[number]
type RazorpayCheckoutResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
type RazorpayOptions = {
  key: string; amount: number; currency: string; name: string; description: string; order_id: string
  prefill: { name: string; email: string; contact: string }; theme: { color: string }
  handler: (response: RazorpayCheckoutResponse) => void | Promise<void>; modal: { ondismiss: () => void }
}
type RazorpayInstance = { open: () => void; on: (event: 'payment.failed', handler: (response: { error?: { description?: string } }) => void) => void }
declare global { interface Window { Razorpay?: new (options: RazorpayOptions) => RazorpayInstance } }
async function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return true
  return new Promise(resolve => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}
type Page = 'home' | 'catalog' | 'cart' | 'checkout' | 'support'
const pages: Page[] = ['home', 'catalog', 'cart', 'checkout', 'support']
const getPage = (): Page => {
  const hash = window.location.hash.slice(1) as Page
  return pages.includes(hash) ? hash : 'home'
}
const money = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
const wrap = 'mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-16'
const primary = 'inline-flex min-h-12 items-center justify-center gap-3 bg-clay px-6 py-3 text-sm font-bold text-white hover:bg-[#74361e] disabled:cursor-not-allowed disabled:bg-[#745d51]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 border border-ink px-5 py-2 text-sm font-bold hover:bg-sand'
const control = 'min-h-11 w-full border border-line bg-white px-3 py-2 text-sm text-ink'
const eyebrow = 'text-sm font-bold uppercase tracking-[.19em] text-clay'
const panel = 'border border-line bg-[#fbf8f6] p-5 sm:p-7'
const N8N_WEBHOOK_URL = 'https://shwetasri.app.n8n.cloud/webhook/d93f1099-8702-4665-96f2-1da8a45c3b2e'

function getAgentReply(data: unknown): string {
  if (typeof data === 'string') return data
  if (Array.isArray(data)) {
    for (const item of data) {
      const reply = getAgentReply(item)
      if (reply) return reply
    }
    return ''
  }
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    for (const key of ['output', 'reply', 'response', 'text', 'message', 'answer']) {
      const value = record[key]
      if (typeof value === 'string' && value.trim()) return value
    }
    if (record.data !== undefined) return getAgentReply(record.data)
  }
  return ''
}

const supportTopics = [
  { label: 'Shipping & delivery', reply: 'This storefront preview shows ₹99 standard shipping within India, with free shipping on orders over ₹999. Delivery dates and tracking are not available in the demo.' },
  { label: 'Candle care', reply: 'Trim the wick to about 5 mm before each burn. Burn on a level, heat-safe surface, away from drafts, children and pets. Never leave a burning candle unattended.' },
  { label: 'Gifting & bulk orders', reply: 'You can add a gift message at checkout. For a bulk enquiry, include your quantity, budget and the date you need it by. This preview does not send enquiries to a team.' },
  { label: 'Returns & order help', reply: 'If your order arrives damaged, keep the packaging and take photos of the item. This demo cannot look up orders, file a return or connect you to an agent.' },
]

function Photo({ src, alt, className, hero = false }: { src: string; alt: string; className: string; hero?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className={`${className} grid place-items-center bg-[#34242c] text-[#fbf3e7]`} role="img" aria-label={alt}><Icon name="flame" size={42}/></div>
    : <img src={src} alt={alt} className={className} onError={() => setFailed(true)} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined}/>
}
function Brand({ className = '' }: { className?: string }) {
  return <a className={`inline-flex min-h-11 w-fit items-center gap-1.5 font-display text-[31px] font-semibold tracking-[-.07em] ${className}`} href="#home" aria-label="CandleIt home"><span className="text-clay"><Icon name="flame" size={26}/></span>Candle<span className="-ml-1.5 text-clay">It</span><span className="-ml-1 text-clay">.</span></a>
}
function ProductCard({ product: p, add, open }: { product: Product; add: (p: Product) => void; open: (p: Product) => void }) {
  return <article className="min-w-0">
    <button aria-label={`View ${p.name}`} onClick={() => open(p)} className="relative block w-full overflow-hidden bg-sand text-left">
      <Photo src={`/images/${p.id}.webp`} alt={`${p.name} CandleIt candle`} className="aspect-[1.22] w-full object-cover object-[center_48%] transition-transform duration-500 hover:scale-[1.04]"/>
      {p.badge && <span className="absolute left-3 top-3 bg-paper px-2.5 py-1.5 text-xs font-bold tracking-[.1em] text-ink">{p.badge}</span>}
    </button>
    <div className="mt-2 flex items-start justify-between gap-2">
      <div><button onClick={() => open(p)} className="min-h-11 text-left font-display text-[23px] leading-tight hover:text-clay">{p.name}</button><p className="text-sm text-muted">{p.notes}</p></div>
      <span className="pt-3 text-sm font-bold">{money(p.price)}</span>
    </div>
    <button onClick={() => add(p)} className={`${secondary} mt-4 w-full`}><Icon name="plus" size={16}/> Add to bag</button>
  </article>
}
function PageHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return <div className="mb-9"><p className={eyebrow}>{label}</p><h1 className="mt-2 font-display text-5xl tracking-[-.045em] sm:text-6xl">{title}</h1>{children && <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">{children}</p>}</div>
}
function Field({ label, name, type = 'text', autoComplete, pattern, inputMode }: { label: string; name: string; type?: string; autoComplete?: string; pattern?: string; inputMode?: 'numeric' | 'tel' }) {
  return <label className="grid gap-2 text-sm font-bold">{label}<input required className={control} name={name} type={type} autoComplete={autoComplete} pattern={pattern} inputMode={inputMode}/></label>
}

export default function App() {
  const [page, setPage] = useState(getPage)
  const [bag, setBag] = useState<Record<string, number>>({})
  const [notice, setNotice] = useState('')
  const [detail, setDetail] = useState<Product | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const main = useRef<HTMLElement>(null)
  const [query, setQuery] = useState('')
  const [family, setFamily] = useState('All scents')
  const [size, setSize] = useState('All sizes')
  const [occasion, setOccasion] = useState('All occasions')
  const [budget, setBudget] = useState('Any price')
  const [sort, setSort] = useState('Featured')
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(false)
  const [couponFeedback, setCouponFeedback] = useState('')
  const [gift, setGift] = useState(false)
  const [method, setMethod] = useState('UPI')
  const [order, setOrder] = useState<{ name: string; total: number; paymentId: string; giftNote: string } | null>(null)
  const [paymentPending, setPaymentPending] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<{ owner: boolean; text: string }[]>([])
  const [chatPending, setChatPending] = useState(false)
  const chatSessionId = useRef(`candleit-${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const transcript = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function navigate() { setPage(getPage()); window.scrollTo(0, 0); main.current?.focus() }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = page === 'home' ? 'CandleIt — A little light goes a long way' : `${{ catalog: 'Shop candles', cart: 'Your bag', checkout: 'Checkout', support: 'Chat support' }[page]} | CandleIt` }, [page])
  useEffect(() => { if (detail && !dialog.current?.open) dialog.current?.showModal() }, [detail])
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 2700); return () => clearTimeout(timer) }, [notice])
  useEffect(() => { if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight }, [messages])

  const items = products.filter(p => bag[p.id] > 0)
  const itemCount = items.reduce((n, p) => n + bag[p.id], 0)
  const subtotal = items.reduce((n, p) => n + p.price * bag[p.id], 0)
  const shipping = subtotal === 0 || subtotal > 999 ? 0 : 99
  const savings = discount ? Math.round(subtotal * .1) : 0
  const total = subtotal - savings + shipping
  function update(p: Product, amount: number) {
    setBag(prev => ({ ...prev, [p.id]: Math.max(0, (prev[p.id] ?? 0) + amount) }))
    setOrder(null)
  }
  function add(p: Product) { update(p, 1); setNotice(`${p.name} added to your bag.`) }
  const filtered = products.filter(p => `${p.name} ${p.notes}`.toLowerCase().includes(query.trim().toLowerCase())
    && (family === 'All scents' || p.family === family)
    && (size === 'All sizes' || (size === '150–179 g' ? p.size < 180 : p.size >= 180))
    && (occasion === 'All occasions' || p.occasion === occasion)
    && (budget === 'Any price' || (budget === 'Under ₹800' ? p.price < 800 : p.price >= 800)))
    .sort((a, b) => sort === 'Price: low to high' ? a.price - b.price : sort === 'Price: high to low' ? b.price - a.price : 0)

  async function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (paymentPending || itemCount === 0) return
    setPaymentError('')
    setPaymentPending(true)
    const data = new FormData(e.currentTarget)
    const customer = {
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      contact: String(data.get('phone')).trim(),
      giftNote: String(data.get('giftNote') ?? '').trim(),
    }
    try {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID
      if (!key) throw new Error('Razorpay is not configured. Add VITE_RAZORPAY_KEY_ID to the Vercel project environment variables.')
      const orderResponse = await fetch('/api/create-order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map(product => ({ id: product.id, quantity: bag[product.id] })), couponCode: discount ? 'WARM10' : '' }),
      })
      const created = await orderResponse.json()
      if (!orderResponse.ok) throw new Error(created.error || 'Unable to create payment order.')
      if (!created.order_id || !Number.isSafeInteger(created.amount) || created.amount < 100) throw new Error('The payment server returned an invalid order.')
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error('Razorpay Checkout could not be loaded. Please check your connection and try again.')
      const checkout = new window.Razorpay({
        key, amount: created.amount, currency: created.currency || 'INR', name: 'CandleIt',
        description: 'CandleIt order payment', order_id: created.order_id,
        prefill: { name: customer.name, email: customer.email, contact: customer.contact },
        theme: { color: '#70263b' },
        handler: async payment => {
          try {
            const verificationResponse = await fetch('/api/verify-payment', {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payment),
            })
            const verification = await verificationResponse.json()
            if (!verificationResponse.ok || !verification.success) throw new Error(verification.error || 'Payment verification failed. Please contact support before retrying.')
            setOrder({ name: customer.name, total: created.amount / 100, paymentId: payment.razorpay_payment_id, giftNote: customer.giftNote })
            setBag({}); setDiscount(false); setCoupon(''); setCouponFeedback(''); setGift(false)
            setPaymentPending(false)
            window.scrollTo(0, 0)
          } catch (error) {
            setPaymentError(error instanceof Error ? error.message : 'Payment verification failed.')
            setPaymentPending(false)
          }
        },
        modal: { ondismiss: () => { setPaymentPending(false); setPaymentError('Payment was cancelled. Your bag is unchanged.') } },
      })
      checkout.on('payment.failed', response => {
        setPaymentPending(false)
        setPaymentError(response.error?.description || 'Payment failed. Please try again.')
      })
      checkout.open()
    } catch (error) {
      setPaymentPending(false)
      setPaymentError(error instanceof Error ? error.message : 'Unable to start payment. Please try again.')
    }
  }
  async function send(text: string) {
    const message = text.trim()
    if (!message || chatPending) return
    setMessages(prev => [...prev, { owner: true, text: message }])
    setDraft('')
    setChatPending(true)
    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/plain' },
        body: JSON.stringify({
          chatInput: message,
          message,
          sessionId: chatSessionId.current,
        }),
      })
      if (!response.ok) throw new Error(`The chatbot service returned HTTP ${response.status}.`)
      const contentType = response.headers.get('content-type') ?? ''
      const data: unknown = contentType.includes('application/json')
        ? await response.json()
        : await response.text()
      const reply = getAgentReply(data)
      setMessages(prev => [...prev, {
        owner: false,
        text: reply || 'The chatbot received your message but did not return a readable reply. Please try again.',
      }])
    } catch (error) {
      setMessages(prev => [...prev, {
        owner: false,
        text: error instanceof Error && error.message
          ? `I couldn't reach the CandleIt assistant. ${error.message} Please try again.`
          : 'I couldn’t reach the CandleIt assistant. Please check your connection and try again.',
      }])
    } finally {
      setChatPending(false)
    }
  }

  const summary = <div className={panel}>
    <h2 className="font-display text-2xl">Order summary</h2>
    <dl className="mt-5 grid gap-3 text-sm"><div className="flex justify-between gap-3"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between gap-3"><dt>Standard shipping</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>{discount && <div className="flex justify-between gap-3 text-clay"><dt>WARM10 discount</dt><dd>−{money(savings)}</dd></div>}<div className="mt-2 flex justify-between gap-3 border-t border-line pt-4 text-base font-bold"><dt>Total</dt><dd>{money(total)}</dd></div></dl>
    {page === 'cart' && <><a href="#checkout" className={`${primary} mt-5 w-full`}>Continue to checkout <Icon name="arrow" size={18}/></a><p className="mt-3 text-sm text-muted">Free shipping on orders over ₹999.</p></>}
  </div>

  return <>
    <div className="bg-[#241c22] px-4 py-2.5 text-center text-sm text-[#fff4e6]">A little extra warmth — free shipping on orders over ₹999</div>
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className={`${wrap} grid grid-cols-[minmax(0,1fr)_auto] grid-rows-[64px_auto] items-center gap-x-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:grid-rows-[74px]`}>
        <Brand className="col-start-1 row-start-1"/>
        <nav aria-label="Main navigation" className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center justify-center gap-x-2 border-t border-line sm:gap-x-5 md:col-span-1 md:col-start-2 md:row-start-1 md:border-0">
          {([['home', 'Home'], ['catalog', 'Shop Candles'], ['support', 'Support']] as const).map(([id, title]) => <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined} className={`flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap border-b-2 px-2 text-sm font-bold hover:text-clay ${page === id ? 'border-clay text-clay' : 'border-transparent'}`}>{title}</a>)}
        </nav>
        <div className="col-start-2 row-start-1 flex justify-end md:col-start-3">
          <a href="#cart" aria-label={`Shopping bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`} aria-current={page === 'cart' ? 'page' : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-bold hover:bg-sand hover:text-clay ${page === 'cart' ? 'bg-sand text-clay' : ''}`}><Icon name="bag" size={20}/> Bag <span className="grid min-h-6 min-w-6 place-items-center rounded-full bg-sand px-1 text-xs">{itemCount}</span></a>
        </div>
      </div>
    </header>

    <main ref={main} tabIndex={-1} className="min-h-[52vh] outline-none">
      {page === 'home' && <>
        <section className="relative isolate flex min-h-[480px] items-center overflow-hidden bg-[#171419] text-[#fff5e7] lg:min-h-[535px]">
          <Photo hero src="/images/hero.webp" alt="Glowing amber CandleIt candle on a travertine plinth" className="absolute inset-0 -z-20 h-full w-full object-cover object-[63%_center] md:object-center"/>
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#171419]/95 via-[#2a1720]/70 to-transparent md:from-[#171419]/70 md:via-transparent"/>
          <div className={`${wrap} py-14 sm:py-20`}>
            <p className="mb-5 flex items-center gap-3 text-sm font-bold uppercase tracking-[.23em] text-[#d8bd83]"><span className="h-px w-7 bg-[#d8bd83]"/> Hand-poured in India</p>
            <h1 className="max-w-xl font-display text-[clamp(3.15rem,6vw,5.5rem)] leading-[1.02] tracking-[-.048em]">A little light goes<br className="hidden sm:block"/> <em className="font-normal text-[#d8bd83]">a long way.</em></h1>
            <p className="mt-6 max-w-[345px] text-[16px] leading-[1.65] text-[#fff1e1]">Thoughtfully crafted candles for slow mornings, softer evenings, and all the moments in between.</p>
            <a href="#catalog" className="mt-8 inline-flex min-h-12 items-center gap-4 bg-[#d8bd83] px-6 py-3 text-sm font-bold text-[#241c22] hover:bg-white">Shop the collection <Icon name="arrow" size={19}/></a>
          </div>
        </section>
        <div className="border-b border-line bg-sand">
          <div className={`${wrap} grid grid-cols-2 items-center justify-center gap-x-2 gap-y-3 py-4 sm:grid-cols-4 sm:py-5`}>
            {[['flame', 'Hand-poured in India'], ['leaf', 'Natural soy wax'], ['gift', 'Made for gifting'], ['truck', 'Ships across India']].map(([icon, label], i) => <div key={label} className={`flex items-center justify-center gap-2 text-center text-sm font-semibold sm:gap-3 ${i ? 'sm:border-l sm:border-[#d8c7b4]' : ''}`}><span className="text-clay"><Icon name={icon} size={20}/></span>{label}</div>)}
          </div>
        </div>
        <section className={`${wrap} py-12 sm:py-15`}>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-x-5 gap-y-3"><div><p className={eyebrow}>The CandleIt edit</p><h2 className="mt-2 font-display text-4xl tracking-[-.04em] sm:text-[49px]">Find your kind of glow.</h2></div><a href="#catalog" className="inline-flex min-h-11 items-center gap-2 border-b border-clay text-sm font-bold text-clay">View all candles <Icon name="arrow" size={18}/></a></div>
          <div className="grid gap-7 sm:grid-cols-3 sm:gap-5">{products.map(p => <ProductCard key={p.id} product={p} add={add} open={setDetail}/>)}</div>
        </section>
        <section className="border-y border-line bg-sand"><div className={`${wrap} grid gap-6 py-12 md:grid-cols-2 md:items-center`}><div><p className={eyebrow}>Our story</p><h2 className="mt-2 font-display text-4xl tracking-tight">Made for the moments in between.</h2></div><p className="max-w-[52ch] text-base leading-relaxed text-muted">CandleIt is built around a simple ritual: light a candle and take a moment for yourself. We pair natural soy wax with familiar, layered scents, hand-poured in small batches in India.</p></div></section>
      </>}

      {page === 'catalog' && <section className={`${wrap} py-12 sm:py-16`}>
        <PageHeading label="The collection" title="Shop candles">From warm woods to bright citrus, find a scent that feels right at home.</PageHeading>
        <div className="grid gap-4 border-y border-line py-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-2 text-sm font-bold">Search candles<span className="relative"><span className="absolute left-3 top-3 text-clay"><Icon name="search" size={19}/></span><input className={`${control} pl-10`} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try lavender or vanilla"/></span></label>
          {([
            ['Scent family', family, setFamily, ['All scents', 'Woody', 'Floral', 'Fresh']],
            ['Price', budget, setBudget, ['Any price', 'Under ₹800', '₹800 and up']],
            ['Size', size, setSize, ['All sizes', '150–179 g', '180 g and up']],
            ['Occasion', occasion, setOccasion, ['All occasions', 'Everyday', 'Relaxation', 'Gifting']],
            ['Sort by', sort, setSort, ['Featured', 'Price: low to high', 'Price: high to low']],
          ] as const).map(([label, value, change, options]) => <label key={label} className="grid gap-2 text-sm font-bold">{label}<select className={control} value={value} onChange={e => change(e.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>)}
        </div>
        <p className="my-5 text-sm text-muted" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'candle' : 'candles'}</p>
        {filtered.length ? <div className="grid gap-7 sm:grid-cols-3 sm:gap-5">{filtered.map(p => <ProductCard key={p.id} product={p} add={add} open={setDetail}/>)}</div> : <div className={panel}><p>No candles match those filters.</p><button className={`${secondary} mt-4`} onClick={() => { setQuery(''); setFamily('All scents'); setBudget('Any price'); setSize('All sizes'); setOccasion('All occasions'); setSort('Featured') }}>Reset filters</button></div>}
      </section>}

      {page === 'cart' && <section className={`${wrap} py-12 sm:py-16`}>
        <PageHeading label="Your picks" title="Shopping bag">{itemCount ? `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your bag` : 'Your bag is empty. Find a candle you’ll love coming home to.'}</PageHeading>
        {itemCount ? <div className="grid items-start gap-7 lg:grid-cols-[1.6fr_1fr]"><div>
          <ul className="border-t border-line">{items.map(p => <li key={p.id} className="flex flex-wrap items-center gap-4 border-b border-line py-4 sm:flex-nowrap">
            <Photo src={`/images/${p.id}.webp`} alt={p.name} className="h-22 w-20 shrink-0 object-cover"/>
            <div className="min-w-[130px] flex-1"><h2 className="font-display text-xl">{p.name}</h2><p className="mt-1 text-sm text-muted">{p.size} g · {money(p.price)} each</p></div>
            <div className="flex items-center border border-line"><button className="grid size-11 place-items-center hover:bg-sand" aria-label={`Decrease ${p.name} quantity`} onClick={() => update(p, -1)}><Icon name="minus" size={16}/></button><span className="min-w-5 text-center text-sm" aria-live="polite">{bag[p.id]}</span><button className="grid size-11 place-items-center hover:bg-sand" aria-label={`Increase ${p.name} quantity`} onClick={() => update(p, 1)}><Icon name="plus" size={16}/></button></div>
            <strong className="text-sm">{money(p.price * bag[p.id])}</strong><button aria-label={`Remove ${p.name}`} onClick={() => update(p, -bag[p.id])} className="grid size-11 place-items-center text-clay hover:bg-sand"><Icon name="close" size={17}/></button>
          </li>)}</ul>
          <form className="mt-6" onSubmit={e => { e.preventDefault(); const valid = coupon.trim().toUpperCase() === 'WARM10'; setDiscount(valid); setCouponFeedback(valid ? '10% off applied.' : 'That code isn’t valid. Try WARM10 for this demo.') }}>
            <label htmlFor="coupon" className="text-sm font-bold">Discount code</label><div className="mt-2 flex max-w-sm gap-2"><input id="coupon" className={`${control} min-w-0`} value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Try WARM10"/><button className={secondary}>Apply</button></div>
            <p className="mt-2 text-sm text-clay" aria-live="polite">{couponFeedback}</p>
          </form>
        </div>{summary}</div> : <a href="#catalog" className={primary}>Explore candles <Icon name="arrow" size={18}/></a>}
      </section>}

      {page === 'checkout' && <section className={`${wrap} py-12 sm:py-16`}>
        {order ? <><PageHeading label="Payment verified" title={`Thank you, ${order.name}`}>Your payment of {money(order.total)} was verified by Razorpay.</PageHeading><div className={`${panel} mb-6 max-w-lg text-sm`}><p><strong>Payment ID:</strong> <span className="break-all">{order.paymentId}</span></p>{order.giftNote && <p className="mt-2 break-words"><strong>Gift message:</strong> {order.giftNote}</p>}</div><a href="#catalog" className={primary}>Back to candles <Icon name="arrow" size={18}/></a></>
        : <><PageHeading label="Secure guest checkout" title="Checkout">Complete your delivery details, then pay securely through Razorpay. Your payment is verified by the CandleIt server.</PageHeading>
          {itemCount === 0 ? <a href="#catalog" className={primary}>Add candles to your bag <Icon name="arrow" size={18}/></a> : <div className="grid items-start gap-7 lg:grid-cols-[1.6fr_1fr]">
            <form className="grid gap-5" onSubmit={placeOrder}>
              <fieldset className={panel}><h2 className="mb-5 font-display text-2xl">Delivery details</h2><div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" name="name" autoComplete="name" pattern=".*\S.*"/><Field label="Email address" name="email" type="email" autoComplete="email"/>
                <div className="sm:col-span-2"><Field label="Street address" name="address" autoComplete="street-address"/></div>
                <Field label="City" name="city" autoComplete="address-level2"/><Field label="State" name="state" autoComplete="address-level1"/>
                <Field label="PIN code (6 digits)" name="pin" pattern="[1-9][0-9]{5}" inputMode="numeric" autoComplete="postal-code"/><Field label="Mobile number (10 digits)" name="phone" type="tel" pattern="[0-9]{10}" autoComplete="tel-national"/>
              </div><p className="mt-4 text-sm text-muted">Delivery country: India. The preview checks PIN format only.</p></fieldset>
              <div className={panel}><label className="flex min-h-11 items-center gap-3 text-sm font-bold"><input className="size-5 accent-clay" type="checkbox" checked={gift} onChange={e => setGift(e.target.checked)}/> Make it a gift</label>{gift && <label className="mt-3 grid gap-2 text-sm font-bold">Gift message<textarea name="giftNote" className={control} rows={3} maxLength={180} placeholder="Write a note for the recipient" /></label>}</div>
              <fieldset className={panel}><h2 className="mb-2 font-display text-2xl">Secure payment</h2><p className="text-sm leading-relaxed text-muted">Pay by UPI, card or net banking in the Razorpay checkout window. CandleIt never collects or stores your payment credentials.</p></fieldset>
              {paymentError && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{paymentError}</p>}
              <button type="submit" disabled={paymentPending} className={`${primary} justify-self-start`}>{paymentPending ? 'Preparing payment…' : `Pay ${money(total)}`} <Icon name="arrow" size={18}/></button>
            </form><div>{summary}<a href="#cart" className="inline-flex min-h-11 items-center text-sm font-bold text-clay underline">Back to your bag</a></div>
          </div>}
        </>}
      </section>}

      {page === 'support' && <section className={`${wrap} py-12 sm:py-16`}>
        <PageHeading label="CandleIt support" title="How can we help?">Ask about shipping, gifting or caring for your candle. This is an automated preview, not a live agent.</PageHeading>
        <div className="grid items-start gap-6 lg:grid-cols-[.8fr_1.5fr]">
          <aside className={panel}><h2 className="font-display text-2xl">Popular topics</h2><div className="mt-3 grid">{supportTopics.map(topic => <button key={topic.label} type="button" className="flex min-h-12 items-center justify-between gap-3 border-b border-line text-left text-sm font-bold hover:text-clay" onClick={() => send(topic.label)}>{topic.label}<Icon name="arrow" size={17}/></button>)}</div></aside>
          <div className="overflow-hidden border border-line bg-[#fbf8f6]">
            <div className="flex items-center gap-3 bg-[#241c22] p-4 text-white sm:px-6"><Icon name="chat"/><div><h2 className="font-bold">CandleIt chat</h2><p className="text-sm text-[#d8bd83]">Connected to CandleIt assistant</p></div></div>
            <div ref={transcript} role="log" aria-label="Chat messages" className="flex h-72 flex-col gap-3 overflow-auto p-4 sm:p-6">
              <p className="max-w-[88%] self-start bg-sand p-3 text-sm leading-relaxed">Hi! I’m the CandleIt assistant. Ask me about our candles, orders, shipping or anything else. Please don’t share payment details or sensitive personal information.</p>
              {messages.map((msg, i) => <p key={i} className={`max-w-[88%] whitespace-pre-wrap break-words p-3 text-sm leading-relaxed ${msg.owner ? 'self-end bg-clay text-white' : 'self-start bg-sand'}`}><span className="sr-only">{msg.owner ? 'You: ' : 'CandleIt: '}</span>{msg.text}</p>)}
              {chatPending && <p role="status" className="max-w-[88%] self-start bg-sand p-3 text-sm text-muted">CandleIt is typing…</p>}
            </div>
            <form className="flex gap-2 border-t border-line p-4" onSubmit={e => { e.preventDefault(); void send(draft) }}><input aria-label="Your message" placeholder="Type a message…" value={draft} maxLength={500} onChange={e => setDraft(e.target.value)} disabled={chatPending} className={`${control} min-w-0`}/><button type="submit" disabled={!draft.trim() || chatPending} className={`${primary} px-4`}>{chatPending ? 'Sending…' : 'Send'}</button></form>
          </div>
        </div>
      </section>}
    </main>

    <footer className="border-t border-line bg-paper"><div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-7`}><div><Brand/><p className="text-sm text-muted">Hand-poured candles for everyday rituals.</p></div><nav aria-label="Footer" className="flex flex-wrap gap-5 text-sm font-bold"><a className="flex min-h-11 items-center hover:text-clay" href="#catalog">Shop candles</a><a className="flex min-h-11 items-center hover:text-clay" href="#support">Get support</a><a className="flex min-h-11 items-center hover:text-clay" href="#cart">Your bag</a></nav></div></footer>
    {page !== 'support' && <a aria-label="Open chat support" href="#support" className="fixed bottom-4 right-4 z-10 grid size-13 place-items-center rounded-full border border-[#c7a46a] bg-[#241c22] text-white shadow-lg hover:bg-clay sm:bottom-6 sm:right-6"><Icon name="chat" size={23}/></a>}
    <div role="status" className={notice ? 'fixed bottom-[76px] right-4 z-20 max-w-[calc(100%-2rem)] bg-[#241c22] px-4 py-3 text-sm text-white shadow-lg sm:right-6' : 'sr-only'}>{notice}</div>
    <dialog ref={dialog} onClose={() => setDetail(null)} aria-labelledby="detail-title" className="m-auto max-h-[90dvh] w-[min(92vw,760px)] overflow-auto bg-paper text-ink backdrop:bg-black/65">
      {detail && <div className="relative grid sm:grid-cols-2">
        <button autoFocus type="button" aria-label="Close product details" onClick={() => dialog.current?.close()} className="absolute right-2 top-2 grid size-11 place-items-center bg-paper hover:bg-sand"><Icon name="close"/></button>
        <Photo key={detail.id} src={`/images/${detail.id}.webp`} alt={`${detail.name} candle`} className="h-55 w-full object-cover sm:h-full"/>
        <div className="p-6 sm:p-8"><p className={eyebrow}>{detail.family} · {detail.size} g</p><h2 id="detail-title" className="mt-2 font-display text-3xl">{detail.name}</h2><p className="mt-2 text-sm font-bold">{money(detail.price)} · In stock</p><p className="mt-4 text-sm leading-relaxed text-muted">{detail.description}</p>
          <dl className="mt-4 grid gap-1 text-sm">{detail.notes.split(' · ').map((note, i) => <div key={note} className="flex gap-2"><dt className="font-bold">{['Top', 'Middle', 'Base'][i]}:</dt><dd>{note}</dd></div>)}</dl>
          <p className="mt-4 text-sm text-muted">Natural soy wax · Up to {detail.burn} hours of burn time</p>
          <details className="mt-3 border-y border-line"><summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">Burn & care</summary><p className="pb-3 text-sm leading-relaxed text-muted">{supportTopics[1].reply}</p></details>
          <button className={`${primary} mt-4 w-full`} onClick={() => { add(detail); dialog.current?.close() }}><Icon name="plus" size={18}/> Add to bag</button>
        </div>
      </div>}
    </dialog>
  </>
}
