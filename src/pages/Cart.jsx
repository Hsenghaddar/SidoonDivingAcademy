import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryName, formatPrice, shopItems } from '../equipment/catalog.js'
import { Artwork, useShop } from '../equipment/Shop.jsx'
import useReveal from '../hooks/useReveal.js'
import { CHECKOUT_FORM_ID, CheckoutDetails, Confirmation, DELIVERY_FEE, emptyDetails } from './Checkout.jsx'
import './Cart.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function CartLine({ id, quantity, index }) {
  const { changeQuantity, removeFromCart } = useShop()
  const [removing, setRemoving] = useState(false)
  const item = shopItems.get(id)
  const details = item.items ? item.contents : `${item.brand} · ${categoryName(item.category)}`

  return (
    <li className={`cart-line${removing ? ' is-removing' : ''}`} style={{ '--i': index }}
      onAnimationEnd={(event) => { if (removing && event.animationName === 'cart-line-out') removeFromCart(id) }}>
      <Artwork className="cart-line__photo" file={item.image} alt={item.name} />
      <div className="cart-line__info">
        <h3>{item.name}</h3>
        <p className="cart-line__details">{details}</p>
        <div className="cart-line__quantity" role="group" aria-label={`${item.name} quantity`}>
          <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => changeQuantity(id, -1)}>−</button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" aria-label={`Increase ${item.name} quantity`} disabled={quantity >= 99} onClick={() => changeQuantity(id, 1)}>+</button>
        </div>
      </div>
      <div className="cart-line__side">
        <strong key={quantity} className="cart-pop">{formatPrice(item.price * quantity)}</strong>
        <button type="button" className="cart-line__remove" aria-label={`Remove ${item.name}`} onClick={() => (reducedMotion() ? removeFromCart(id) : setRemoving(true))}>Remove</button>
      </div>
    </li>
  )
}

export default function Cart() {
  const { cart, count, clearCart } = useShop()
  const [promo, setPromo] = useState('')
  const [message, setMessage] = useState('')
  const [checkingOut, setCheckingOut] = useState(false)
  const [details, setDetails] = useState(emptyDetails)
  const [method, setMethod] = useState('pickup')
  const [order, setOrder] = useState(null)
  const formRef = useRef(null)
  const entries = Object.entries(cart)
  const subtotal = entries.reduce((total, [id, quantity]) => total + shopItems.get(id).price * quantity, 0)
  const showCheckout = checkingOut && count > 0
  const delivery = showCheckout && method === 'delivery' ? DELIVERY_FEE : 0
  const total = subtotal + delivery

  function applyPromo(event) {
    event.preventDefault()
    setMessage(promo.trim() ? 'This promo code is not valid.' : 'Enter a promo code first.')
  }

  function startCheckout() {
    setCheckingOut(true)
    // wait for the details card to render, then bring it into view
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
      formRef.current?.querySelector('input')?.focus({ preventScroll: true })
    })
  }

  function placeOrder(event) {
    event.preventDefault()
    const number = `SDA-${Math.floor(10000 + Math.random() * 90000)}`
    setOrder({ ...details, name: details.name.trim(), number, method, total, count })
    clearCart()
    setCheckingOut(false)
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  const page = useReveal()

  return (
    <div className="cart-page" ref={page}>
      <section className="cart-hero" aria-labelledby="cart-title">
        <Artwork className="cart-hero__photo" file="cart-hero.png" />
        <div className="cart-hero__tint" />
        <Artwork className="cart-hero__wave cart-hero__wave--top" file="header-wave.svg" />
        <div className="cart-hero__text">
          <h1 id="cart-title">{order ? 'ORDER CONFIRMED' : 'YOUR CART'}</h1>
        </div>
        <Artwork className="cart-hero__wave cart-hero__wave--aqua" file="wave-aqua-flowing-layer.svg" />
        <Artwork className="cart-hero__wave cart-hero__wave--pale" file="wave-pale-page-foreground.svg" />
      </section>

      {order ? (
        <div className="cart-body cart-body--done">
          <Confirmation order={order} />
        </div>
      ) : (
        <div className={`cart-body${showCheckout ? ' is-checking-out' : ''}`}>
          <div className="cart-main">
            <section className="cart-card cart-items" aria-label="Items in your cart" data-reveal>
              {entries.length > 0 ? (
                <ul>
                  {entries.map(([id, quantity], index) => <CartLine key={id} id={id} quantity={quantity} index={index} />)}
                </ul>
              ) : (
                <div className="cart-empty">
                  <p>Your cart is empty.</p>
                  <Link to="/equipment">Browse equipment</Link>
                </div>
              )}
            </section>

            {showCheckout && (
              <CheckoutDetails details={details} setDetails={setDetails} method={method} setMethod={setMethod}
                onSubmit={placeOrder} formRef={formRef} />
            )}
          </div>

          <section className="cart-card cart-summary" aria-labelledby="summary-title" data-reveal style={{ '--delay': '150ms' }}>
            <h2 id="summary-title">Order Summary</h2>
            <p className="cart-summary__row">
              <span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span>
              <span key={subtotal} className="cart-pop">Price: {formatPrice(subtotal)}</span>
            </p>
            <p className="cart-summary__row">
              <span>{showCheckout && method === 'pickup' ? 'Pickup' : 'Delivery'}</span>
              <span key={`${showCheckout}-${method}`} className="cart-pop">
                {showCheckout ? (delivery ? formatPrice(delivery) : 'Free') : 'Calculated at checkout'}
              </span>
            </p>
            <form className="cart-summary__promo" onSubmit={applyPromo}>
              <input type="text" aria-label="Promo code" placeholder="Promo Code" value={promo}
                onChange={(event) => { setPromo(event.target.value); setMessage('') }} />
              <button type="submit">Apply</button>
            </form>
            <p className="cart-summary__row cart-summary__total">
              <span>Total</span>
              <span key={total} className="cart-pop">Price: {formatPrice(total)}</span>
            </p>
            {showCheckout
              ? <button type="submit" form={CHECKOUT_FORM_ID} className="cart-summary__checkout">Place order</button>
              : <button type="button" className="cart-summary__checkout" disabled={count === 0} onClick={startCheckout}>Checkout</button>}
            <p className="cart-summary__secure">
              <Artwork file="lock.svg" />
              {showCheckout ? 'Nothing is charged here. Pay in cash or with Whish.' : 'Secure checkout. Pickup at the center is available.'}
            </p>
            <p className="cart-summary__message" role="status">{message}</p>
          </section>
        </div>
      )}
    </div>
  )
}
