
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function Wishlist() {
    const {
        wishlistItems,
        removeFromWishlist,
        isLoading,
    } = useWishlist();

    const { addToBag } = useCart();

    const handleMoveToBag = async (product) => {
        if (product.badge === "COMING SOON") {
            return;
        }

        const added = await addToBag(product, "M", 1);
        if (added) await removeFromWishlist(product.id);
    };

    return (
        <section className="wishlist-page">
            <div className="wishlist-header">
                <p className="wishlist-eyebrow">YOUR PERSONAL COLLECTION</p>
                <h1>WISHLIST<span>.</span></h1>
                <p className="wishlist-description">
                    The pieces you've saved for later.
                </p>
                <div className="wishlist-count">
                    {wishlistItems.length}{" "}
                    {wishlistItems.length === 1 ? "ITEM" : "ITEMS"}
                </div>
            </div>

            {isLoading ? (
                <p className="py-16 text-center text-sm text-neutral-500">
                    Loading your wishlist…
                </p>
            ) : wishlistItems.length === 0 ? (
                <div className="wishlist-empty">
                    <Heart size={38} strokeWidth={1.2} />

                    <h2>NOTHING SAVED. YET.</h2>

                    <p>
                        Discover pieces that define your identity and save your favourites
                        here.
                    </p>

                    <Link to="/" className="wishlist-shop-button">
                        EXPLORE COLLECTION <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {wishlistItems.map((product) => (
                        <article className="wishlist-card" key={product.id}>
                            <div className="wishlist-image-wrap">
                                <Link to={`/product/${product.id}`}>
                                    <img
                                        src={product.images[0] || product.image}
                                        alt={product.name}
                                        className="wishlist-image"
                                    />
                                </Link>

                                <button
                                    type="button"
                                    className="wishlist-remove"
                                    onClick={() => removeFromWishlist(product.id)}
                                    aria-label={`Remove ${product.name} from wishlist`}
                                >
                                    <Trash2 size={17} />
                                </button>

                                {product.badge && (
                                    <span className="wishlist-product-badge">
                                        {product.badge}
                                    </span>
                                )}
                            </div>

                            <div className="wishlist-card-info">
                                <div>
                                    <h3>{product.name}</h3>
                                    <p>{product.category}</p>
                                </div>

                                <span className="wishlist-price">
                                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="wishlist-add-button"
                                onClick={() => handleMoveToBag(product)}
                                disabled={product.badge === "COMING SOON"}
                            >
                                <ShoppingBag size={16} />
                                {product.badge === "COMING SOON"
                                    ? "COMING SOON"
                                    : "MOVE TO BAG"}
                            </button>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Wishlist;
