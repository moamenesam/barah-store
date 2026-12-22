import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { products, categories, sizesAll, governorates } from './data.js'
import './styles.css'

const WHATSAPP = '201283380423'
const money = (n) => (n == null ? null : `${n.toLocaleString('en-US')} ج.م`)

/* ---------- cart ---------- */
const CartCtx = createContext(null)
const readCart = () => {
  try { return JSON.parse(localStorage.getItem('barah_cart') || '[]') } catch { return [] }
}
function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)
  useEffect(() => { localStorage.setItem('barah_cart', JSON.stringify(items)) }, [items])
  const add = (p, size, color, qty = 1) => setItems((prev) => {
    const key = `${p.id}|${size}|${color.name}`
    const found = prev.find((i) => i.key === key)
    if (found) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
    return [...prev, { key, id: p.id, name: p.name, price: p.price, image: p.images[0], size, color: color.name, qty }]
  })
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key))
  const setQty = (key, qty) => setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)))
  const clear = () => setItems([])
  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + (i.price || 0) * i.qty, 0)
  const hasUnknownPrice = items.some((i) => i.price == null)
  return <CartCtx.Provider value={{ items, add, remove, setQty, clear, count, total, hasUnknownPrice }}>{children}</CartCtx.Provider>
}
const useCart = () => useContext(CartCtx)

/* ---------- shared bits ---------- */
function Header() {
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="ticker">توصيل لكل محافظات مصر — الدفع عند الاستلام</div>
      <header className="header">
        <button className="burger" onClick={() => setOpen(!open)} aria-label="القائمة">
          <span /><span /><span />
        </button>
        <Link to="/" className="brand">
          <span className="brand-mark">براح</span>
          <span className="brand-sub">BARAH</span>
        </Link>
        <nav className={open ? 'nav open' : 'nav'} onClick={() => setOpen(false)}>
          <Link to="/">الرئيسية</Link>
          <Link to="/shop">المتجر</Link>
          <Link to="/shop?cat=hoodies">هودي</Link>
          <Link to="/shop?cat=pants">بنطلون</Link>
          <Link to="/shop?cat=jackets">جاكيت</Link>
        </nav>
        <Link to="/cart" className="cart-btn" aria-label="السلة">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 7h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          {count > 0 && <span className="cart-count">{count}</span>}
        </Link>
      </header>
    </>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <div className="brand-mark light">براح</div>
          <p>ملابس رجالي مقاسات خاصة وأوفر سايز من L لـ 5XL. خامات تقيلة وأسعار المصنع.</p>
        </div>
        <div>
          <h4>روابط</h4>
          <Link to="/shop">المتجر</Link>
          <Link to="/cart">السلة</Link>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">اطلب على واتساب</a>
        </div>
        <div>
          <h4>تواصل</h4>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">01283380423</a>
          <span>المنيا — مصر</span>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} براح — جميع الحقوق محفوظة</div>
    </footer>
  )
}

