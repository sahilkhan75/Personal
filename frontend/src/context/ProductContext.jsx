
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    products as initialProducts,
    PRODUCT_SIZES,
    PRODUCT_STATUSES,
} from "../data/products.js";

const ProductContext = createContext(null);

const STORAGE_KEY = "4b-demo-products";

function generateId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateSlug(name = "") {
    return String(name)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function normalizeSizes(sizes = []) {
    const existingSizes = Array.isArray(sizes) ? sizes : [];

    return PRODUCT_SIZES.map((size) => {
        const existing = existingSizes.find(
            (item) => item?.size === size
        );

        return {
            size,
            stock:
                Number.isInteger(existing?.stock) && existing.stock >= 0
                    ? existing.stock
                    : null,
        };
    });
}

function normalizeVariants(product) {
    const existingVariants = Array.isArray(product.variants)
        ? product.variants
        : [];

    const variants =
        existingVariants.length > 0
            ? existingVariants
            : [
                {
                    color: product.color || "Default",
                    image: product.image || "",
                    images: product.images || [],
                    sizes: [],
                },
            ];

    return variants.map((variant) => {
        const variantImages = Array.isArray(variant.images)
            ? variant.images.filter(Boolean)
            : [];

        const image =
            variant.image ||
            variantImages[0] ||
            product.image ||
            "";

        const images = variantImages.length
            ? variantImages
            : image
                ? [image]
                : [];

        return {
            color: variant.color || product.color || "Default",
            image,
            images,
            sizes: normalizeSizes(variant.sizes),
        };
    });
}

function normalizeProduct(product) {
    const variants = normalizeVariants(product);
    const firstVariant = variants[0] || {
        color: "Default",
        image: "",
        images: [],
        sizes: normalizeSizes(),
    };

    return {
        ...product,

        id: String(product.id || generateId()),

        sku:
            product.sku ||
            `4B-${generateId().slice(0, 8).toUpperCase()}`,

        slug: product.slug || generateSlug(product.name),

        name: product.name || "Untitled Product",
        category: product.category || "T-Shirts",

        price: Number(product.price) || 0,

        compareAtPrice:
            product.compareAtPrice == null
                ? null
                : Number(product.compareAtPrice),

        status: Object.values(PRODUCT_STATUSES).includes(product.status)
            ? product.status
            : PRODUCT_STATUSES.ACTIVE,

        badge: product.badge || "",

        description: product.description || "",

        // Backward-compatible fields used by existing components.
        color: firstVariant.color,
        image: firstVariant.image,
        images: firstVariant.images,

        // New colour-based product structure.
        variants,

        specifications: {
            fabric: product.specifications?.fabric || "",
            gsm: product.specifications?.gsm ?? null,
            fit: product.specifications?.fit || "",
            care: product.specifications?.care || "",
            ...product.specifications,
        },

        createdAt: product.createdAt || null,
        updatedAt: product.updatedAt || null,
    };
}

function loadProducts() {
    try {
        const savedProducts = localStorage.getItem(STORAGE_KEY);

        const productsToLoad = savedProducts
            ? JSON.parse(savedProducts)
            : initialProducts;

        if (!Array.isArray(productsToLoad)) {
            return initialProducts.map(normalizeProduct);
        }

        return productsToLoad.map(normalizeProduct);
    } catch (error) {
        console.error("Unable to load 4B STUDIO products:", error);

        return initialProducts.map(normalizeProduct);
    }
}

export function ProductProvider({ children }) {
    const [products, setProducts] = useState(loadProducts);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        } catch (error) {
            console.error("Unable to save 4B STUDIO products:", error);
        }
    }, [products]);

    function addProduct(product) {
        const now = new Date().toISOString();

        const newProduct = normalizeProduct({
            ...product,
            id: product.id || generateId(),
            createdAt: product.createdAt || now,
            updatedAt: now,
        });

        setProducts((currentProducts) => [
            ...currentProducts,
            newProduct,
        ]);

        return newProduct;
    }

    function updateProduct(id, updatedData) {
        let updatedProduct = null;

        setProducts((currentProducts) =>
            currentProducts.map((product) => {
                if (String(product.id) !== String(id)) {
                    return product;
                }

                const mergedProduct = normalizeProduct({
                    ...product,
                    ...updatedData,
                    id: product.id,
                    createdAt: product.createdAt,
                    updatedAt: new Date().toISOString(),
                });

                updatedProduct = mergedProduct;

                return mergedProduct;
            })
        );

        return updatedProduct;
    }

    function deleteProduct(id) {
        setProducts((currentProducts) =>
            currentProducts.filter(
                (product) => String(product.id) !== String(id)
            )
        );
    }

    return (
        <ProductContext.Provider
            value={{
                products,
                addProduct,
                updateProduct,
                deleteProduct,
            }}
        >
            {children}
        </ProductContext.Provider>
    );
}

export function useProducts() {
    const context = useContext(ProductContext);

    if (!context) {
        throw new Error(
            "useProducts must be used inside ProductProvider"
        );
    }

    return context;
}
