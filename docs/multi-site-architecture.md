# Multi-site architecture and launch flow

> **Status:** Design blueprint (no code changes implemented yet).
>
> **Goal:** Run `p99soft.com`, `lyxor.p99soft.com`, `freatnaut.p99soft.com`, and any future `<future>.p99soft.com` (for example `gaming.p99soft.com`) from a single `p99soft-web` platform. Each domain has its own content, branding, navigation, SEO, and leads — managed by the marketing team directly in Strapi, including creating new `<future>.p99soft.com` websites without any code change or redeploy.

---

## 1. Architecture overview

One deployment of each service powers all websites:

| Service | Instances | Role |
| --- | --- | --- |
| **Next.js (`apps/web`)** | 1 | Resolves the incoming domain and renders that website's theme, layout, and content |
| **Hono BFF (`apps/bff`)** | 1 | Resolves hostname to `SiteContext`, fetches site-scoped content from Strapi, handles caching, SEO, and leads |
| **Strapi 5 (`apps/cms`)** | 1 | Single CMS where the marketing team creates websites, manages separate content per domain, and views leads |
| **PostgreSQL** | 1 | Stores all websites and their content (target production DB replacing SQLite) |
| **Redis** *(optional)* | 1 | Shared cache across multiple BFF instances if needed later |
| **Websites** | N | `p99soft.com`, `lyxor.p99soft.com`, `freatnaut.p99soft.com`, `gaming.p99soft.com`, `<future>.p99soft.com` |

```mermaid
flowchart TD
    Visitor["Visitor / Crawler"] --> DNS["DNS + TLS (*.p99soft.com + p99soft.com)"]

    DNS -->|"p99soft.com"| Web["apps/web (Next.js 16 + proxy.ts)"]
    DNS -->|"lyxor.p99soft.com"| Web
    DNS -->|"freatnaut.p99soft.com"| Web
    DNS -->|"<future>.p99soft.com"| Web

    Web --> BFF["apps/bff (Hono API + SiteContext)"]
    BFF --> CMS["apps/cms (Strapi 5)"]
    CMS --> DB["PostgreSQL (Target DB)"]
    BFF -.->|"Optional later"| Redis["Redis (site-namespaced cache)"]
```

### Content model concept: Organization → Sites

- **P99soft** is the parent organization.
- Each domain (`p99soft.com`, `lyxor.p99soft.com`, `freatnaut.p99soft.com`, `gaming.p99soft.com`, `<future>.p99soft.com`) is a **Site** inside Strapi.
- Every piece of content — home page, pages, insights, services, industries, contact page, navigation, footer, SEO, and leads — belongs to **one Site**.
- The marketing team selects the target site in Strapi when creating or editing content, and only that domain displays it.

---

## 2. How `<future>.p99soft.com` works with zero deploy

To create a new website directly from Strapi (for example `gaming.p99soft.com`), domain resolution must be **driven by Strapi**, not by a hardcoded hostname list in code.

### Request resolution flow

```mermaid
sequenceDiagram
    participant U as Browser
    participant P as Next.js proxy.ts
    participant B as Hono BFF
    participant C as Cache (Memory/Redis)
    participant S as Strapi Site Collection

    U->>P: GET https://gaming.p99soft.com/about
    P->>P: Normalize Host header (strip port, lowercase)
    P->>B: Resolve hostname ("gaming.p99soft.com")
    B->>C: Lookup key "domain:gaming.p99soft.com"
    alt Cache hit
        C-->>B: SiteContext { siteId, slug: "gaming", status: "active" }
    else Cache miss
        B->>S: Filter sites where domains contains host and status = "active"
        S-->>B: Site record (or empty)
        B->>C: Store result (short TTL for hits and negative hits)
    end
    alt Found and active
        B-->>P: SiteContext
        P->>P: Rewrite internally to /sites/gaming/about
        P-->>U: Render Gaming theme, nav, SEO, and /about content
    else Unknown or inactive
        B-->>P: null
        P-->>U: 404 Not Found (never fall back to p99soft.com)
    end
```

### Routing details for this repository

