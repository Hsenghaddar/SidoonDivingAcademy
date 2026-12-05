import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { categoryName, formatPrice, productById, shopItems } from './catalog.js'
import AccountMenu, { AccountButton } from '../components/AccountMenu.jsx'
import { useAccount } from '../context/AccountContext.jsx'
import { useStoredValue } from '../context/localStorage.js'

const ShopContext = createContext(null)
const assetRoot = `${import.meta.env.BASE_URL}equipment/`
const legacyKey = 'sidoon-equipment-shop-v1'

export function Artwork({ file, alt = '', ...props }) {
  const folder = file.startsWith('demo/') ? '' : `${file.split('.').at(-1)}/`
  return <img alt={alt} src={`${assetRoot}${folder}${file}`} {...props} />
}

export function useShop() {
  return useContext(ShopContext)
}

function validCart(value) {
  return Object.fromEntries(Object.entries(value ?? {}).filter(([id, count]) =>
    shopItems.has(id) && Number.isSafeInteger(count) && count > 0 && count <= 99,
  ))
}

function validFavorites(value) {
  return Array.isArray(value) ? [...new Set(value.filter((id) => shopItems.has(id)))] : []
}

export function ShopProvider({ children }) {
  const { activeProfile } = useAccount()
  const owner = activeProfile?.id ?? 'guest'
  const legacy = activeProfile ? undefined : legacyKey
  const [savedCart, setCart] = useStoredValue(`sidoon-shop-v2:${owner}:cart`, {}, { legacyKey: legacy, legacyField: 'cart' })
  const [savedFavorites, setFavorites] = useStoredValue(`sidoon-shop-v2:${owner}:wishlist`, [], { legacyKey: legacy, legacyField: 'favorites' })
  const cart = validCart(savedCart)
  const favorites = validFavorites(savedFavorites)
  const [panel, setPanel] = useState(null)
  const [notice, setNotice] = useState(null)
  const count = Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  const currentNotice = notice?.owner === owner ? notice : null

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function changeQuantity(id, amount) {
    setCart((current) => {
      const next = validCart(current)
      const quantity = Math.min(99, (next[id] ?? 0) + amount)
      if (quantity > 0) next[id] = quantity
      else delete next[id]
      return next
    })
  }

  function addToCart(item, quantity = 1) {
    if (!item.available) return
    let added = 0
    setCart((current) => {
      const next = validCart(current)
      const previous = next[item.id] ?? 0
      added = Math.min(99 - previous, quantity)
      if (added > 0) next[item.id] = previous + added
      return next
    })
    setNotice({ owner, message: added > 0 ? `Added ${added} × ${item.name} to your cart.` : 'Your cart already has the maximum quantity for this item.' })
  }

  function removeFromCart(id) {
    setCart((current) => {
      const next = validCart(current)
      delete next[id]
      return next
    })
  }

  function toggleFavorite(id) {
    setFavorites((current) => {
      const next = validFavorites(current)
      return next.includes(id) ? next.filter((favorite) => favorite !== id) : [...next, id]
    })
  }

  const close = () => setPanel(null)
  function openPanel(type, trigger, item, fromWishlist = false) {
    setNotice(null)
    setPanel({ type, trigger, item, fromWishlist })
  }

  const value = {
    cart, favorites, count, addToCart, toggleFavorite,
    openDetails: (item, trigger) => openPanel('details', trigger, item),
    openCart: (trigger) => openPanel('cart', trigger),
    openAccount: (trigger) => openPanel('account', trigger),
  }

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div className="eq-shop-feedback" role="status" aria-atomic="true">{panel ? '' : currentNotice?.message}</div>
      {panel?.type === 'details' && <Details key={panel.item.id} item={panel.item} notice={currentNotice} close={close} trigger={panel.trigger}
        backToWishlist={panel.fromWishlist ? () => openPanel('wishlist', panel.trigger) : undefined} />}
      {panel?.type === 'cart' && (
        <Cart close={close} trigger={panel.trigger} changeQuantity={changeQuantity} removeFromCart={removeFromCart}
          clearCart={() => setCart({})} />
      )}
      {panel?.type === 'account' && (
        <Modal title="Local profiles" kind="account" close={close} trigger={panel.trigger}>
          {(titleId) => <AccountMenu titleId={titleId} cartCount={count} wishlistCount={favorites.length}
            openCart={() => openPanel('cart', panel.trigger)} openWishlist={() => openPanel('wishlist', panel.trigger)} />}
        </Modal>
      )}
      {panel?.type === 'wishlist' && (
        <Wishlist close={close} trigger={panel.trigger} notice={currentNotice}
          openDetails={(item) => openPanel('details', panel.trigger, item, true)} />
      )}
    </ShopContext.Provider>
  )
}

