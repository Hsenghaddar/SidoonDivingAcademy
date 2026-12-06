import { useState } from 'react'
import { Link } from 'react-router-dom'
import { categoryName, formatPrice, shopItems } from '../equipment/catalog.js'
import { Artwork, useShop } from '../equipment/Shop.jsx'
import './Cart.css'

function CartLine({ id, quantity }) {
  const { changeQuantity, removeFromCart } = useShop()
  const item = shopItems.get(id)
  const details = item.items ? item.contents : `${item.brand} · ${categoryName(item.category)}`

  return (
    <li className="cart-line">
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
        <strong>{formatPrice(item.price * quantity)}</strong>
        <button type="button" className="cart-line__remove" aria-label={`Remove ${item.name}`} onClick={() => removeFromCart(id)}>Remove</button>
      </div>
    </li>
  )
}

export default function Cart() {
  const { cart, count } = useShop()
  const [promo, setPromo] = useState('')
  const [message, setMessage] = useState('')
  const entries = Object.entries(cart)
  const subtotal = entries.reduce((total, [id, quantity]) => total + shopItems.get(id).price * quantity, 0)

  function applyPromo(event) {
    event.preventDefault()
    setMessage(promo.trim() ? 'This promo code is not valid.' : 'Enter a promo code first.')
  }

  return (
    <div className="cart-page">
      <section className="cart-hero" aria-labelledby="cart-title">
        <Artwork className="cart-hero__photo" file="cart-hero.png" />
        <div className="cart-hero__tint" />
        <Artwork className="cart-hero__wave cart-hero__wave--top" file="header-wave.svg" />
        <div className="cart-hero__text">
          <p className="cart-hero__kicker"><Link to="/equipment">EQUIPMENT</Link>/ CART</p>
          <h1 id="cart-title">YOUR CART</h1>
        </div>
        <Artwork className="cart-hero__wave cart-hero__wave--aqua" file="wave-aqua-flowing-layer.svg" />
        <Artwork className="cart-hero__wave cart-hero__wave--pale" file="wave-pale-page-foreground.svg" />
      </section>

      <div className="cart-body">
        <section className="cart-card cart-items" aria-label="Items in your cart">
          {entries.length > 0 ? (
            <ul>
              {entries.map(([id, quantity]) => <CartLine key={id} id={id} quantity={quantity} />)}
            </ul>
          ) : (
            <div className="cart-empty">
              <p>Your cart is empty.</p>
              <Link to="/equipment">Browse equipment</Link>
            </div>
          )}
        </section>

        <section className="cart-card cart-summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Order Summary</h2>
          <p className="cart-summary__row">
            <span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span>
            <span>Price: {formatPrice(subtotal)}</span>
          </p>
          <p className="cart-summary__row">
            <span>Delivery</span>
            <span>Calculated at checkout</span>
          </p>
          <form className="cart-summary__promo" onSubmit={applyPromo}>
            <input type="text" aria-label="Promo code" placeholder="Promo Code" value={promo}
              onChange={(event) => { setPromo(event.target.value); setMessage('') }} />
            <button type="submit">Apply</button>
          </form>
          <p className="cart-summary__row cart-summary__total">
            <span>Total</span>
            <span>Price: {formatPrice(subtotal)}</span>
          </p>
          <button type="button" className="cart-summary__checkout" disabled={count === 0}
            onClick={() => setMessage('Online payment is coming soon. You can pay and pick up your order at the center.')}>
            Checkout
          </button>
          <p className="cart-summary__secure">
            <Artwork file="lock.svg" />
            Secure checkout. Pickup at the center is available.
          </p>
          <p className="cart-summary__message" role="status">{message}</p>
        </section>
      </div>
    </div>
  )
}