- This repo uses **Next.js `16.4.6`** with routes at **`apps/web/app/`** (not `apps/web/src/app/`), so the proxy file goes at **`apps/web/proxy.ts`**.
- The browser URL stays `https://gaming.p99soft.com/about` while Next.js rewrites internally to `/sites/gaming/about`.
- Block direct external requests to `/sites/*` in `proxy.ts` (return `404`).
- Make sure host-dependent App Router routes resolve per site:
  - `apps/web/app/sitemap.ts` (`/sitemap.xml`)
  - `apps/web/app/robots.ts` (`/robots.txt`)
  - `apps/web/app/og/route.tsx` (`/og`)
  - `apps/web/app/icon.svg` and `apps/web/app/apple-icon.png`
- Server API routes (such as `apps/web/app/api/leads/route.ts`) must resolve the site from the validated request host — never trust a `siteId` sent by the browser.
- Cache negative lookups (unknown subdomains) briefly (for example 30–60s) to protect Strapi from random-subdomain requests while keeping newly launched sites fast to go live.

---

## 3. Infrastructure prerequisite (one-time setup)

Once DNS and TLS are configured once, creating `gaming.p99soft.com` or any other `<future>.p99soft.com` in Strapi requires **no DNS, TLS, or code changes**.

| Record type | Host | Target | Notes |
| --- | --- | --- | --- |
| `A` / `ALIAS` | `@` | Frontend ingress | Serves `p99soft.com` |
| `CNAME` | `www` | Frontend hostname | Redirects to `https://p99soft.com` |
| `CNAME` | `*` | Frontend hostname | Covers `lyxor`, `freatnaut`, `gaming`, and any `<future>.p99soft.com` |

### TLS and host trust rules

- A wildcard certificate for `*.p99soft.com` does **not** cover the root domain `p99soft.com`. Configure TLS for **both** `p99soft.com` and `*.p99soft.com`.
- Configure the reverse proxy/CDN to forward the validated host explicitly and strip spoofed `X-Forwarded-Host` headers from clients.
- Unknown or inactive subdomains must return **`404`**, never default to `p99soft.com`.

---

## 4. Strapi content model & dynamic `Site` schema

### New `Site` collection type (`apps/cms/src/api/site/`)

Every website — including `p99soft.com` itself — is one entry in the `Site` collection.

```json
{
  "name": "Gaming",
  "slug": "gaming",
  "status": "active",
  "domains": [
    "gaming.p99soft.com"
  ],
  "isDefault": false,
  "theme": {
    "preset": "dark",
    "primaryColor": "#8B5CF6",
    "accentColor": "#22D3EE",
    "surfaceColor": "#090D16",
    "textColor": "#F8FAFC",
    "fontDisplay": "Manrope",
    "fontBody": "Inter",
    "borderRadius": "10px",
    "headerVariant": "minimal",
    "footerVariant": "compact"
  },
  "brand": {
    "logoLight": "<media>",
    "logoDark": "<media>",
    "favicon": "<media>",
    "defaultOgImage": "<media>"
  },
  "seo": {
    "titleSuffix": "| P99soft Gaming",
    "defaultDescription": "Gaming experiences and platforms built by P99soft.",
    "parentOrganizationUrl": "https://p99soft.com/#organization",
    "allowIndexing": true
  },
  "analytics": {
    "gaMeasurementId": "G-XXXXXXXXXX"
  },
  "leadConfig": {
    "salesforceLeadSource": "Website - Gaming",
    "contactEmail": "gaming@p99soft.com",
    "notifyEmail": "gaming-team@p99soft.com"
  },
  "features": {
    "services": false,
    "industries": false,
    "insights": true,
    "contact": true
  },
  "navigation": [],
  "footer": {}
}
```

### Validations to enforce on `Site`

- `slug`: lowercase alphanumeric + hyphens, unique, immutable after launch.
- `domains`: lowercase hostnames only (no protocol, no path, no port), unique across all `Site` records.
- Reserve non-website subdomains so editors cannot claim them by accident (for example `www`, `api`, `cms`, `admin`, `cdn`, `static`, `staging`, `preview`, `mail`).
- `status`: `"draft" | "active" | "maintenance" | "archived"`. Only `"active"` sites are served publicly; `"maintenance"` returns `503`.

