
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShoppingBag,
    Trash2,
    Truck,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(price);

export default function Bag() {
    const {
        cartItems,
        bagCount,
        subtotal,
        isLoading,
        error,
        removeFromBag,
        updateQuantity,
    } = useCart();

    const total = subtotal;

    return (
        <main className="bag-page">
            <div className="bag-page-header">
                <p className="bag-eyebrow">
                    4B STUDIO / YOUR SELECTION
                </p>

                <h1>
                    YOUR BAG<span>.</span>
                </h1>

                <p className="bag-item-count">
                    {bagCount} {bagCount === 1 ? "ITEM" : "ITEMS"} IN YOUR BAG
                </p>
            </div>

            {isLoading ? (
                <div className="bag-empty">
                    <p>Loading your bag…</p>
                </div>
            ) : cartItems.length === 0 ? (
                <div className="bag-empty">
                    <ShoppingBag size={38} strokeWidth={1} />

                    <h2>YOUR BAG IS EMPTY.</h2>

                    <p>
                        Discover pieces that speak your identity.
                    </p>

                    <Link
                        to="/shop"
                        className="bag-continue-button"
                    >
                        EXPLORE THE COLLECTION
                        <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <div className="bag-layout">
                    {error && (
                        <p className="text-sm text-red-700" role="alert">
                            {error}
                        </p>
                    )}
                    <div className="bag-items">
                        <div className="bag-list-heading">
                            <span>PRODUCT</span>
                            <span>PRICE</span>
                        </div>

                        {cartItems.map((item) => {
                            const selectedColor =
                                item.selectedColor ||
                                item.color ||
                                "Default";

                            const selectedSize = item.size || "M";

                            const itemKey = [
                                item.id,
                                selectedColor,
                                selectedSize,
                            ].join("-");

                            return (
                                <article
                                    className="bag-item"
                                    key={itemKey}
                                >
                                    <Link
                                        to={`/product/${item.id}`}
                                        className="bag-item-image-link"
                                    >
                                        <img
                                            src={
                                                item.images?.[0] ||
                                                item.image
                                            }
                                            alt={item.name}
                                            className="bag-item-image"
                                        />
                                    </Link>

                                    <div className="bag-item-info">
                                        <Link
                                            to={`/product/${item.id}`}
                                            className="bag-item-name"
                                        >
                                            {item.name}
                                        </Link>

                                        <p className="bag-item-category">
                                            {item.category}
                                        </p>

                                        <p className="bag-item-size">
                                            COLOR: {selectedColor}
                                        </p>

                                        <p className="bag-item-size">
                                            SIZE: {selectedSize}
                                        </p>

                                        <div className="bag-quantity-control">
                                            <button
                                                type="button"
                                                aria-label="Decrease quantity"
                                                disabled={item.quantity <= 1}
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        selectedSize,
                                                        item.quantity - 1,
                                                        selectedColor
                                                    )
                                                }
                                            >
                                                <Minus size={13} />
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                type="button"
                                                aria-label="Increase quantity"
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        selectedSize,
                                                        item.quantity + 1,
                                                        selectedColor
                                                    )
                                                }
                                            >
                                                <Plus size={13} />
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="bag-remove-button"
                                            onClick={() =>
                                                removeFromBag(
                                                    item.id,
                                                    selectedSize,
                                                    selectedColor
                                                )
                                            }
                                        >
                                            <Trash2 size={13} />
                                            REMOVE
                                        </button>
                                    </div>

                                    <span className="bag-item-price">
                                        {formatPrice(
                                            item.price * item.quantity
                                        )}
                                    </span>
                                </article>
                            );
                        })}

                        <Link
                            to="/shop"
                            className="bag-continue-link"
                        >
                            <ArrowLeft size={15} />
                            CONTINUE SHOPPING
                        </Link>
                    </div>

                    <aside className="bag-summary">
                        <p className="bag-summary-title">
                            ORDER SUMMARY
                        </p>

                        <div className="bag-summary-row">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>

                        <div className="bag-summary-row">
                            <span>Shipping</span>
                            <span className="bag-free-shipping">
                                FREE
                            </span>
                        </div>

                        <div className="bag-summary-total">
                            <span>TOTAL</span>
                            <span>{formatPrice(total)}</span>
                        </div>

                        <div className="bag-delivery-note">
                            <Truck size={17} strokeWidth={1.5} />

                            <p>
                                Free shipping on every order.
                                No minimum purchase required.
                            </p>
                        </div>

                        <Link
                            to="/checkout"
                            className="bag-checkout-button"
                        >
                            PROCEED TO CHECKOUT
                            <ArrowRight size={16} />
                        </Link>

                        <p className="bag-shipping-note">
                            Your order total includes no shipping charges.
                        </p>

                        <p className="bag-secure-note">
                            4B STUDIO — FOUR ROOTS. ONE IDENTITY.
                        </p>
                    </aside>
                </div>
            )}
        </main>
    );
}
