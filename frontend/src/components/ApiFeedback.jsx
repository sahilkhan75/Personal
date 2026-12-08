import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useProducts } from "../context/ProductContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

export default function ApiFeedback() {
    const auth = useAuth();
    const cart = useCart();
    const products = useProducts();
    const wishlist = useWishlist();
    const messages = [
        [auth.error, auth.clearError],
        [products.error, products.clearError],
        [cart.error, cart.clearError],
        [wishlist.error, wishlist.clearError],
    ].filter(([message]) => Boolean(message));

    if (messages.length === 0) return null;

    return (
        <div className="fixed right-4 top-20 z-[100] flex w-[min(90vw,28rem)] flex-col gap-2">
            {messages.map(([message, clear], index) => (
                <div
                    className="flex items-start justify-between gap-4 border border-red-200 bg-white p-4 text-sm text-red-800 shadow-lg"
                    key={`${message}-${index}`}
                    role="alert"
                >
                    <span>{message}</span>
                    <button
                        type="button"
                        aria-label="Dismiss error"
                        className="shrink-0 font-semibold"
                        onClick={clear}
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
}