### Migrating current `apps/cms` content types

Today, several Strapi models in this repo are `singleType`s, which can only store one website's content.

| Current content type | Current kind | Target kind | Required change |
| --- | --- | --- | --- |
| `global` | `singleType` | Fold into `site` | Move company name, tagline, contact email, offices, social links, primary CTA, and default OG image into `Site` |
| `home-page` | `singleType` | `collectionType` (or `page` with `isHome: true`) | Add required `site` relation (1 home page per site) |
| `contact-page` | `singleType` | `collectionType` | Add required `site` relation |
| `services-page` | `singleType` | `collectionType` | Add required `site` relation (used when `features.services` is enabled) |
| `industries-page` | `singleType` | `collectionType` | Add required `site` relation (used when `features.industries` is enabled) |
| `insights-page` | `singleType` | `collectionType` | Add required `site` relation (used when `features.insights` is enabled) |
| `page` | `collectionType` | `collectionType` | Add required `site` relation; fix slug uniqueness (see below) |
| `service` | `collectionType` | `collectionType` | Add required `site` relation; fix slug uniqueness |
| `industry` | `collectionType` | `collectionType` | Add required `site` relation; fix slug uniqueness |
| `insight` | `collectionType` | `collectionType` | Add required `site` relation; fix slug uniqueness |
| `lead` | `collectionType` | `collectionType` | Add required `site` relation so leads stay separated per domain |

### Critical Strapi gotcha: global `uid` slugs

Right now `apps/cms/src/api/page/content-types/page/schema.json` defines `slug` as `"type": "uid"`. Strapi enforces `uid` uniqueness **globally across the whole table**, which prevents `p99soft.com/about`, `lyxor.p99soft.com/about`, and `gaming.p99soft.com/about` from all having `slug: "about"`.

**Planned fix:**
- Change `slug` on `page`, `service`, `industry`, and `insight` from `uid` to a plain `string` (validated with `^[a-z0-9-]+$`).
- Enforce **composite uniqueness on `(site, slug)`** in a Strapi lifecycle hook (and a unique database index on `(site_id, slug)` after migrating to PostgreSQL), or maintain a hidden unique `siteSlugKey` field (`gaming:about`).

---

## 5. Hono BFF contract & isolation rules

Every site-aware request resolves to a strongly typed `SiteContext` on the server:

```ts
export interface SiteContext {
  readonly siteId: string; // Strapi v5 documentId
  readonly slug: string;   // e.g. "p99soft", "lyxor", "freatnaut", "gaming"
  readonly hostname: string;
  readonly status: "active" | "maintenance";
  readonly baseUrl: string; // e.g. "https://gaming.p99soft.com"
}
```

### Target API endpoints

```http
GET  /v1/sites/resolve?hostname=gaming.p99soft.com

GET  /v1/sites/:siteSlug/config
GET  /v1/sites/:siteSlug/pages/home
GET  /v1/sites/:siteSlug/pages/contact
GET  /v1/sites/:siteSlug/content-pages
GET  /v1/sites/:siteSlug/content-pages/:slug
GET  /v1/sites/:siteSlug/services
GET  /v1/sites/:siteSlug/services/:slug
GET  /v1/sites/:siteSlug/industries
GET  /v1/sites/:siteSlug/industries/:slug
GET  /v1/sites/:siteSlug/insights
GET  /v1/sites/:siteSlug/insights/:slug
GET  /v1/sites/:siteSlug/sitemap
POST /v1/sites/:siteSlug/leads
```

Every Strapi query inside `apps/bff` must include the mandatory site filter:

```ts
const filters = {
  site: {
    documentId: { $eq: ctx.siteId },
  },
  slug: { $eq: slug },
};
```

### Repo-specific changes needed in `apps/bff` and `apps/web`

These single-site assumptions exist today and must be updated when implementing multi-site:

