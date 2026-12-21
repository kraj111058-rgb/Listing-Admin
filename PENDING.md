# PENDING.md — Pending Tasks, Cross-Module Integrations & Architecture Rules

This file is the single reference tracking all completed modules, remaining pending tasks across **Listing-Admin** and **Listing-Web**, and critical architecture rules to remember.

---

## 🧠 0. Critical Architecture Rules & Conventions (Always Remember)

Whenever working on any feature across **Listing-Admin** or **Listing-Web**, strictly adhere to these rules:

1. **SelectOption Standard**:
   - Every select option must strictly follow `{ value: string; label: string }`.
   - `value` MUST always be the record's UUID `id` (e.g. `cat.id`, `st.id`, `c.id`) when connecting to relational database foreign keys. Never pass `name` as `value`.
2. **Zero Dead Code**:
   - Immediately delete legacy mock arrays, dummy lists, and unused interfaces from `dummyData.ts` / `@/data` as soon as Supabase query hook is wired.
3. **Zero Visual Regression**:
   - Preserve 100% of Tailwind classes, layouts, badges, animations, and typography when swapping mock data with live Supabase data.
4. **No Client-side Counting**:
   - Never fetch all records to calculate lengths in JS. Use Supabase relational queries:
     ```typescript
     .select("*, child_table(count)", { count: "exact" })
     ```
     Or count queries with `{ count: "exact", head: true }`.
5. **Search Query Sanitization**:
   - Always sanitize search terms before passing to PostgREST `.or(...)`:
     ```typescript
     const clean = query.replace(/[,()]/g, "").trim();
     ```
6. **No Dead File Uploads (Storage Rule)**:
   - Files / images must only be uploaded to Supabase Storage on form submit, **never** on file picker input change.
   - Always auto-delete old/replaced images on edit, and remove attached images when deleting a record.
7. **TypeScript Verification**:
   - Run typecheck before declaring any task complete:
     ```bash
     node ./node_modules/typescript/bin/tsc --noEmit --incremental false
     ```
8. **Documentation Rule (Never Skip)**:
   - Whenever a new table, column, RLS policy, storage bucket, Edge Function, or trigger is created, **immediately update `docs-supabase/DATABASE_SCHEMA.md`, `docs-supabase/README.md`, and `PENDING.md`**.

---

## ✅ Completed Modules Status

| Module | Supabase Resource | Listing-Admin | Listing-Web | Live Features |
| :--- | :--- | :--- | :--- | :--- |
| **1. Users** | `public.users` | ✅ Full CRUD | ✅ Live Auth Flow | Auth triggers, Roles (`admin`, `user`), Email Confirm |
| **2. Blog Categories** | `public."blog-category"` | ✅ Full CRUD | ✅ Live | RLS, Slug unique |
| **3. Blog Posts** | `public.blogs` | ✅ Full CRUD | ✅ Live | Views counter RPC, `blog-media` bucket |
| **4. Contact Inquiries** | `public.contact_inquiries` | ✅ Full CRUD | ✅ Live submit | Public insert, lightweight stats count |
| **5. Banner Inquiries** | `public.banner_ad_inquiries` | ✅ Full CRUD | ✅ Live submit | Anti-spam partial unique indexes |
| **6. Subscription Plans** | `public.subscription_plans` | ✅ Full CRUD | ✅ Wizard & My Plans | 5 seed plans, limit counters |
| **7. States & Cities** | `public.states`, `public.cities` | ✅ Full CRUD | ✅ Live Dropdowns | 36 States + 18 Cities, Cascading, Relational counts |
| **8. Listing Categories** | `public.categories` | ✅ Full CRUD | ✅ Live Grids/Filters | `onelisty/categories/` bucket, Slugs, Relational counts |
| **9. Business Listings** | `public.listings` | ✅ Approval & Details | ✅ Wizard & Public Pages | `onelisty/listings/` (`covers`, `gallery`), Views RPC, Plan dates & expiry |
| **10. Listing FAQs** | `public.listing_faqs` | ✅ Approval & Manage | ✅ Owner & Public Details | Approval workflow, Active/Inactive toggle |
| **11. Services & Products** | `public.listing_services_products` | ✅ View & Moderate | ✅ Owner & Public Catalog | `onelisty/listings/services-products`, Popular flag |
| **12. Service Inquiries** | `public.service_product_inquiries` | ✅ View & Manage | ✅ Quote Modal & Owner View | Preferred contact, Status workflow |
| **13. Customer Reviews** | `public.listing_reviews` | ✅ Moderation | ✅ Reviews & My Reviews | 1 review/user/listing, Auto-sync listing rating stats |
| **14. Custom UPI Payments & Email** | `public.payments` + `send-payment-email` | ✅ Verify / Reject | ✅ Checkout, Retry, Upgrade, Renew | UTR uniqueness, Branded QR download, Resend email via Webhook + `pg_net` |
| **15. Dashboard Analytics & Sitemaps** | Multiple tables | ✅ Live KPI Cards | ✅ Live Dashboard & Sitemaps | 3 inquiry cards, views sum, `blog/category/city/listing-sitemap.xml` |