function Card({ p }) {
  return (
    <Link to={`/product/${p.slug}`} className="card">
      <div className="card-img">
        <img src={p.images[0]} alt={p.name} loading="lazy" />
        {p.badge && <span className="badge">{p.badge}</span>}
      </div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <div className="card-meta">
          <span className="price">{p.price ? money(p.price) : 'اسأل عن السعر'}</span>
          <span className="dots">
            {p.colors.slice(0, 4).map((col) => (
              <i key={col.name} style={{ background: col.hex }} title={col.name} />
            ))}
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ---------- pages ---------- */
function Home() {
  const featured = products.filter((p) => p.featured).slice(0, 8)
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">مقاسات من L لـ 5XL</span>
          <h1>مقاسك مش عائق<br />لاستايلك.</h1>
          <p>هوديز، تيشيرتات، بناطيل وجواكيت — خامات تقيلة وقصّات مريحة، من المصنع ليك.</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn primary">اتفرج على التشكيلة</Link>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="btn ghost">كلّمنا على واتساب</a>
          </div>
        </div>
        <div className="hero-media">
          <img src="img/hoodie-brown.jpg" alt="هودي براح" />
          <img src="img/rack.jpg" alt="جاكيت براح" />
        </div>
      </section>

      <section className="cats">
        {categories.filter((c) => c.id !== 'all').map((c) => (
          <Link key={c.id} to={`/shop?cat=${c.id}`} className="cat-pill">{c.name}</Link>
        ))}
      </section>

      <section className="section">
        <div className="section-head">
          <h2>مختارين ليك</h2>
          <Link to="/shop" className="link">شوف الكل</Link>
        </div>
        <div className="grid">{featured.map((p) => <Card key={p.id} p={p} />)}</div>
      </section>

      <section className="strip">
        <div><b>خامات تقيلة</b><span>قطن وميلتون يتحملوا الغسيل</span></div>
        <div><b>توصيل لكل مصر</b><span>الدفع عند الاستلام</span></div>
        <div><b>مقاسات لحد 5XL</b><span>قصة مريحة على الجسم</span></div>
      </section>
    </>
  )
}

function Shop() {
  const [params, setParams] = useSearchParamsSafe()
  const cat = params.get('cat') || 'all'
  const [size, setSize] = useState('all')
  const [sort, setSort] = useState('default')
  let list = products.filter((p) => (cat === 'all' ? true : p.category === cat))
  if (size !== 'all') list = list.filter((p) => p.sizes.includes(size))
  if (sort === 'low') list = [...list].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9))
  if (sort === 'high') list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
  return (
    <section className="section shop">
      <div className="section-head">
        <h2>{categories.find((c) => c.id === cat)?.name || 'الكل'}</h2>
        <span className="muted">{list.length} منتج</span>
      </div>
      <div className="filters">
        <div className="chips">
          {categories.map((c) => (
            <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setParams(c.id === 'all' ? {} : { cat: c.id })}>{c.name}</button>
          ))}
        </div>
        <div className="chips">
          <button className={size === 'all' ? 'chip sm on' : 'chip sm'} onClick={() => setSize('all')}>كل المقاسات</button>
          {sizesAll.map((s) => (
            <button key={s} className={size === s ? 'chip sm on' : 'chip sm'} onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
        <select className="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="default">الترتيب</option>
          <option value="low">الأرخص</option>
          <option value="high">الأغلى</option>
        </select>
      </div>
      <div className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</div>
    </section>
  )
}

function useSearchParamsSafe() {
  const loc = useLocation()
  const nav = useNavigate()
  const params = new URLSearchParams(loc.search)
  const setParams = (obj) => {
    const q = new URLSearchParams(obj).toString()
    nav(q ? `/shop?${q}` : '/shop')
  }
  return [params, setParams]
}

function Product() {
  const { slug } = useParams()
  const p = products.find((x) => x.slug === slug)
  const { add } = useCart()
  const nav = useNavigate()
  const [size, setSize] = useState(null)
  const [color, setColor] = useState(null)
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState('')
  if (!p) return <section className="section"><h2>المنتج مش موجود</h2><Link to="/shop" className="btn primary">ارجع للمتجر</Link></section>

  const doAdd = (goCart) => {
    if (!size) return setErr('اختار المقاس الأول')
    if (!color) return setErr('اختار اللون')
    setErr('')
    add(p, size, color, qty)
    if (goCart) nav('/cart')
  }
  const waDirect = () => {
    if (!size || !color) return setErr('اختار المقاس واللون')
    const msg = `مرحبا براح 👋\nعايز أطلب: ${p.name}\nالمقاس: ${size}\nاللون: ${color.name}\nالكمية: ${qty}${p.price ? `\nالسعر: ${money(p.price)}` : ''}`
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <section className="section product">
      <div className="product-media">
        <img src={p.images[0]} alt={p.name} className="main-img" />
        {p.images[1] && <img src={p.images[1]} alt={p.name} className="thumb" />}
      </div>
      <div className="product-info">
        <h1>{p.name}</h1>
        <div className="price big">{p.price ? money(p.price) : 'السعر بيتأكد على واتساب'}</div>
        <p className="desc">{p.desc}</p>

        <div className="picker">
          <span className="label">المقاس</span>
          <div className="chips">
            {p.sizes.map((s) => (
              <button key={s} className={size === s ? 'chip sm on' : 'chip sm'} onClick={() => { setSize(s); setErr('') }}>{s}</button>
            ))}
          </div>
        </div>

        <div className="picker">
          <span className="label">اللون {color ? `— ${color.name}` : ''}</span>
          <div className="colors">
            {p.colors.map((col) => (
              <button key={col.name} className={color?.name === col.name ? 'swatch on' : 'swatch'} style={{ background: col.hex }} onClick={() => { setColor(col); setErr('') }} aria-label={col.name} />
            ))}
          </div>
        </div>

        <div className="picker row">
          <span className="label">الكمية</span>
          <div className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(qty + 1)}>+</button>
          </div>
        </div>

        {err && <div className="err">{err}</div>}
        <div className="product-actions">
          <button className="btn primary" onClick={() => doAdd(true)}>أضف للسلة</button>
          <button className="btn ghost" onClick={waDirect}>اطلب على واتساب</button>
        </div>
        <ul className="facts">
          <li>توصيل لكل محافظات مصر — الدفع عند الاستلام</li>
          <li>مقاسات من L لـ 5XL</li>
          <li>لو المقاس مش مظبوط كلّمنا على واتساب</li>
        </ul>
      </div>
    </section>
  )
}

