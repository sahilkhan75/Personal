import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import {
    PRODUCT_SIZES,
    PRODUCT_STATUSES,
} from "../data/products.js";
import { api } from "../api/client.js";

const ProductContext = createContext(null);

function normalizeProduct(product) {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const firstVariant = variants[0] || {};

    return {
        ...product,
        id: String(product.id),
        price: Number(product.price) || 0,
        compareAtPrice: product.compareAtPrice == null
            ? null
            : Number(product.compareAtPrice),
        color: product.color || firstVariant.color || "Default",
        image: product.image || firstVariant.image || "",
        images: product.images?.length
            ? product.images
            : firstVariant.images || [],
        variants,
        specifications: product.specifications || {},
    };
}

export function ProductProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshProducts = useCallback(async () => {
        try {
            const result = await api.products.list();
            setProducts(result.map(normalizeProduct));
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to load products.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let isCurrent = true;
        api.products.list()
            .then((result) => {
                if (!isCurrent) return;
                setProducts(result.map(normalizeProduct));
                setError("");
            })
            .catch((requestError) => {
                if (isCurrent) {
                    setError(requestError.message || "Unable to load products.");
                }
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    const refreshAdminProducts = useCallback(async () => {
        try {
            const result = await api.products.adminList();
            setProducts(result.map(normalizeProduct));
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to load products.");
            throw requestError;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const addProduct = async (product) => {
        try {
            const created = normalizeProduct(await api.products.create(product));
            setProducts((current) => [created, ...current]);
            setError("");
            return created;
        } catch (requestError) {
            setError(requestError.message || "Unable to create product.");
            throw requestError;
        }
    };

    const updateProduct = async (id, product) => {
        try {
            const updated = normalizeProduct(await api.products.update(id, product));
            setProducts((current) => current.map((item) =>
                item.id === String(id) ? updated : item
            ));
            setError("");
            return updated;
        } catch (requestError) {
            setError(requestError.message || "Unable to update product.");
            throw requestError;
        }
    };

    const deleteProduct = async (id) => {
        try {
            await api.products.remove(id);
            setProducts((current) => current.filter(
                (item) => item.id !== String(id)
            ));
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to delete product.");
            throw requestError;
        }
    };

    const value = {
        products,
        isLoading,
        error,
        clearError: () => setError(""),
        refreshProducts,
        refreshAdminProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        productSizes: PRODUCT_SIZES,
        productStatuses: PRODUCT_STATUSES,
    };

    return (
        <ProductContext.Provider value={value}>
            {children}
        </ProductContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
    const context = useContext(ProductContext);

    if (!context) {
        throw new Error("useProducts must be used inside ProductProvider");
    }

    return context;
}
