
import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import {
    ArrowRight,
    ShoppingBag,
    Heart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "../context/ProductContext.jsx";


const categories = ["All", "T-Shirts", "Hoodies", "Sweatshirts"];

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(price);

export default function ProductSection() {
    const [activeCategory, setActiveCategory] = useState("All");

    const { addToBag, bagCount, isLoading: cartLoading } = useCart();
    const { products } = useProducts();

    const {
        isWishlisted,
        toggleWishlist,
        isLoading: wishlistLoading,
    } = useWishlist();

    const filteredProducts =
        activeCategory === "All"
            ? products
            : products.filter(
                (product) => product.category === activeCategory
            );

    async function handleAddToBag(product) {
        if (product.badge === "COMING SOON") return;

        const added = await addToBag(product, "M", 1);
        if (added) alert(`${product.name} added to your bag.`);
    }

    async function handleToggleWishlist(product) {
        await toggleWishlist(product);
    }

    return (
        <section className="products-section" id="new-arrivals">
            <div className="products-heading">
                <div>
                    <p className="eyebrow">THE FIRST DROP</p>
                    <h2>NEW ARRIVALS</h2>
                    <p className="products-subtitle">
                        Pieces that speak without saying a word.
                    </p>
                </div>

                <span className="product-count">
                    {filteredProducts.length.toString().padStart(2, "0")} PIECES
                </span>
            </div>

            <div className="product-toolbar">
                <div
                    className="product-filters"
                    aria-label="Filter products"
                >
                    {categories.map((category) => (
                        <button
                            key={category}
                            type="button"
                            className={`filter-button ${activeCategory === category ? "filter-active" : ""
                                }`}
                            onClick={() => setActiveCategory(category)}
                            aria-pressed={activeCategory === category}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <div className="demo-bag-count">
                    <ShoppingBag size={16} />
                    <span>{cartLoading ? "LOADING BAG" : `${bagCount} IN BAG`}</span>
                </div>
            </div>

            <div className="products-grid">
                {filteredProducts.map((product) => {
                    const saved = isWishlisted(product.id);

                    return (
                        <article className="product-card" key={product.id}>
                            <div className="product-image-wrap">
                                <Link
                                    to={`/product/${product.id}`}
                                    className="product-image-link"
                                    aria-label={`View ${product.name}`}
                                >
                                    <img
                                        src={product.images[0]}
                                        alt={product.name}
                                        className="product-image"
                                        loading="lazy"
                                    />
                                </Link>

                                <span
                                    className={`product-badge ${product.badge === "COMING SOON"
                                        ? "badge-soon"
                                        : ""
                                        }`}
                                >
                                    {product.badge}
                                </span>

                                {/* Wishlist heart */}
                                <button
                                    type="button"
                                    className={`product-wishlist-button ${saved ? "is-wishlisted" : ""
                                        }`}
                                    onClick={() => handleToggleWishlist(product)}
                                    disabled={wishlistLoading}
                                    aria-label={
                                        saved
                                            ? `Remove ${product.name} from wishlist`
                                            : `Add ${product.name} to wishlist`
                                    }
                                    aria-pressed={saved}
                                >
                                    <Heart
                                        size={19}
                                        fill={saved ? "currentColor" : "none"}
                                        strokeWidth={1.6}
                                    />
                                </button>

                                {/* Add to bag */}
                                <button
                                    type="button"
                                    className="product-add-button"
                                    onClick={() => handleAddToBag(product)}
                                    disabled={product.badge === "COMING SOON"}
                                    aria-label={`Add ${product.name} to bag`}
                                >
                                    <ShoppingBag size={16} />
                                </button>
                            </div>

                            <div className="product-details">
                                <div>
                                    <Link
                                        to={`/product/${product.id}`}
                                        className="product-name-link"
                                    >
                                        <h3>{product.name}</h3>
                                    </Link>

                                    <p>{product.color}</p>
                                </div>

                                <span className="product-price">
                                    {formatPrice(product.price)}
                                </span>
                            </div>

                            <Link
                                to={`/product/${product.id}`}
                                className="product-detail-link"
                            >
                                VIEW DETAILS <ArrowRight size={14} />
                            </Link>
                        </article>
                    );
                })}
            </div>

            <div className="products-footer">
                <p>THE BEGINNING OF SOMETHING DIFFERENT.</p>
                <span>4B STUDIO · INDIA</span>
            </div>
        </section>
    );
}