---

## ⏳ 1. Remaining Pending Tasks (Real App Backlog)

### A. Public Pages — Home, Featured & SEO (`Listing-Web`)
- [x] **Featured Page (`/featured`)**: Replaced mock `featuredListings` / `ListingItem` (`@/data`) with real Supabase Featured listings (`featured-pro` first, `Approved`, `Active`, non-expired) across `featured/page.tsx`, `featured-content.tsx`, `featured-list.tsx`, and `featured-listing-card.tsx`.
- [x] **Home Page Featured & SEO Phase 1–3 (Part B)**: Replaced mock `featuredListings` and `popularTags` in `featured-listings.tsx`; added `src/lib/seo/`, `Organization`/`WebSite`/`BreadcrumbList` schemas, page metadata, `nofollow` on external business website links, and cleaned unbacked stats / OTP / dofollow copy.
- [x] **Category & City Listing Counts (`Listing-Admin` + `Listing-Web`)**: Added relational `listings(count)` queries across Admin (`CategoriesTable`, `TopCategoryCard`, `CitiesTable`, `LocationStats`) and Web (`CategoriesGrid`, `BrowseCity`) matching `BlogCategory` pattern. Public count badges in `Listing-Web` (`browse-city.tsx`, `categories-grid.tsx`) are temporarily commented out until listing volume scales.
- [ ] **Re-enable Public Category/City Counts (`Listing-Web` — Once directory scales)**: Uncomment count badge JSX in `src/components/features/home/browse-city.tsx` and `src/components/features/categories/categories-grid.tsx`.
- [ ] **SSR Crawlable Home Data (`Phase 3 - Part A` — Deferred per user)**: Fetch `categories`, `cities`, `featuredListings`, `recentListings` server-side in `src/app/(public)/page.tsx` and pass as props to `BrowseCategory`, `BrowseCity`, `MarqueeCategories`, `FeaturedListings`, `RecentListings` so View-Source HTML contains direct links and listings.
- [ ] **Home Minor Cleanups**:
  - `src/components/features/home/hero.tsx`: Replace mock `popularSearches` (`@/data`) with dynamic categories or clean local constants.
  - `src/components/features/home/get-discovered.tsx`: Move static `featuresList` out of `@/data` into local component constant.
- [x] **Dynamic Admin SEO Module**: `public.seo_pages` table (`15-seo-pages.sql`), Admin `/seo` live Supabase CRUD (`seo.service.ts`, `useSeoPages`, `SeoModal`, `SeoPagesTable`, `SeoStats`), and `Listing-Web` dynamic `generateMetadata()` (`buildDynamicMetadata()` + `revalidate = 60` across all 11 static public pages) completed.

### B. Notifications Module (`Listing-Admin` + `Listing-Web`) *(Deferred — Do Later / `baad me`)*
- [ ] Create `docs-supabase/15-notifications.sql` (`public.notifications` table, RLS policies, triggers/preferences as needed).
- [ ] **Listing-Admin**: Replace mock `@/data` in `Notifications.tsx`, `NotificationsTable.tsx`, `NotificationStats.tsx`, `SendNotificationModal.tsx`, `Navbar.tsx`.
- [ ] **Listing-Web**: Replace mock `@/data` in `notifications-view.tsx`, `notifications-table.tsx`, `dashboard-topbar.tsx`.

