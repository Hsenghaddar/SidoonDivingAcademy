import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BundleCard, ProductCard } from './EquipmentPage.jsx'
import { bundles, categories, equipmentPaths, filterProducts } from './catalog.js'
import { CartControl, useShop } from './Shop.jsx'

const sortOptions = {
  popular: { label: 'Popularity', compare: (a, b) => Number(b.popular) - Number(a.popular) || b.reviews - a.reviews },
  'price-low': { label: 'Price, low to high', compare: (a, b) => a.price - b.price },
  'price-high': { label: 'Price, high to low', compare: (a, b) => b.price - a.price },
  rating: { label: 'Highest rating', compare: (a, b) => b.rating - a.rating || b.reviews - a.reviews },
}

function readFilters(params) {
  const category = params.get('category')
  const sort = params.get('sort')
  return {
    category: categories.some((item) => item.id === category) ? category : 'all',
    sort: Object.hasOwn(sortOptions, sort) ? sort : 'popular',
    q: params.get('q')?.trim() ?? '',
    saved: params.get('saved') === '1',
  }
}

function useFilters(type) {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const [draft, setDraft] = useState(filters.q)

  useEffect(() => {
    setDraft(filters.q)
  }, [filters.q])

  function update(changes) {
    const next = { ...filters, ...changes }
    const nextParams = new URLSearchParams()
    if (type === 'products') {
      if (next.q) nextParams.set('q', next.q)
      if (next.category !== 'all') nextParams.set('category', next.category)
      if (next.sort !== 'popular') nextParams.set('sort', next.sort)
    }
    if (next.saved) nextParams.set('saved', '1')
    if (params.toString() !== nextParams.toString()) setParams(nextParams)
    setDraft(next.q)
  }

  return { filters, draft, setDraft, update }
}

function ProductFilters({ filters, draft, setDraft, update }) {
  return (
    <form className="eq-catalog-filters" role="search" aria-label="Filter equipment"
      onSubmit={(event) => { event.preventDefault(); update({ q: draft.trim() }) }}>
      <label>
        Search equipment
        <span className="eq-catalog-search">
          <input type="search" value={draft} placeholder="Name, brand, category" onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" className="eq-primary">Search</button>
        </span>
      </label>
      <label>
        Category
        <select value={filters.category} onChange={(event) => update({ category: event.target.value, q: draft.trim() })}>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={filters.sort} onChange={(event) => update({ sort: event.target.value, q: draft.trim() })}>
          {Object.entries(sortOptions).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </form>
  )
}

export function CatalogView({ type }) {
  const { favorites } = useShop()
  const { filters, draft, setDraft, update } = useFilters(type)
  const productView = type === 'products'
  const title = productView ? 'Equipment Catalog' : 'Equipment Bundles'
  const savedParam = filters.saved ? '?saved=1' : ''
  const matchingItems = productView ? filterProducts({ category: filters.category, query: filters.q }) : bundles
  const items = matchingItems.filter((item) => !filters.saved || favorites.includes(item.id))
  if (productView) items.sort(sortOptions[filters.sort].compare)

  function clearFilters() {
    update({ q: '', category: 'all', sort: 'popular', saved: false })
  }

  return (
    <main className="eq-catalog">
      <nav className="eq-breadcrumb" aria-label="Breadcrumb">
        <a href={equipmentPaths.landing}>Equipment</a><span aria-hidden="true">/</span><span aria-current="page">{productView ? 'Products' : 'Bundles'}</span>
      </nav>
      <div className="eq-catalog-title">
        <h1>{title}</h1>
        <CartControl />
      </div>
      <nav className="eq-catalog-tabs" aria-label="Shop equipment">
        <a href={equipmentPaths.products + savedParam} aria-current={productView ? 'page' : undefined}>Products</a>
        <a href={equipmentPaths.bundles + savedParam} aria-current={!productView ? 'page' : undefined}>Bundles</a>
        <button type="button" aria-pressed={filters.saved} onClick={() => update({ saved: !filters.saved, q: draft.trim() })}>
          Saved items <span>({favorites.length})</span>
        </button>
      </nav>
      {productView && <ProductFilters filters={filters} draft={draft} setDraft={setDraft} update={update} />}
      <div className="eq-catalog-summary">
        <p role="status">{items.length} {productView ? (items.length === 1 ? 'product' : 'products') : (items.length === 1 ? 'bundle' : 'bundles')}</p>
        {(productView || filters.saved) && <button type="button" className="eq-text-button" onClick={clearFilters}>Clear filters</button>}
      </div>
      {items.length === 0 && (
        <div className="eq-empty">
          <h2>{filters.saved ? 'No saved items match these filters' : 'No matching equipment'}</h2>
          <button type="button" className="eq-primary" onClick={clearFilters}>Browse {productView ? 'all products' : 'all bundles'}</button>
        </div>
      )}
      <div className={productView ? 'eq-catalog-products' : 'eq-catalog-bundles'}>
        {items.map((item) => (
          productView ? <ProductCard key={item.id} product={item} catalog /> : <BundleCard key={item.id} bundle={item} catalog />
        ))}
      </div>
    </main>
  )
}