1. **Fallback seed leak (`apps/bff/src/repo.ts`)**
   - Today, when Strapi fails or returns invalid data, `load()` falls back to `@p99/content`, which contains **P99soft-only** content.
   - In multi-site mode, that would silently display P99soft content on `lyxor.p99soft.com` or `gaming.p99soft.com`.
   - **Fix:** Key fallbacks by site slug (`seed[siteSlug]`), or **fail closed** (return `503` / maintenance) for sites without a dedicated fallback.
2. **Cache keys and revalidation tags (`apps/bff/src/cache.ts`, `apps/bff/src/repo.ts`)**
   - Today keys and tags are global (`"site"`, `"home"`, `"page:about"`).
   - **Fix:** Namespace every cache key and tag with the site slug — for example `site:gaming:config`, `site:gaming:page:about`, `domain:gaming.p99soft.com`.
   - Note: `apps/web/app/api/revalidate/route.ts` already validates tags with `/^[a-z0-9:-]{1,80}$/`, so colon-namespaced tags work without changing the regex.
3. **SEO URLs & brand identity (`apps/bff/src/seo.ts`, `apps/bff/src/env.ts`)**
   - Today `abs()` uses a single `env.SITE_URL`, strips `| P99soft`, references `/brand/p99soft-logo.png`, and emits a single `ORG_ID`.
   - **Fix:** Derive `baseUrl`, `logo`, `titleSuffix`, and `WebSite`/`Organization` JSON-LD from `SiteContext` and the `Site` record. Subdomain sites can reference `https://p99soft.com/#organization` via `parentOrganization`.
4. **Leads & Salesforce routing (`apps/bff/src/app.ts`, `apps/web/app/api/leads/route.ts`, `apps/cms/src/api/lead/...`)**
   - Today `lead_source` is hardcoded to `"Website"` and `apps/web/app/api/leads/route.ts` does not forward the resolved host/site.
   - **Fix:** Attach the resolved `site` relation to every Strapi lead and read `salesforceLeadSource` from `Site.leadConfig`.
5. **Theming & brand assets (`apps/web/app/globals.css`, `apps/web/public/brand/`)**
   - Today `@theme` defines P99soft colors globally and `public/brand/` contains only P99soft logos.
   - **Fix:** Keep default structural tokens in `globals.css`, inject per-site CSS variables server-side in `apps/web/app/sites/[site]/layout.tsx`, and load logos, favicons, and OG images from the `Site` record.
6. **Analytics (`apps/web/components/site/GoogleAnalytics.tsx`)**
   - Pass `analytics.gaMeasurementId` from the resolved `Site` config so each domain tracks independently (or omits GA if unset).
7. **Secrets & environment defaults (`apps/bff/src/env.ts`)**
   - Replace `"change-me"` defaults for `STRAPI_WEBHOOK_SECRET` and `WEB_REVALIDATE_SECRET` with required env checks in production.
8. **Database (`apps/cms/package.json`)**
   - `apps/cms` currently uses `better-sqlite3` (`12.11.1`) on Strapi `5.62.0`. Move to PostgreSQL for production multi-site usage and index `site_id` + `(site_id, slug)` on content tables.

---

## 6. Cache invalidation & webhook flow

Whenever marketing creates, updates, publishes, unpublishes, or deletes content in Strapi:

```mermaid
flowchart LR
    Editor["Marketing Team in Strapi"] -->|"Save / Publish / Delete"| Strapi["Strapi Webhook"]
    Strapi -->|"POST /v1/webhooks/strapi (secret header)"| BFF["Hono BFF"]
    BFF -->|"1. Resolve siteSlug"| Map["Build site-scoped tags"]
    Map -->|"2. Purge"| BFFCache["BFF Cache (Memory / Redis)"]
    Map -->|"3. POST /api/revalidate"| Next["Next.js revalidateTag()"]
```

### Tag naming convention

| Strapi event | Tags invalidated |
| --- | --- |
| `site` updated / published / deleted | `domain:<oldHost>`, `domain:<newHost>`, `site:<slug>:config`, `site:<slug>:home`, `site:<slug>:sitemap` |
| `page` changed on `gaming` (`about`) | `site:gaming:pages`, `site:gaming:page:about`, `site:gaming:sitemap` |
| `insight` changed on `gaming` | `site:gaming:insights`, `site:gaming:insight:<slug>`, `site:gaming:home`, `site:gaming:sitemap` |
| `home-page` changed on `gaming` | `site:gaming:home` |

