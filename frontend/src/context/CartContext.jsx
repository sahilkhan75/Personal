
import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

const CartContext = createContext(null);
const CART_STORAGE_KEY = "4b-demo-bag";

function getCartItemKey(item) {
    return [
        String(item.id),
        String(item.selectedColor || item.color || "Default").toLowerCase(),
        String(item.size || "M").toUpperCase(),
    ].join("::");
}

function normalizeCartItem(item) {
    return {
        ...item,
        id: String(item.id),
        color: item.selectedColor || item.color || "Default",
        selectedColor: item.selectedColor || item.color || "Default",
        size: String(item.size || "M").toUpperCase(),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        price: Math.max(0, Number(item.price) || 0),
    };
}

function loadCart() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);

        if (!savedCart) return [];

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) return [];

        const normalizedItems = parsedCart.map(normalizeCartItem);

        // Merge duplicate entries using product + colour + size.
        return normalizedItems.reduce((items, currentItem) => {
            const currentKey = getCartItemKey(currentItem);

            const existingItem = items.find(
                (item) => getCartItemKey(item) === currentKey
            );

            if (existingItem) {
                existingItem.quantity += currentItem.quantity;
            } else {
                items.push(currentItem);
            }

            return items;
        }, []);
    } catch (error) {
        console.error("Unable to load 4B STUDIO bag:", error);
        return [];
    }
}

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState(loadCart);

    useEffect(() => {
        try {
            localStorage.setItem(
                CART_STORAGE_KEY,
                JSON.stringify(cartItems)
            );
        } catch (error) {
            console.error("Unable to save 4B STUDIO bag:", error);
        }
    }, [cartItems]);

    // Add a product or increase the existing item's quantity.
    const addToBag = (product, size = "M", quantity = 1) => {
        if (!product?.id) return false;

        if (product.status && product.status !== "ACTIVE") {
            return false;
        }

        if (product.badge === "COMING SOON") {
            return false;
        }

        const validQuantity = Math.floor(Number(quantity));

        if (!Number.isInteger(validQuantity) || validQuantity < 1) {
            return false;
        }

        const selectedSize = String(size || "M").toUpperCase();

        const selectedColor =
            product.selectedColor || product.color || "Default";

        const newItem = normalizeCartItem({
            ...product,
            color: selectedColor,
            selectedColor,
            size: selectedSize,
            quantity: validQuantity,
        });

        const newItemKey = getCartItemKey(newItem);

        setCartItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => getCartItemKey(item) === newItemKey
            );

            if (existingItem) {
                return currentItems.map((item) =>
                    getCartItemKey(item) === newItemKey
                        ? {
                            ...item,
                            quantity: item.quantity + validQuantity,
                        }
                        : item
                );
            }

            return [...currentItems, newItem];
        });

        return true;
    };

    // Remove only the matching product + colour + size.
    const removeFromBag = (id, size, color) => {
        setCartItems((currentItems) =>
            currentItems.filter((item) => {
                const matchesProduct =
                    String(item.id) === String(id);

                const matchesSize =
                    String(item.size || "M").toUpperCase() ===
                    String(size || "M").toUpperCase();

                const matchesColor =
                    color === undefined ||
                    String(item.selectedColor || item.color || "Default")
                        .toLowerCase() === String(color).toLowerCase();

                return !(
                    matchesProduct &&
                    matchesSize &&
                    matchesColor
                );
            })
        );
    };

    // Update quantity for one specific product + colour + size.
    const updateQuantity = (id, size, quantity, color) => {
        const validQuantity = Math.floor(Number(quantity));

        if (!Number.isInteger(validQuantity) || validQuantity < 1) {
            return;
        }

        setCartItems((currentItems) =>
            currentItems.map((item) => {
                const matchesProduct =
                    String(item.id) === String(id);

                const matchesSize =
                    String(item.size || "M").toUpperCase() ===
                    String(size || "M").toUpperCase();

                const matchesColor =
                    color === undefined ||
                    String(item.selectedColor || item.color || "Default")
                        .toLowerCase() === String(color).toLowerCase();

                if (
                    matchesProduct &&
                    matchesSize &&
                    matchesColor
                ) {
                    return {
                        ...item,
                        quantity: validQuantity,
                    };
                }

                return item;
            })
        );
    };

    const clearBag = () => setCartItems([]);

    const bagCount = useMemo(
        () =>
            cartItems.reduce(
                (total, item) => total + item.quantity,
                0
            ),
        [cartItems]
    );

    const subtotal = useMemo(
        () =>
            cartItems.reduce(
                (total, item) =>
                    total + item.price * item.quantity,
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
