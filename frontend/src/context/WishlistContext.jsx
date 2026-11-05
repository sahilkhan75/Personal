
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = "4b-demo-wishlist";

export function WishlistProvider({ children }) {
    const [wishlistItems, setWishlistItems] = useState(() => {
        try {
            const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
            return savedWishlist ? JSON.parse(savedWishlist) : [];
        } catch {
            return [];
        }
    });

    // Save wishlist whenever its state changes
    useEffect(() => {
        localStorage.setItem(
            WISHLIST_STORAGE_KEY,
            JSON.stringify(wishlistItems)
        );
    }, [wishlistItems]);


    // Synchronize wishlist when browser restores a page
    useEffect(() => {
        const syncWishlist = () => {
            try {
                const savedWishlist = localStorage.getItem(
                    WISHLIST_STORAGE_KEY
                );

                setWishlistItems(
                    savedWishlist ? JSON.parse(savedWishlist) : []
                );
            } catch {
                setWishlistItems([]);
            }
        };

        window.addEventListener("pageshow", syncWishlist);

        return () => {
            window.removeEventListener("pageshow", syncWishlist);
        };
    }, []);


    // Check whether a product is in the wishlist
    const isWishlisted = (productId) =>
        wishlistItems.some(
            (item) => String(item.id) === String(productId)
        );

    // Add a product if absent; remove it if already present
    const toggleWishlist = (product) => {
        setWishlistItems((currentItems) => {
            const alreadySaved = currentItems.some(
                (item) => String(item.id) === String(product.id)
            );

            if (alreadySaved) {
                return currentItems.filter(
                    (item) => String(item.id) !== String(product.id)
                );
            }

            return [...currentItems, product];
        });
    };

    // Remove a product using its ID
    const removeFromWishlist = (id) => {
        setWishlistItems((currentItems) =>
            currentItems.filter(
                (item) => String(item.id) !== String(id)
            )
        );
    };

    // Number of saved products
    const wishlistCount = useMemo(
        () => wishlistItems.length,
        [wishlistItems]
    );

    const value = {
        wishlistItems,
        wishlistCount,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
    };

    return (
        <WishlistContext.Provider value={value}>
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);

    if (!context) {
        throw new Error(
            "useWishlist must be used inside WishlistProvider"
        );
    }

    return context;
}
