import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BundleCard, ProductCard } from './EquipmentPage.jsx'
import { bundles, categories, equipmentPaths, filterProducts, productById } from './catalog.js'
import { CartControl } from './Shop.jsx'

const sortOptions = {
  popular: { label: 'Popularity', compare: (a, b) => Number(Boolean(b.popular ?? b.featured)) - Number(Boolean(a.popular ?? a.featured)) || (b.reviews ?? 0) - (a.reviews ?? 0) },
  'price-low': { label: 'Price, low to high', compare: (a, b) => a.price - b.price },
  'price-high': { label: 'Price, high to low', compare: (a, b) => b.price - a.price },
  rating: { label: 'Highest rating', compare: (a, b) => b.rating - a.rating || b.reviews - a.reviews },
}

function readFilters(params, productView) {
  const category = params.get('category')
  const sort = params.get('sort')
  return {
    category: categories.some((item) => item.id === category) ? category : 'all',
    sort: Object.hasOwn(sortOptions, sort) && (productView || sort !== 'rating') ? sort : 'popular',
    q: params.get('q')?.trim() ?? '',
  }
}

function useFilters(productView) {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params, productView)
  const [draft, setDraft] = useState(filters.q)

  useEffect(() => {
    setDraft(filters.q)
  }, [filters.q])

  function update(changes) {
    const next = { ...filters, ...changes }
    const nextParams = new URLSearchParams()
    if (next.q) nextParams.set('q', next.q)
    if (next.category !== 'all') nextParams.set('category', next.category)
    if (next.sort !== 'popular') nextParams.set('sort', next.sort)
    if (params.toString() !== nextParams.toString()) setParams(nextParams)
    setDraft(next.q)
  }

  return { filters, draft, setDraft, update }
}

function CatalogFilters({ filters, draft, setDraft, update, productView }) {
  return (
    <form className="eq-catalog-filters" role="search" aria-label={productView ? 'Filter equipment' : 'Filter bundles'}
      onSubmit={(event) => { event.preventDefault(); update({ q: draft.trim() }) }}>
      <label>
        {productView ? 'Search equipment' : 'Search bundles'}
        <span className="eq-catalog-search">
          <input type="search" value={draft} placeholder={productView ? 'Name, brand, category' : 'Name or included equipment'} onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" className="eq-primary">Search</button>
        </span>
      </label>
      <label>
        {productView ? 'Category' : 'Includes equipment from'}
        <select value={filters.category} onChange={(event) => update({ category: event.target.value, q: draft.trim() })}>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={filters.sort} onChange={(event) => update({ sort: event.target.value, q: draft.trim() })}>
          {Object.entries(sortOptions).filter(([value]) => productView || value !== 'rating')
            .map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </form>
  )
}

export function CatalogView({ type }) {
  const productView = type === 'products'
  const { filters, draft, setDraft, update } = useFilters(productView)
  const title = productView ? 'Equipment Catalog' : 'Equipment Bundles'
  const items = productView ? filterProducts({ category: filters.category, query: filters.q }) : bundles.filter((bundle) => {
    const equipment = bundle.items.map((id) => productById.get(id))
    if (filters.category !== 'all' && !equipment.some((item) => item.category === filters.category)) return false
    const text = [bundle.name, bundle.contents, bundle.description, ...equipment.map((item) => item.name)].join(' ').toLowerCase()
    return filters.q.toLowerCase().split(/\s+/).every((word) => text.includes(word))
  })
  items.sort(sortOptions[filters.sort].compare)

  function clearFilters() {
    update({ q: '', category: 'all', sort: 'popular' })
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
        <a href={equipmentPaths.products} aria-current={productView ? 'page' : undefined}>Products</a>
        <a href={equipmentPaths.bundles} aria-current={!productView ? 'page' : undefined}>Bundles</a>
      </nav>
      <CatalogFilters filters={filters} draft={draft} setDraft={setDraft} update={update} productView={productView} />
      <div className="eq-catalog-summary">
        <p role="status">{items.length} {productView ? (items.length === 1 ? 'product' : 'products') : (items.length === 1 ? 'bundle' : 'bundles')}</p>
        <button type="button" className="eq-text-button" onClick={clearFilters}>Clear filters</button>
      </div>
      {items.length === 0 && (
        <div className="eq-empty">
          <h2>{productView ? 'No matching equipment' : 'No matching bundles'}</h2>
          <button type="button" className="eq-primary" onClick={clearFilters}>Browse {productView ? 'all products' : 'all bundles'}</button>
        </div>
      )}
      <div className={productView ? 'eq-catalog-products' : 'eq-catalog-bundles'}>
        {items.map((item) => (
          productView ? <ProductCard key={item.id} product={item} /> : <BundleCard key={item.id} bundle={item} catalog />
        ))}
      </div>
    </main>
  )
}