function Cart() {
  const { items, remove, setQty, total, hasUnknownPrice, clear } = useCart()
  const [form, setForm] = useState({ name: '', phone: '', gov: '', address: '', notes: '' })
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.gov || !form.address.trim()) {
      return setErr('كمّل الاسم والموبايل والمحافظة والعنوان')
    }
    if (!/^01[0-9]{9}$/.test(form.phone.trim())) return setErr('رقم الموبايل مش صح (11 رقم يبدأ بـ 01)')
    setErr('')
    const lines = items.map((i, n) => `${n + 1}) ${i.name}\n   المقاس: ${i.size} | اللون: ${i.color} | الكمية: ${i.qty}${i.price ? ` | السعر: ${money(i.price)}` : ''}`).join('\n')
    const msg =
      `طلب جديد من موقع براح 🛍️\n\n` +
      `الاسم: ${form.name}\n` +
      `الموبايل: ${form.phone}\n` +
      `المحافظة: ${form.gov}\n` +
      `العنوان: ${form.address}\n` +
      (form.notes ? `ملاحظات: ${form.notes}\n` : '') +
      `\n——— الأوردر ———\n${lines}\n—————————\n` +
      `الإجمالي: ${hasUnknownPrice ? 'بيتأكد معاك على واتساب' : money(total)}\n` +
      `عدد القطع: ${items.reduce((s, i) => s + i.qty, 0)}`
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  if (!items.length) {
    return (
      <section className="section empty">
        <h2>السلة فاضية</h2>
        <p>لسه مفيش حاجة في السلة.</p>
        <Link to="/shop" className="btn primary">اتفرج على التشكيلة</Link>
      </section>
    )
  }

  return (
    <section className="section cart-page">
      <h2>السلة</h2>
      <div className="cart-grid">
        <div className="cart-items">
          {items.map((i) => (
            <div key={i.key} className="cart-item">
              <img src={i.image} alt={i.name} />
              <div className="ci-body">
                <b>{i.name}</b>
                <span className="muted">{i.size} · {i.color}</span>
                <span className="price">{i.price ? money(i.price) : 'السعر على واتساب'}</span>
              </div>
              <div className="qty">
                <button onClick={() => setQty(i.key, i.qty - 1)}>−</button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i.key, i.qty + 1)}>+</button>
              </div>
              <button className="rm" onClick={() => remove(i.key)}>حذف</button>
            </div>
          ))}
          <button className="clear" onClick={clear}>فضّي السلة</button>
        </div>

        <form className="checkout" onSubmit={submit}>
          <h3>بيانات الشحن</h3>
          <input placeholder="الاسم بالكامل" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="رقم الموبايل (01xxxxxxxxx)" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <select value={form.gov} onChange={(e) => setForm({ ...form, gov: e.target.value })}>
            <option value="">اختار المحافظة</option>
            {governorates.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <textarea placeholder="العنوان بالتفصيل (المدينة، الشارع، علامة مميزة)" rows="3" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input placeholder="ملاحظات (اختياري)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="total-row">
            <span>الإجمالي</span>
            <b>{hasUnknownPrice ? 'بيتأكد على واتساب' : money(total)}</b>
          </div>
          {err && <div className="err">{err}</div>}
          <button className="btn primary full" type="submit">أكّد الطلب على واتساب</button>
          <p className="hint">هيتفتح واتساب برسالة فيها كل حاجة — ابعت الرسالة وهنأكد الأوردر معاك.</p>
        </form>
      </div>
    </section>
  )
}

function App() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </main>
      <Footer />
      <a className="wa-float" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" aria-label="واتساب">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5 0-1 .1-1.7-.2-.7-.3-2.4-.9-3.7-2.7-.9-1.2-1.2-2.1-1.2-2.5 0-.5.3-.9.5-1.1.2-.2.4-.3.6-.3h.4c.2 0 .3 0 .4.3l.6 1.4c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.2-.1.4.2.3.6 1 1.3 1.5.7.5 1.1.7 1.3.8.2.1.3 0 .4-.1l.6-.7c.1-.2.3-.1.5 0l1.4.7c.2.1.3.2.3.3 0 .2 0 .8-.2 1.1Z" /></svg>
      </a>
    </CartProvider>
  )
}

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>)
