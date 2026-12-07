import { Link } from 'react-router-dom'
import { formatPrice } from '../equipment/catalog.js'
import './Checkout.css'

// Checkout lives inside the cart page: these are the pieces Cart.jsx shows after "Checkout" is pressed.
export const DELIVERY_FEE = 500
export const CHECKOUT_FORM_ID = 'checkout-form'
export const emptyDetails = { name: '', phone: '', email: '', city: '', address: '', notes: '', payment: 'cash' }

const methods = [
  ['pickup', 'Pickup at the center', 'Ready in 1–2 days at our Sidon dive center.', 'Free'],
  ['delivery', 'Delivery in Lebanon', 'Delivered to your door in 2–4 working days.', formatPrice(DELIVERY_FEE)],
]

function Field({ label, id, wide, children }) {
  return (
    <div className={`checkout-field${wide ? ' checkout-field--wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

export function CheckoutDetails({ details, setDetails, method, setMethod, onSubmit, formRef }) {
  function update(event) {
    setDetails({ ...details, [event.target.name]: event.target.value })
  }

  return (
    <form id={CHECKOUT_FORM_ID} ref={formRef} className="cart-card checkout-form" aria-labelledby="checkout-details-title" onSubmit={onSubmit}>
      <ol className="checkout-progress" aria-label="Checkout steps">
        <li className="is-done">Cart</li>
        <li aria-current="step">Details</li>
        <li>Confirmation</li>
      </ol>

      <h2 id="checkout-details-title">Your details</h2>
      <div className="checkout-grid">
        <Field label="Full name *" id="checkout-name">
          <input id="checkout-name" name="name" autoComplete="name" required value={details.name} onChange={update} />
        </Field>
        <Field label="Phone number *" id="checkout-phone">
          <input id="checkout-phone" name="phone" type="tel" autoComplete="tel" placeholder="+961 …" required value={details.phone} onChange={update} />
        </Field>
        <Field label="Email address *" id="checkout-email" wide>
          <input id="checkout-email" name="email" type="email" autoComplete="email" required value={details.email} onChange={update} />
        </Field>
      </div>

      <h2 className="checkout-form__heading">How would you like to get it?</h2>
      <div className="checkout-options" role="radiogroup" aria-label="Pickup or delivery">
        {methods.map(([value, title, text, price]) => (
          <label key={value} className={`checkout-option${method === value ? ' is-selected' : ''}`}>
            <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} />
            <span className="checkout-option__text">
              <strong>{title}</strong>
              <span>{text}</span>
            </span>
            <span className="checkout-option__price">{price}</span>
          </label>
        ))}
      </div>

      {method === 'delivery' && (
        <div className="checkout-grid checkout-grid--address">
          <Field label="City *" id="checkout-city">
            <input id="checkout-city" name="city" autoComplete="address-level2" required value={details.city} onChange={update} />
          </Field>
          <Field label="Street, building, floor *" id="checkout-address">
            <input id="checkout-address" name="address" autoComplete="street-address" required value={details.address} onChange={update} />
          </Field>
        </div>
      )}

      <h2 className="checkout-form__heading">Payment</h2>
      <div className="checkout-options" role="radiogroup" aria-label="Payment method">
        {[
          ['cash', `Cash ${method === 'pickup' ? 'at pickup' : 'on delivery'}`, 'Pay in cash when you receive your gear.'],
          ['whish', 'Whish Money', 'Pay through the Whish app. We send you the payment details when we confirm.'],
        ].map(([value, title, text]) => (
          <label key={value} className={`checkout-option${details.payment === value ? ' is-selected' : ''}`}>
            <input type="radio" name="payment" value={value} checked={details.payment === value} onChange={update} />
            <span className="checkout-option__text">
              <strong>{title}</strong>
              <span>{text}</span>
            </span>
          </label>
        ))}
      </div>

      <Field label="Notes for our team (optional)" id="checkout-notes" wide>
        <textarea id="checkout-notes" name="notes" rows="2" placeholder="Sizes, colors, or anything we should know…" value={details.notes} onChange={update} />
      </Field>
    </form>
  )
}

export function Confirmation({ order }) {
  const pickup = order.method === 'pickup'
  const steps = [
    ['We confirm your order', `Our team calls or WhatsApps you on ${order.phone} within 24 hours to confirm sizes and stock.`],
    pickup
      ? ['Pick it up at the center', 'Your gear is ready at our Sidon dive center in 1–2 days. Just give us your order number.']
      : ['We deliver it to you', `Your gear is delivered to ${order.city} in 2–4 working days.`],
    order.payment === 'whish'
      ? ['Pay with Whish', `When we confirm, we send you our Whish number so you can transfer ${formatPrice(order.total)}.`]
      : ['Pay when you get it', `Pay ${formatPrice(order.total)} in cash ${pickup ? 'at the center' : 'to the driver'}.`],
  ]

  return (
    <section className="cart-card checkout-done" aria-labelledby="checkout-done-title">
      <span className="checkout-done__check" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </span>
      <h2 id="checkout-done-title">Thank you, {order.name.split(' ')[0]}! Your order is placed.</h2>
      <p className="checkout-done__number">Order number <strong>{order.number}</strong></p>
      <p className="checkout-done__lead">Keep your order number handy. Here is what happens next:</p>

      <ol className="checkout-steps">
        {steps.map(([title, text], index) => (
          <li key={title} style={{ '--i': index }}>
            <span className="checkout-steps__number">{index + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="checkout-done__summary">
        <span>{order.count} {order.count === 1 ? 'item' : 'items'} · {pickup ? 'Pickup at the center' : 'Delivery'} · {order.payment === 'whish' ? 'Whish' : 'Cash'}</span>
        <strong>Total: {formatPrice(order.total)}</strong>
      </div>

      <div className="checkout-done__actions">
        <Link className="cart-summary__checkout checkout-done__primary" to="/equipment">Continue shopping</Link>
        <Link className="checkout-done__secondary" to="/book">Book a dive next</Link>
      </div>
    </section>
  )
}
