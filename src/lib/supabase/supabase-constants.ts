const DATABASE = {
    USERS: "users",
    BLOGS_CATEGORY: "blog-category",
    BLOG_AUTHORS: "blog_authors",
    BLOGS: "blogs",
    CONTACT_INQUIRIES: "contact_inquiries",
    BANNER_AD_INQUIRIES: "banner_ad_inquiries",
    SUBSCRIPTION_PLANS: "subscription_plans",
    STATES: "states",
    CITIES: "cities",
    CATEGORIES: "categories",
    LISTINGS: "listings",
    LISTING_FAQS: "listing_faqs",
    LISTING_SERVICES_PRODUCTS: "listing_services_products",
    SERVICE_PRODUCT_INQUIRIES: "service_product_inquiries",
    LISTING_REVIEWS: "listing_reviews",
    PAYMENTS: "payments",
    SEO_PAGES: "seo_pages"
}

const STORAGE = {
    BUCKETS: {
        ONELISTY: "onelisty"
    },
    FOLDERS: {
        BLOG_COVERS: "blogs/covers",
        BLOG_AUTHORS: "blogs/author-avatar",
        CATEGORIES: "categories",
        USER_PROFILE: "user-profile",
        LISTING_COVERS: "listings/covers",
        LISTING_GALLERY: "listings/gallery",
        LISTING_SERVICES_PRODUCTS: "listings/services-products",
        PAYMENTS: "payments",
    }
}

export const SUPABASE_CONSTANTS = {
    DB_TABLES: DATABASE,
    STORAGE: STORAGE
} as const;