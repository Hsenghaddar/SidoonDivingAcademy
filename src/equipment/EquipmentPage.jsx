import { Link } from 'react-router-dom'
import { useRef, useState, useSyncExternalStore } from 'react'
import { bundles, categories, categoryName, equipmentPaths, filterProducts, formatPrice, productById, products } from './catalog.js'
import { Artwork, CartControl, FavoriteButton, useShop } from './Shop.jsx'
import useReveal from '../hooks/useReveal.js'
import './equipment.css'

function EquipmentHero({ query, onQueryChange, onSearch }) {
  function submitSearch(event) {
    event.preventDefault()
    onSearch(query.trim())
  }

  return (
    <section className="eq-hero motion-discovery" aria-labelledby="equipment-title">
      <Artwork className="eq-hero-photo motion-discovery-image" file="equipment-hero.png" />
      <div className="eq-hero-tint" />
      <div className="eq-hero-content">
        <p className="eq-hero-kicker">DIVE EQUIPMENT</p>
        <h1 id="equipment-title">Quality <span>Gear<br />for Every Adventure</span></h1>
        <p className="eq-hero-description">Find high-quality diving equipment to keep you safe, comfortable, and ready to explore the underwater world.</p>
        <form className="eq-search" role="search" onSubmit={submitSearch}>
        <input
          type="search"
          name="q"
          aria-label="Search equipment, brands, or categories"
          placeholder="Search equipment, brands, or categories..."
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        <button aria-label="Search equipment">
          <Artwork file="search-button-circle.svg" />
          <Artwork className="eq-search-icon" file="search-icon.png" />
        </button>
        </form>
      </div>
      <Artwork className="eq-wave eq-hero-wave-aqua" file="wave-aqua-flowing-layer.svg" />
      <Artwork className="eq-wave eq-hero-wave-pale" file="wave-pale-page-foreground.svg" />
      <div className="eq-handwriting">
        <p>Explore<br />Discover<br />Go Deeper</p>
      </div>
      <div className="eq-handwriting-underline" aria-hidden="true">
        <Artwork file="handwritten-phrase-underline.svg" />
      </div>
      <Artwork className="eq-wave eq-header-wave" file="header-wave.svg" />
    </section>
  )
}