> Include `site.slug` (and the previous hostname for `site` edits) in the webhook payload or look it up before purging so unpublish/delete events invalidate only that site. If `site.slug` cannot be determined on a delete event, purge that model's entries defensively rather than serving stale content.

---

## 7. Runbook: Launch `<future>.p99soft.com` directly from Strapi

Example: launching **`gaming.p99soft.com`**. No code changes, no PR, and no redeployment required (assuming wildcard DNS/TLS and the platform changes above are already in place).

1. **Create the `Site` entry in Strapi**
   - Open **Content Manager → Site → Create new entry**.
   - Set **Name**: `Gaming`, **Slug**: `gaming`, **Domains**: `["gaming.p99soft.com"]`, **Status**: `draft`.
   - Fill in **Theme**, **Brand assets** (upload files under Media Library folder `/gaming`), **SEO**, **Analytics**, **Lead config**, **Feature flags**, **Navigation**, and **Footer**.
   - Save (keep `draft` until content is ready).
2. **Add content for the new site in Strapi**
   - Create its **Home page**, **Contact page**, and any **Page** / **Insight** / **Service** / **Industry** entries linked to `site = gaming`.
   - Compose pages using the shared Dynamic Zone blocks (`blocks.hero`, `blocks.feature-grid`, `blocks.stats`, `blocks.quote`, `blocks.faq`, `blocks.image`, `blocks.cta-band`, `blocks.rich-text`).
   - Add unique SEO metadata (title, description, share image) on every page.
3. **Preview before launch**
   - Preview the site in staging or via signed preview mode with `noindex` enabled.
   - Verify branding, navigation, links, mobile layout, and contact form submission.
4. **Go live**
   - Switch `Site.status` to `active` and click **Publish**.
   - Strapi fires the webhook → BFF clears `domain:gaming.p99soft.com` and `site:gaming:*` → Next.js revalidates tags.
   - `https://gaming.p99soft.com` is live within seconds.
5. **Post-launch smoke check**
   - [ ] `https://gaming.p99soft.com` renders Gaming theme, logo, navigation, and content (not P99soft).
   - [ ] `https://gaming.p99soft.com/sitemap.xml` lists only Gaming URLs with `https://gaming.p99soft.com/...`.
   - [ ] `https://gaming.p99soft.com/robots.txt` points to Gaming's sitemap (and allows indexing in production).
   - [ ] `https://gaming.p99soft.com/og?title=Test` renders Gaming branding.
   - [ ] Submitting `/contact` creates a `Lead` linked to `site = gaming` and tags Salesforce with `Website - Gaming`.
   - [ ] Editing and publishing a Gaming page does **not** purge or change `p99soft.com`, `lyxor.p99soft.com`, or `freatnaut.p99soft.com`.
   - [ ] Visiting `https://does-not-exist.p99soft.com` returns **`404`**.

---

## 8. Editor workflow, media, and security rules

- **Strapi editor isolation:** Standard Strapi Community roles ([roles-and-access.md](roles-and-access.md)) do **not** automatically enforce row-level isolation per site. If separate marketing teams must only edit their own domain's content, add a custom Strapi policy/middleware checking editor-to-site assignments (and update `docs/roles-and-access.md`).
- **Media organization:** Keep Strapi Media Library folders grouped by site (`/p99soft`, `/lyxor`, `/freatnaut`, `/gaming`, `/shared`).
- **Cookies:** Keep any cookies host-only per domain (never set `Domain=.p99soft.com`).
- **Observability:** Include `siteSlug` and `hostname` on BFF and Next.js logs/errors so issues on one website are easy to trace.
- **Webhook security:** Authenticate webhooks with constant-time secret comparison (`timingSafeEqual`, already used in `apps/bff/src/app.ts`) and handle duplicate webhook deliveries idempotently.
- **No cross-site fallbacks:** If a site's content is missing or inactive, show a proper `404` or `503` for that site — never display another domain's content.
