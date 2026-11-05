
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "4b-demo-bag";

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = localStorage.getItem(CART_STORAGE_KEY);
            return savedCart ? JSON.parse(savedCart) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    }, [cartItems]);

    const addToBag = (product, size = "M", quantity = 1) => {
        if (product.badge === "COMING SOON") return;

        setCartItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) =>
                    String(item.id) === String(product.id) &&
                    (item.size || "M") === size
            );

            if (existingItem) {
                return currentItems.map((item) =>
                    String(item.id) === String(product.id) &&
                        (item.size || "M") === size
                        ? {
                            ...item,
                            quantity: (Number(item.quantity) || 1) + quantity,
                        }
                        : item
                );
            }

            return [
                ...currentItems,
                {
                    ...product,
                    size,
                    quantity,
                },
            ];
        });
    };

    const removeFromBag = (id, size) => {
        setCartItems((currentItems) =>
            currentItems.filter(
                (item) =>
                    !(
                        String(item.id) === String(id) &&
                        (item.size || "M") === size
                    )
            )
        );
    };

    const updateQuantity = (id, size, quantity) => {
        if (quantity < 1) return;

        setCartItems((currentItems) =>
            currentItems.map((item) =>
                String(item.id) === String(id) &&
                    (item.size || "M") === size
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const clearBag = () => setCartItems([]);

    const bagCount = useMemo(
        () =>
            cartItems.reduce(
                (total, item) => total + (Number(item.quantity) || 1),
                0
            ),
        [cartItems]
    );

    const subtotal = useMemo(
        () =>
            cartItems.reduce(
                (total, item) =>
                    total +
                    (Number(item.price) || 0) *
                    (Number(item.quantity) || 1),
                0
            ),
        [cartItems]
    );

    const value = {
        cartItems,
        bagCount,
        subtotal,
        addToBag,
        removeFromBag,
        updateQuantity,
        clearBag,
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart must be used inside CartProvider");
    }

    return context;
}