function EquipmentCategories({ selected, onSelect }) {
  return (
    <section className="eq-categories" aria-label="Equipment categories">
      <Artwork className="eq-fish-school" file="category-fish-school.svg" />
      <Artwork className="eq-fish-trail" file="category-fish-trail.svg" />
      <div className="eq-category-row">
        {categories.map(({ id, name, icon }) => (
          <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
            <span className="eq-category-disc">
              <Artwork file={id === selected ? 'category-selected-circle.svg' : 'category-circle.svg'} />
              <Artwork className={`eq-category-icon eq-icon-${icon}`} file={`category-${icon}.png`} />
            </span>
            <span className={`eq-category-label eq-label-${id}`}>{name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

const bundleArtwork = [
  { file: 'coral-branch-right.svg', right: 17.5, top: 458.5 },
  { file: 'coral-silhouette-right.svg', right: 2.5, top: 440.5 },
  { file: 'coral-branch-left.svg', left: 15.5, top: 462.5 },
  { file: 'coral-silhouette-left.svg', left: 1.5, top: 455.5 },
  { file: 'underwater-bubble.svg', right: 31, top: 405 },
  { file: 'underwater-bubble-1.svg', left: 28, top: 385 },
  { file: 'underwater-bubble-2.svg', right: 20, top: 332 },
  { file: 'underwater-bubble-3.svg', right: 35, top: 285 },
  { file: 'underwater-bubble-4.svg', right: 6, top: 244 },
  { file: 'underwater-bubble-2.svg', right: 49, top: 204 },
  { file: 'underwater-bubble-5.svg', right: 20, top: 171 },
  { file: 'underwater-bubble-6.svg', left: 12, top: 341 },
  { file: 'underwater-bubble-2.svg', left: 39, top: 305 },
  { file: 'underwater-bubble.svg', left: 13, top: 270 },
  { file: 'underwater-bubble-3.svg', left: 47, top: 232 },
  { file: 'underwater-bubble-7.svg', left: 21, top: 195 },
  { file: 'seafoam-glow-right.svg', right: -140, top: 70 },
  { file: 'seafoam-glow-left.svg', left: -125, top: 130 },
]

export function BundleCard({ bundle, catalog = false }) {
  const { openDetails } = useShop()
  return (
    <article className="eq-bundle-card" data-bundle={bundle.id}>
      <div className="eq-bundle-media">
        <div className="eq-bundle-image">
          <Artwork className="eq-bundle-photo" file={bundle.image} loading="lazy" />
        </div>
        <Artwork className="eq-wave eq-bundle-wave" file="white-wavy-image-divider.svg" />
      </div>
      <div className="eq-bundle-body">
        <h3>{bundle.name}</h3>
        <p className="eq-bundle-description">{bundle.description}</p>
        <p className="eq-bundle-contents">{bundle.contents}</p>
        <div className="eq-bundle-purchase">
          <p className="eq-bundle-price">{formatPrice(bundle.price)}</p>
          <button type="button" className="eq-bundle-button" aria-label={`View ${bundle.name} bundle`} onClick={(event) => openDetails(bundle, event.currentTarget)}>
            View Bundle
          </button>
        </div>
      </div>
      {catalog && <FavoriteButton item={bundle} />}
    </article>
  )
}

function FeaturedBundles() {
  const carousel = useCarousel(bundles, true)
  return (
    <section className="eq-bundles" aria-labelledby="equipment-bundles">
      {bundleArtwork.map(({ file, ...position }) => (
        <Artwork key={`${file}-${position.top}`} className="eq-bundle-artwork" file={file} style={position} />
      ))}
      <div className="eq-section-heading">
        <div>
          <h2 id="equipment-bundles">Featured Bundles</h2>
          <p>Complete sets for a better and easier diving experience.</p>
        </div>
        <div className="eq-carousel-heading-actions">
          <CarouselControls label="bundles" {...carousel} />
          <Link className="eq-view-bundles" to={equipmentPaths.bundles}>View All Bundles →</Link>
        </div>
      </div>
      <div className="eq-bundle-reveal" data-reveal>
        <div className="eq-bundle-grid" key={carousel.offset} data-direction={carousel.direction}>
          {carousel.visible.map((bundle) => <BundleCard key={bundle.id} bundle={bundle} />)}
        </div>
      </div>
    </section>
  )
}

export function ProductCard({ product, reveal = false }) {
  const { addToCart, openDetails } = useShop()
  const { id, name, price, rating, reviews } = product
  const stars = Math.round(rating)

  return (
    <article className="eq-product-card" data-product={id} data-reveal={reveal ? '' : undefined}>
      <button type="button" className="eq-product-photo" aria-label={`View ${name} details`} onClick={(event) => openDetails(product, event.currentTarget)}>
        <Artwork file={product.image} loading="lazy" />
      </button>
      <FavoriteButton item={product} />
      <h3><button type="button" onClick={(event) => openDetails(product, event.currentTarget)}>{name}</button></h3>
      <div className="eq-product-purchase">
        <div>
          <p className="eq-product-price">{formatPrice(price)}</p>
          <p className="eq-product-rating" role="img" aria-label={`${rating} out of 5 stars, ${reviews} reviews`}>
            <span className="eq-stars" aria-hidden="true">{'★'.repeat(stars)}{'☆'.repeat(5 - stars)}</span>
            <span className="eq-review-count" aria-hidden="true">({reviews})</span>
          </p>
        </div>
        <button type="button" className="eq-cart" aria-label={product.available ? `Add ${name} to cart` : `${name} is out of stock`}
          disabled={!product.available} onClick={() => addToCart(product)}>
          <Artwork file="cart-icon.svg" />
        </button>
      </div>
    </article>
  )
}

const landingProducts = [
  ...products.filter((product) => product.featured),
  ...[
    'surge-dry-snorkel', 'reef-jacket-bcd', 'signal-color-computer', 'reef-capture-camera',
    'beam-dive-torch', 'grip-neoprene-gloves', 'shore-neoprene-boots', 'pelagic-5-wetsuit',
  ].map((id) => productById.get(id)),
]
const popularProducts = [...new Set([...landingProducts, ...products.filter((product) => product.popular)])]
const defaultFilters = { category: 'all', query: '' }
const carouselBreakpoints = [355, 650, 920, 1100].map((width) => window.matchMedia(`(max-width: ${width}px)`))

function watchCarouselWidth(listener) {
  carouselBreakpoints.forEach((query) => query.addEventListener('change', listener))
  return () => carouselBreakpoints.forEach((query) => query.removeEventListener('change', listener))
}

function carouselWidth() {
  return carouselBreakpoints.findIndex((query) => query.matches)
}

function useCarousel(items, isBundle = false) {
  const size = useSyncExternalStore(watchCarouselWidth, carouselWidth)
  const perView = (isBundle ? [3, 1, 1, 2, 3] : [4, 1, 2, 2, 3])[size + 1]
  const [position, setPosition] = useState({ page: 0, direction: 0 })
  const lastOffset = Math.max(0, items.length - perView)
  const pageCount = Math.max(1, Math.ceil(items.length / perView))
  const page = Math.min(position.page, pageCount - 1)
  const offset = Math.min(page * perView, lastOffset)

  function move(direction) {
    setPosition({ page: (page + direction + pageCount) % pageCount, direction })
  }

  return { offset, direction: position.direction, visible: items.slice(offset, offset + perView), multiple: lastOffset > 0, move }
}

function CarouselControls({ label, multiple, move }) {
  if (!multiple) return null
  return (
    <div className="eq-carousel-controls">
      <button type="button" aria-label={`Previous ${label}`} onClick={() => move(-1)}>
        <Artwork file="carousel-arrow-circle.svg" /><span aria-hidden="true">&lt;</span>
      </button>
      <button type="button" aria-label={`Next ${label}`} onClick={() => move(1)}>
        <Artwork file="carousel-arrow-circle.svg" /><span aria-hidden="true">&gt;</span>
      </button>
    </div>
  )
}

function PopularProductGrid({ products, direction }) {
  const grid = useReveal()
  return (
    <div className="eq-product-grid" ref={grid} data-direction={direction}>
      {products.map((product) => <ProductCard key={product.id} product={product} reveal />)}
      {products.length === 0 && (
        <div className="eq-empty eq-search-empty">
          <h3>No equipment matches your search</h3>
          <p>Try a product name, brand, or category, or clear the filters to see popular equipment.</p>
        </div>
      )}
    </div>
  )
}

function PopularEquipment({ filters, clearFilters, headingRef }) {
  const filtered = filters.category !== 'all' || Boolean(filters.query)
  const items = filtered ? filterProducts(filters) : popularProducts
  const carousel = useCarousel(items)
  const heading = filters.query ? 'Search Results' : filtered ? categoryName(filters.category) : 'Popular Equipment'

  return (
    <section className={filtered ? 'eq-popular eq-popular-filtered' : 'eq-popular'} aria-labelledby="equipment-products">
      <Artwork className="eq-wave eq-popular-wave" file="soft-dual-wave-transition-to-reef-feature.svg" />
      <div className="eq-section-heading">
        <div>
          <h2 id="equipment-products" ref={headingRef} tabIndex={-1}>{heading}</h2>
          {filtered && (
            <div className="eq-results-summary">
              <p role="status">{items.length} {items.length === 1 ? 'product' : 'products'}</p>
              <button type="button" className="eq-text-button" onClick={clearFilters}>Clear filters</button>
            </div>
          )}
        </div>
        <div className="eq-carousel-heading-actions">
          <CarouselControls label="products" {...carousel} />
          <Link className="eq-view-products" to={equipmentPaths.products}>View All Products →</Link>
        </div>
      </div>
      <PopularProductGrid key={carousel.offset + ':' + carousel.visible.length} products={carousel.visible} direction={carousel.direction} />
    </section>
  )
}

function EquipmentCTA() {
  return (
    <section className="eq-cta motion-discovery" aria-labelledby="equipment-explore">
      <div className="eq-reef-image">
        <Artwork className="eq-reef-photo motion-discovery-image" file="reef-photo.png" />
      </div>
      <Artwork className="eq-wave eq-reef-fade" file="reef-photo-fade.svg" />
      <Artwork className="eq-reef-coral motion-coral" file="reef-coral.svg" />
      <Artwork className="eq-reef-fish" file="reef-fish.svg" />
      <div className="eq-cta-copy">
        <p className="eq-cta-kicker" aria-label="Explore more">E X P L O R E  M O R E</p>
        <h2 id="equipment-explore">Equip Yourself<br />for Deeper Discoveries</h2>
        <p className="eq-cta-description">From essential gear to advanced equipment, find everything you need for a safer and more enjoyable underwater experience.</p>
        <Link className="eq-shop" to={equipmentPaths.products}>
          <Artwork file="shop-button-background.svg" />
          <span>Shop All Equipment </span>
        </Link>
      </div>
      <Artwork className="eq-reef-bubbles" file="reef-bubbles.svg" />
    </section>
  )
}

export default function EquipmentPage() {
  const page = useReveal()
  const [filters, setFilters] = useState(() => window.history.state?.equipmentFilters ?? defaultFilters)
  const [query, setQuery] = useState(filters.query)
  const headingRef = useRef(null)

  function applyFilters(next, { scroll = true } = {}) {
    setFilters(next)
    setQuery(next.query)
    window.history.replaceState({ ...window.history.state, equipmentFilters: next }, '')
    if (scroll) {
      window.requestAnimationFrame(() => {
        const heading = headingRef.current
        if (!heading) return
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        heading.focus({ preventScroll: true })
        heading.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' })
      })
    }
  }

  function updateQuery(value) {
    setQuery(value)
    if (!value && filters.query) applyFilters(defaultFilters, { scroll: false })
  }

  return (
    <>
      <div ref={page}>
        <EquipmentHero query={query} onQueryChange={updateQuery}
          onSearch={(query) => applyFilters({ category: 'all', query })} />
        <EquipmentCategories selected={filters.category} onSelect={(category) => applyFilters({ category, query: '' })} />
        <FeaturedBundles />
        <PopularEquipment key={JSON.stringify(filters)} filters={filters} headingRef={headingRef}
          clearFilters={() => applyFilters(defaultFilters)} />
        <EquipmentCTA />
      </div>
      <CartControl floating />
    </>
  )
}
