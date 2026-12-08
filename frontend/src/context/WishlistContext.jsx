import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { api } from "../api/client.js";
import { useAuth } from "./AuthContext.jsx";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const { user, isLoading: authLoading } = useAuth();
    const previousUserId = useRef(user?.id || null);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshWishlist = useCallback(async () => {
        try {
            setWishlistItems(await api.wishlist.get());
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to load your wishlist.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let isCurrent = true;
        api.session.initializeGuest()
            .then(() => api.wishlist.get())
            .then((result) => {
                if (isCurrent) setWishlistItems(result);
            })
            .catch((requestError) => {
                if (isCurrent) {
                    setError(requestError.message || "Unable to load your wishlist.");
                }
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, []);

    useEffect(() => {
        if (authLoading) return;
        const currentUserId = user?.id || null;
        if (previousUserId.current !== currentUserId) {
            previousUserId.current = currentUserId;
            refreshWishlist();
        }
    }, [user?.id, authLoading, refreshWishlist]);

    const isWishlisted = (productId) => wishlistItems.some(
        (item) => String(item.id) === String(productId)
    );

    const toggleWishlist = async (product) => {
        if (!product?.id) return false;

        try {
            const next = isWishlisted(product.id)
                ? await api.wishlist.remove(product.id)
                : await api.wishlist.add(product.id);
            setWishlistItems(next);
            setError("");
            return true;
        } catch (requestError) {
            setError(requestError.message || "Unable to update your wishlist.");
            return false;
        }
    };

    const removeFromWishlist = async (id) => {
        try {
            setWishlistItems(await api.wishlist.remove(id));
            setError("");
            return true;
        } catch (requestError) {
            setError(requestError.message || "Unable to remove this item.");
            return false;
        }
    };

    const value = {
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isLoading,
        error,
        clearError: () => setError(""),
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist,
    };

    return (
        <WishlistContext.Provider value={value}>
            {children}
        </WishlistContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
    const context = useContext(WishlistContext);

    if (!context) {
        throw new Error("useWishlist must be used inside WishlistProvider");
    }

    return context;
}
