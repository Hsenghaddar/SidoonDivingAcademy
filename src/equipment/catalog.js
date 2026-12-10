export const categories = [
  { id: 'all', name: 'All Equipment', icon: 'all' },
  { id: 'masks', name: 'Masks & Snorkels', icon: 'mask' },
  { id: 'fins', name: 'Fins', icon: 'fins' },
  { id: 'wetsuits', name: 'Wetsuits', icon: 'wetsuit' },
  { id: 'bcds', name: 'BCDs', icon: 'bcd' },
  { id: 'regulators', name: 'Regulators', icon: 'regulator' },
  { id: 'computers', name: 'Dive Computers', icon: 'dive-computer' },
  { id: 'accessories', name: 'Accessories', icon: 'accessories' },
]

const figmaBundles = [
  {
    id: 'snorkeling-essentials',
    name: 'Snorkeling Essentials',
    description: 'Everything you need to explore the surface.',
    contents: 'Mask + Snorkel + Fins',
    details: 'A surface exploration set with a dive mask, a dry snorkel and a pair of fins.',
    items: ['aquapro-dive-mask', 'surge-dry-snorkel', 'oceanflex-fins'],
    specs: { Activity: 'Surface snorkeling', 'Included pieces': 'Mask, snorkel and fins' },
  },
  {
    id: 'wetsuit-bundle',
    name: 'Wetsuit Bundle',
    description: 'Stay warm and comfortable in all conditions.',
    contents: 'Wetsuit + Boots + Gloves + Bag',
    details: 'Pair a full-length wetsuit with neoprene boots and gloves. Pack the set together in the included gear bag.',
    items: ['neowave-wetsuit', 'shore-neoprene-boots', 'grip-neoprene-gloves', 'deck-mesh-duffel'],
    specs: { Activity: 'Recreational diving', 'Included pieces': 'Wetsuit, boots, gloves and bag' },
  },
  {
    id: 'full-dive-set',
    name: 'Full Dive Set',
    description: 'A complete set for certified divers.',
    contents: 'BCD + Regulator + Computer',
    details: 'A jacket-style BCD, regulator and wrist computer bundled for certified recreational divers.',
    items: ['reef-jacket-bcd', 'deepair-regulator', 'depthline-computer'],
    specs: { Activity: 'Recreational scuba', 'Included pieces': 'BCD, regulator and computer' },
  },
]

// Prices are illustrative USD amounts in cents.
const figmaProducts = [
  {
    id: 'aquapro-dive-mask', name: 'AquaPro Dive Mask', brand: 'AquaPro', category: 'masks', price: 3200, rating: 4, reviews: 24,
    description: 'A low-profile recreational dive mask.',
    details: 'A soft skirt and adjustable strap sit close to the face, while blue trim frames the wide viewing area.',
    specs: { Lens: 'Tempered glass', Skirt: 'Silicone' },
  },
  {
    id: 'oceanflex-fins', name: 'OceanFlex Fins', brand: 'OceanFlex', category: 'fins', price: 6500, rating: 5, reviews: 18,
    description: 'Blue paddle fins for recreational diving.',
    details: 'Flexible blue blades and adjustable heel straps suit a recreational dive kit.',
    specs: { Blade: 'Paddle', Heel: 'Open with adjustable strap' },
  },
  {
    id: 'neowave-wetsuit', name: 'NeoWave Wetsuit', brand: 'NeoWave', category: 'wetsuits', price: 15500, rating: 4, reviews: 32,
    description: 'Full-coverage black and blue wetsuit.',
    details: 'Stretch panels at the shoulders and sides allow movement in a full-coverage neoprene suit.',
    specs: { Material: 'Neoprene', Cut: 'Full length' },
  },
  {
    id: 'deepair-regulator', name: 'DeepAir Regulator', brand: 'DeepAir', category: 'regulators', price: 28000, rating: 4, reviews: 12,
    description: 'A recreational regulator with an analog gauge.',
    details: 'Includes a first stage, hose-mounted second stage and analog pressure gauge.',
    specs: { Type: 'Recreational scuba regulator', Gauge: 'Analog' },
  },
]
import { demoProducts } from './demoProducts.js'


const demoBundles = [
  {
    id: 'beginner-diver-kit', name: 'Beginner Diver Kit',
    description: 'A simple kit for getting started in the water.',
    contents: 'Mask + Dry Snorkel + Fins',
    details: 'A clear-skirt mask, dry-top snorkel and short fins for practice sessions and surface exploration.',
    items: ['clearwater-mask', 'surge-dry-snorkel', 'tide-compact-fins'],
    specs: { Activity: 'Surface snorkeling', 'Included pieces': '3' },
  },
  {
    id: 'advanced-diver-kit', name: 'Advanced Diver Kit',
    description: 'Three core pieces for a configurable scuba kit.',
    contents: 'Wing + Regulator + Computer',
    details: 'Combines a backplate and wing, a sealed regulator and a color wrist computer.',
    items: ['forge-wing-bcd', 'depth-sealed-regulator', 'signal-color-computer'],
    specs: { Activity: 'Recreational scuba', 'Included pieces': '3' },
  },
  {
    id: 'dive-accessories-kit', name: 'Dive Accessories Kit',
    description: 'Compact essentials for the gear bag.',
    contents: 'Torch + Marker Buoy + Dry Bag',
    details: 'A wrist-strap torch, surface marker with reel, and roll-top bag for keeping small items together.',
    items: ['beam-dive-torch', 'signal-surface-buoy', 'harbor-dry-bag'],
    specs: { 'Bag capacity': '15 L', 'Included pieces': '3' },
  },
]

export const products = [
  ...figmaProducts.map((product) => ({
    ...product, image: `${product.id}.png`, available: true, popular: true, featured: true,
  })),
  ...demoProducts.map((product) => ({
    available: true, popular: false, featured: false,
    ...product, image: `demo/${product.id}.jpg`,
  })),
]

export const productById = new Map(products.map((item) => [item.id, item]))
const bundleDiscountPercent = 12

function priceBundle(bundle, image, featured) {
  const componentPrice = bundle.items.reduce((sum, id) => sum + productById.get(id).price, 0)
  const price = Math.round(componentPrice * (100 - bundleDiscountPercent) / 100)
  return { ...bundle, componentPrice, price, image, featured, available: true }
}

export const bundles = [
  ...figmaBundles.map((bundle) => priceBundle(bundle, `${bundle.id}.png`, true)),
  ...demoBundles.map((bundle) => priceBundle(bundle, `demo/${bundle.id}.jpg`, false)),
]

export const shopItems = new Map([...products, ...bundles].map((item) => [item.id, item]))
export const categoryName = (id) => categories.find((category) => category.id === id)?.name ?? 'All Equipment'

export const equipmentPaths = { landing: '/equipment', products: '/equipment/products', bundles: '/equipment/bundles' }

export function filterProducts({ category = 'all', query = '' } = {}) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return products.filter((product) => {
    if (category !== 'all' && category !== product.category) return false
    const searchable = [product.name, product.brand, categoryName(product.category), product.description].join(' ').toLowerCase()
    return words.every((word) => searchable.includes(word))
  })
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const formatPrice = (cents) => currency.format(cents / 100)