export function ShopAccountControl() {
  const { count, favorites, openAccount } = useShop()
  return <AccountButton onOpen={openAccount} cartCount={count} wishlistCount={favorites.length} />
}

export function FavoriteButton({ item, className = '' }) {
  const { favorites, toggleFavorite } = useShop()
  return (
    <button type="button" className={`eq-favorite ${className}`} aria-label={`Favorite ${item.name}`}
      aria-pressed={favorites.includes(item.id)} onClick={() => toggleFavorite(item.id)}>
      <Artwork file="favorite-circle.svg" />
      <Artwork className="eq-heart-icon" file="favorite-heart.png" />
    </button>
  )
}

export function CartControl({ floating = false }) {
  const { count, openCart } = useShop()
  if (floating && count === 0) return null
  return (
    <button type="button" className={`eq-cart-control${floating ? ' eq-cart-floating' : ''}`}
      aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`} onClick={(event) => openCart(event.currentTarget)}>
      <Artwork file="cart-icon.svg" /> Cart <span>{count}</span>
    </button>
  )
}

function Modal({ title, close, trigger, kind = 'details', children }) {
  const ref = useRef(null)
  const titleId = useId()
  const pointerStartedOutside = useRef(false)

  useLayoutEffect(() => {
    const dialog = ref.current
    const returnFocus = trigger ?? document.activeElement
    const body = document.body
    const oldOverflow = body.style.overflow
    const oldPadding = body.style.paddingRight
    const gutter = window.innerWidth - document.documentElement.clientWidth
    if (gutter > 0) body.style.paddingRight = `${parseFloat(getComputedStyle(body).paddingRight) + gutter}px`
    body.style.overflow = 'hidden'
    dialog.showModal()

    return () => {
      dialog.close()
      body.style.overflow = oldOverflow
      body.style.paddingRight = oldPadding
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true })
    }
  }, [trigger])

  function isBackdrop(event) {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
    return event.target === event.currentTarget &&
      (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
  }

  return (
    <dialog ref={ref} className={`eq-dialog eq-dialog--${kind}${kind === 'cart' ? ' eq-drawer' : ''}`} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close() }}
      onPointerDown={(event) => { pointerStartedOutside.current = isBackdrop(event) }}
      onClick={(event) => { if (pointerStartedOutside.current && isBackdrop(event)) close() }}>
      <div className="eq-dialog-content">
        <button type="button" className="eq-close" aria-label={`Close ${kind}`} autoFocus onClick={close}>×</button>
        {children(titleId, title)}
      </div>
    </dialog>
  )
}

function Quantity({ label, quantity, decrease, increase, min = 1 }) {
  return (
    <div className="eq-quantity" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={quantity <= min} onClick={decrease}>−</button>
      <span aria-live="polite">{quantity}</span>
      <button type="button" aria-label={`Increase ${label}`} disabled={quantity >= 99} onClick={increase}>+</button>
    </div>
  )
}

function Details({ item, notice, close, trigger, backToWishlist }) {
  const { addToCart } = useShop()
  const [quantity, setQuantity] = useState(1)
  const included = item.items?.map((id) => productById.get(id)).filter(Boolean)

  return (
    <Modal title={item.name} close={close} trigger={trigger}>
      {(titleId, title) => (
        <div className="eq-detail-layout">
          <div className="eq-detail-photo">
            <Artwork file={item.image} alt={item.name} />
            <FavoriteButton item={item} />
          </div>
          <div className="eq-detail-copy">
            {backToWishlist && <button type="button" className="eq-text-button eq-wishlist-back" onClick={backToWishlist}>Back to wishlist</button>}
            <p className="eq-catalog-kicker">{included ? 'Equipment bundle' : `${item.brand} · ${categoryName(item.category)}`}</p>
            <h2 id={titleId}>{title}</h2>
            {item.rating && <p>{item.rating.toFixed(1)} out of 5 · {item.reviews} reviews</p>}
            <p>{item.details}</p>
            <dl className="eq-specifications">
              {Object.entries(item.specs).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
            </dl>
            {included && (
              <div>
                <h3>Included equipment</h3>
                <ul className="eq-included">
                  {included.map((product) => <li key={product.id}><Artwork file={product.image} /><span>{product.name}</span></li>)}
                </ul>
              </div>
            )}
            <p className="eq-detail-price"><strong>{formatPrice(item.price)}</strong> <span>{item.available ? 'In stock' : 'Out of stock'}</span></p>
            <div className="eq-detail-actions">
              <Quantity label="quantity" quantity={quantity} decrease={() => setQuantity((count) => count - 1)} increase={() => setQuantity((count) => count + 1)} />
              <button type="button" className="eq-primary" disabled={!item.available} onClick={() => addToCart(item, quantity)}>Add to Cart</button>
            </div>
            <p className="eq-modal-notice" role="status">{notice?.message ?? ''}</p>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Cart({ close, trigger, changeQuantity, removeFromCart, clearCart }) {
  const { cart, count } = useShop()
  const entries = Object.entries(cart)
  const subtotal = entries.reduce((total, [id, quantity]) => total + shopItems.get(id).price * quantity, 0)

  return (
    <Modal title="Your Cart" close={close} trigger={trigger} kind="cart">
      {(titleId, title) => (
        <>
          <h2 id={titleId}>{title}</h2>
          <p>{count} {count === 1 ? 'item' : 'items'}</p>
          {entries.length > 0 ? (
            <ul className="eq-cart-lines">
              {entries.map(([id, quantity]) => {
                const item = shopItems.get(id)
                return (
                  <li key={id}>
                    <Artwork file={item.image} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>{formatPrice(item.price)} each</p>
                      <Quantity label={`${item.name} quantity`} min={0} quantity={quantity}
                        decrease={() => changeQuantity(id, -1)} increase={() => changeQuantity(id, 1)} />
                    </div>
                    <div>
                      <strong>{formatPrice(item.price * quantity)}</strong>
                      <button type="button" className="eq-text-button" aria-label={`Remove ${item.name}`} onClick={() => removeFromCart(id)}>Remove</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : <p className="eq-empty">Your cart is empty.</p>}
          <p className="eq-subtotal"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></p>
          <div className="eq-drawer-actions">
            <button type="button" className="eq-primary" onClick={close}>Continue Shopping</button>
            {count > 0 && <button type="button" className="eq-text-button" onClick={clearCart}>Clear Cart</button>}
          </div>
        </>
      )}
    </Modal>
  )
}

function Wishlist({ close, trigger, notice, openDetails }) {
  const { favorites, addToCart, toggleFavorite } = useShop()
  return (
    <Modal title="Your Wishlist" close={close} trigger={trigger} kind="wishlist">
      {(titleId, title) => (
        <div className="eq-wishlist">
          <h2 id={titleId}>{title}</h2>
          <p>{favorites.length} {favorites.length === 1 ? 'saved item' : 'saved items'}</p>
          {favorites.length === 0 && <p className="eq-empty">Save a product or bundle with its heart button to find it here.</p>}
          <ul>
            {favorites.map((id) => {
              const item = shopItems.get(id)
              return (
                <li key={id}>
                  <button type="button" className="eq-wishlist-photo" aria-label={`View ${item.name} details`} onClick={() => openDetails(item)}>
                    <Artwork file={item.image} />
                  </button>
                  <div>
                    <button type="button" className="eq-wishlist-name" onClick={() => openDetails(item)}>{item.name}</button>
                    <p>{formatPrice(item.price)}</p>
                    <div className="eq-wishlist-actions">
                      <button type="button" className="eq-primary" disabled={!item.available} onClick={() => addToCart(item)}>Add to Cart</button>
                      <button type="button" className="eq-text-button" aria-label={`Remove ${item.name} from wishlist`} onClick={() => toggleFavorite(id)}>Remove</button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="eq-modal-notice" role="status">{notice?.message ?? ''}</p>
        </div>
      )}
    </Modal>
  )
}
