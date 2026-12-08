import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { api } from "../api/client.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

function mapCartItem(item) {
    const selectedColor = item.selectedColor || item.color || "Default";

    return {
        ...item,
        id: String(item.productId),
        cartItemId: item.id,
        color: selectedColor,
        selectedColor,
        price: Number(item.price) || 0,
        images: item.images || [],
    };
}

export function CartProvider({ children }) {
    const { user, isLoading: authLoading } = useAuth();
    const previousUserId = useRef(user?.id || null);
    const [cartItems, setCartItems] = useState([]);
    const [subtotal, setSubtotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    const applyCart = useCallback((cart) => {
        setCartItems((cart.cartItems || []).map(mapCartItem));
        setSubtotal(Number(cart.subtotal) || 0);
    }, []);

    const refreshCart = useCallback(async () => {
        try {
            applyCart(await api.cart.get());
            setError("");
        } catch (requestError) {
            setError(requestError.message || "Unable to load your bag.");
        } finally {
            setIsLoading(false);
        }
    }, [applyCart]);

    useEffect(() => {
        let isCurrent = true;
        api.session.initializeGuest()
            .then((cart) => {
                if (isCurrent) applyCart(cart);
            })
            .catch((requestError) => {
                if (isCurrent) setError(requestError.message || "Unable to load your bag.");
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [applyCart]);

    useEffect(() => {
        if (authLoading) return;
        const currentUserId = user?.id || null;
        if (previousUserId.current !== currentUserId) {
            previousUserId.current = currentUserId;
            refreshCart();
        }
    }, [user?.id, authLoading, refreshCart]);

    const addToBag = async (product, size = "M", quantity = 1) => {
        const selectedColor = product?.selectedColor || product?.color;
        if (!product?.id || !selectedColor || !size || quantity < 1) {
            setError("Select an available product option before adding it to your bag.");
            return false;
        }

        try {
            applyCart(await api.cart.add({
                productId: String(product.id),
                size,
                color: selectedColor,
                quantity,
            }));
            setError("");
            return true;
        } catch (requestError) {
            setError(requestError.message || "Unable to add this item to your bag.");
            return false;
        }
    };

    const findCartItem = (id, size, color) => cartItems.find((item) =>
        item.id === String(id)
        && item.size?.toUpperCase() === String(size).toUpperCase()
        && item.selectedColor?.toLowerCase() === String(color).toLowerCase()
    );

    const updateQuantity = async (id, size, quantity, color) => {
        const item = findCartItem(id, size, color);
        if (!item) return false;

        try {
            applyCart(await api.cart.update(item.cartItemId, quantity));
            setError("");
            return true;
        } catch (requestError) {
            setError(requestError.message || "Unable to update your bag.");
            return false;
        }
    };

    const removeFromBag = async (id, size, color) => {
        const item = findCartItem(id, size, color);
        if (!item) return false;

        try {
            applyCart(await api.cart.remove(item.cartItemId));
            setError("");
            return true;
        } catch (requestError) {
            setError(requestError.message || "Unable to remove this item.");
            return false;
        }
    };

    const clearBag = () => {
        setCartItems([]);
        setSubtotal(0);
        setError("");
    };

    const bagCount = useMemo(
        () => cartItems.reduce((total, item) => total + item.quantity, 0),
        [cartItems],
    );

    const value = {
        cartItems,
        bagCount,
        subtotal,
        isLoading,
        error,
        clearError: () => setError(""),
        addToBag,
        removeFromBag,
        updateQuantity,
        clearBag,
        refreshCart,
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart must be used inside CartProvider");
    }

    return context;
}