### C. Email Templates Branded HTML UI (2 Auth + 2 Payment)
- [ ] Upgrade all 4 active email HTML templates (2 Supabase Auth: **Confirm Signup** & **Reset Password**, plus 2 `send-payment-email/index.ts` templates: **Paid** & **Rejected**) to a unified branded OneListy HTML design.

### D. Supabase Advisor Warnings Cleanup *(Deferred — details in [`docs-supabase/SUPABASE_PENDING_NOTES.md`](./docs-supabase/SUPABASE_PENDING_NOTES.md))*
- [ ] Pin `search_path` on `handle_new_user()`, `handle_user_email_confirmed()`, `is_admin()`.
- [ ] `REVOKE EXECUTE` on 8 trigger functions and `FROM anon` on `delete_user_by_admin` / `update_user_status_by_admin` *(keep public/RLS RPCs untouched)*.
- [ ] Optional performance polish: `(select auth.<fn>())` on `public.users` RLS policies, FK indexes (`blogs_category_id_fkey`, `payments_plan_id_fkey`), Leaked Password Protection.

### E. Advertisements Management (`Listing-Admin`)
- [ ] Implement live Advertisements module replacing `<ComingSoon />` in `src/pages/advertisements/Advertisements.tsx` (when scheduled).

### F. Production Launch & Optional Enhancements
- [x] **Custom Domain Connected (`https://www.onelisty.com`)**: Verified domain & DNS, updated `Listing-Web/.env` (`NEXT_PUBLIC_APP_URL`), added `VITE_APP_URL` across `Listing-Admin` (`.env`, `BlogTable.tsx`, `Sidebar.tsx`, `ListingDetails.tsx`), updated real OneListy social links (`footer.tsx`, `seo-config.ts`), and moved `STATIC_PAGE_SEO_FALLBACK` to `seo-config.ts`.
- [x] **Supabase Auth URL Configuration**: Updated `Site URL` (`https://www.onelisty.com`) and `Redirect URLs` (`https://www.onelisty.com/**`).
- [x] **Edge Function Secret (`WEB_APP_URL`)**: Updated `WEB_APP_URL` in Supabase Edge Functions Secrets and fallback in `send-payment-email/index.ts` (v3) to `https://www.onelisty.com`.
- [x] **Resend Custom Domain (`onelisty.com`)**: Verified domain in Resend (`rsend.onelisty.com` SPF + `onelisty.com` DKIM), updated `from` email to `OneListy <no-reply@onelisty.com>` in `send-payment-email/index.ts` (v3 `ACTIVE`) and Supabase Auth Custom SMTP, and verified live Inbox delivery (`mailed-by: rsend.onelisty.com`, `signed-by: onelisty.com`, TLS).
- [ ] Optional: Google OAuth (`Continue with Google`) via `supabase.auth.signInWithOAuth({ provider: 'google' })`.

---

## 📌 2. `DATABASE_SCHEMA.md` Documentation Status

- [x] Tables 1–9 (`users`, `blog-category`, `blogs`, `contact_inquiries`, `banner_ad_inquiries`, `subscription_plans`, `states`, `cities`, `categories`)
- [x] Table 10: `public.listings` (`08-listings.sql`)
- [x] Table 11: `public.listing_faqs` (`09-listing-faqs.sql`)
- [x] Table 12: `public.listing_services_products` (`10-listing-services-products.sql`)
- [x] Table 13: `public.service_product_inquiries` (`11-service-product-inquiries.sql`)
- [x] Table 14: `public.listing_reviews` (`12-listing-reviews.sql`)
- [x] Table 15: `public.payments` (`13-payments.sql`) + `send-payment-email` Edge Function & Webhook (`14-payment-email-webhook.md`)
- [x] Table 16: `public.seo_pages` (`15-seo-pages.sql` — Admin CRUD + `Listing-Web` dynamic metadata live)
- [ ] Future: `public.notifications` (when Notifications Module is implemented)
- [ ] Future: `public.advertisements` (when Advertisements Module is implemented)
