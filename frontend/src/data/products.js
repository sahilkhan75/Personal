
export const PRODUCT_SIZES = ["S", "M", "L", "XL", "XXL"];

export const PRODUCT_STATUSES = {
    ACTIVE: "ACTIVE",
    OUT_OF_STOCK: "OUT_OF_STOCK",
    COMING_SOON: "COMING_SOON",
    DRAFT: "DRAFT",
};

export const products = [
    // PRODUCT 1 — THE ESSENTIAL TEE
    {
        id: "1",
        sku: "4B-TEE-001",
        slug: "the-essential-tee",
        name: "THE ESSENTIAL TEE",
        category: "T-Shirts",
        price: 1299,
        compareAtPrice: null,
        status: PRODUCT_STATUSES.ACTIVE,
        badge: "NEW ARRIVAL",
        color: "Washed Black",

        description:
            "An everyday essential with a relaxed silhouette. Designed for effortless styling and a clean streetwear look.",

        image:
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",

        images: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",
        ],

        variants: [
            {
                color: "Washed Black",

                image:
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",

                images: [
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=85",
                ],

                sizes: PRODUCT_SIZES.map((size) => ({
                    size,
                    stock: null,
                })),
            },
        ],

        specifications: {
            fabric: "",
            gsm: null,
            fit: "Oversized",
            care: "",
        },
    },

    // PRODUCT 2 — AFTER HOURS HOODIE
    {
        id: "2",
        sku: "4B-HOOD-001",
        slug: "after-hours-hoodie",
        name: "AFTER HOURS HOODIE",
        category: "Hoodies",
        price: 2499,
        compareAtPrice: null,
        status: PRODUCT_STATUSES.ACTIVE,
        badge: "NEW ARRIVAL",
        color: "Charcoal",

        description:
            "A relaxed hoodie concept built around comfort, understated details and after-hours streetwear.",

        image:
            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85",

        images: [
            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85",
        ],

        variants: [
            {
                color: "Charcoal",

                image:
                    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85",

                images: [
                    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=85",
                ],

                sizes: PRODUCT_SIZES.map((size) => ({
                    size,
                    stock: null,
                })),
            },
        ],

        specifications: {
            fabric: "",
            gsm: null,
            fit: "Relaxed",
            care: "",
        },
    },

    // PRODUCT 3 — THE DAILY SWEAT
    {
        id: "3",
        sku: "4B-SWT-001",
        slug: "the-daily-sweat",
        name: "THE DAILY SWEAT",
        category: "Sweatshirts",
        price: 1999,
        compareAtPrice: null,
        status: PRODUCT_STATUSES.ACTIVE,
        badge: "COMING SOON",
        color: "Stone",

        description:
            "A versatile sweatshirt concept with a minimal look for everyday layering.",

        image:
            "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85",

        images: [
            "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85",
        ],

        variants: [
            {
                color: "Stone",

                image:
                    "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85",

                images: [
                    "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1200&q=85",
                ],

                sizes: PRODUCT_SIZES.map((size) => ({
                    size,
                    stock: null,
                })),
            },
        ],

        specifications: {
            fabric: "",
            gsm: null,
            fit: "Relaxed",
            care: "",
        },
    },

    // PRODUCT 4 — IDENTITY OVERSIZED TEE
    {
        id: "4",
        sku: "4B-TEE-002",
        slug: "identity-oversized-tee",
        name: "IDENTITY OVERSIZED TEE",
        category: "T-Shirts",
        price: 1499,
        compareAtPrice: null,
        status: PRODUCT_STATUSES.ACTIVE,
        badge: "NEW ARRIVAL",
        color: "Off White",

        description:
            "A clean oversized tee concept made for simple, expressive everyday outfits.",

        image:
            "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85",

        images: [
            "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85",
        ],

        variants: [
            {
                color: "Off White",

                image:
                    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85",

                images: [
                    "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85",
                ],

                sizes: PRODUCT_SIZES.map((size) => ({
                    size,
                    stock: null,
                })),
            },
        ],

        specifications: {
            fabric: "",
            gsm: null,
            fit: "Oversized",
            care: "",
        },
    },
];
