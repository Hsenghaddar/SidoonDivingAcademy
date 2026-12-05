# Shared navigation, footer, and local profiles

Use the shared Navbar and Footer from `src/components` inside a React Router provider. The components use the academy artwork in `src/assets`. The local font definitions are in `src/components/fonts.css`.

```jsx
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import './components/fonts.css'

export default function Page() {
  return (
    <>
      <Navbar />
      <main>{/* Page content */}</main>
      <Footer />
    </>
  )
}
```

`SiteLayout` is the equivalent wrapper. The existing app renders it once around page content. When adding a route inside that wrapper, return only the page body. Set the document body margin to zero in a separate app shell if you use these components outside the current app.

```jsx
import SiteLayout from './components/SiteLayout.jsx'
import { AccountProvider } from './context/AccountContext.jsx'
import { ShopAccountControl, ShopProvider } from './equipment/Shop.jsx'
import './equipment/equipment.css'
import './equipment/shop.css'

function AppShell({ children }) {
  return (
    <div className="equipment-page">
      <AccountProvider>
        <ShopProvider>
          <SiteLayout accountControl={<ShopAccountControl />}>
            {children}
          </SiteLayout>
        </ShopProvider>
      </AccountProvider>
    </div>
  )
}
```

The shopping dialogs use the existing `.equipment-page` theme wrapper and the Equipment shopping stylesheet. For a page that only needs the shared navbar and footer, import them directly or use `SiteLayout` without an account control.

Navbar uses React Router's `NavLink`. Equipment stays active on its catalog subroutes, and Home matches only `/`. Pass the shopping profile icon through `accountControl`. Navbar's optional `active` prop selects the original white-on-hero branding for pages that need it.

## Routes

| Status | Paths |
| --- | --- |
| Implemented | `/equipment`, `/equipment/products`, `/equipment/bundles` |
| Pending page content | `/`, `/about`, `/courses`, `/recycling`, `/explore`, `/contact` |
| Pending booking and footer destinations | `/book`, `/learn`, `/certifications` |

Earlier links to `/explore-the-sea` and `/learn-about-diving` redirect to the shared routes.

The preview provides a shared coming-soon view for pending routes. Wire new page components in `App.jsx` as they land. Footer social icons currently link to the platforms. Pass confirmed academy URLs through the Footer or SiteLayout `socialUrls` prop with the keys `instagram`, `facebook`, `tiktok`, and `youtube`.

## Local shopping profiles

Call `useAccount()` under `AccountProvider` to read `profiles` and `activeProfile`, or call `createProfile(displayName)`, `selectProfile(id)`, and `signOut()`. The active profile is `null` during guest shopping. `createProfile` returns a validation message or an empty string on success. Use the existing `useShop()` under `ShopProvider` for shopping reads and actions.

| Browser storage key | Contents |
| --- | --- |
| `sidoon-profiles-v1` | Profile IDs and display names |
| `sidoon-active-profile-v1` | The active profile ID or `null` |
| `sidoon-shop-v2:<owner>:cart` | Item IDs mapped to quantities |
| `sidoon-shop-v2:<owner>:wishlist` | Saved product and bundle IDs |

`<owner>` is `guest` or a generated profile ID. The old `sidoon-equipment-shop-v1` data stays intact and seeds each guest bucket until that bucket is first written. Profiles created later start with empty buckets. Profiles use local browser storage and display names, with access available to anyone using that browser.
