
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShoppingBag,
    Heart,
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useProducts } from "../context/ProductContext.jsx";


const sizes = ["S", "M", "L", "XL"];

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(price);

export default function ProductDetails() {
    const { id } = useParams();
    const { addToBag } = useCart();
    const { isWishlisted, toggleWishlist } = useWishlist();
    const { products } = useProducts();


    const product = products.find(
        (item) => String(item.id) === String(id)
    );

    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState("");

    // Always derive the heart state from the shared wishlist context.
    const saved = product ? isWishlisted(product.id) : false;

    function handleToggleWishlist() {
        if (!product) return;

        toggleWishlist({
            ...product,
            image: product.images[0],
        });
    }

    function handleAddToBag() {
        if (!product) return;

        if (product.badge === "COMING SOON") {
            setMessage("This product is coming soon.");
            return;
        }

        if (!selectedSize) {
            setMessage("Please select your size first.");
            return;
        }

        addToBag(
            {
                ...product,
                image: product.images[0],
            },
            selectedSize,
            quantity
        );

        setMessage(
            `${product.name} (Size ${selectedSize}) added to your bag.`
        );
    }



    if (!product) {
        return (
            <section className="product-not-found">
                <p className="eyebrow">4B STUDIO</p>
                <h1>PRODUCT NOT FOUND</h1>
                <p>This product may have moved or is not available.</p>

                <Link to="/" className="detail-back-link">
                    <ArrowLeft size={16} />
                    BACK TO SHOP
                </Link>
            </section>
        );
    }

    return (
        <section className="product-detail-page">
            <div className="product-breadcrumb">
                <Link to="/">HOME</Link>
                <span>/</span>
                <span>{product.category}</span>
            </div>

            <div className="product-detail-layout">
                <div className="detail-gallery">
                    <div className="detail-main-image">
                        <img
                            src={
                                product.images?.[selectedImage] ||
                                product.image ||
                                product.images?.[0]
                            }
                            alt={`${product.name} — view ${selectedImage + 1}`}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.style.visibility = "hidden";
                            }}
                        />

                        <span className="detail-image-count">
                            0{selectedImage + 1} / 0{product.images.length}
                        </span>
                    </div>

                    <div className="detail-thumbnails">
                        {product.images.map((image, index) => (
                            <button
                                type="button"
                                key={`${image}-${index}`}
                                className={`detail-thumbnail ${selectedImage === index
                                    ? "thumbnail-active"
                                    : ""
                                    }`}
                                onClick={() => setSelectedImage(index)}
                                aria-label={`View image ${index + 1}`}
                                aria-pressed={selectedImage === index}
                            >
                                <img src={image} alt="" />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="detail-information">
                    <p className="eyebrow">4B STUDIO / FIRST DROP</p>

                    <h1>{product.name}</h1>
                    <p className="detail-color">{product.color}</p>
                    <p className="detail-price">
                        {formatPrice(product.price)}
                    </p>

                    <p className="detail-tax-note">
                        Sample price · Taxes and shipping to be confirmed
                    </p>

                    <div className="detail-divider" />

                    {/* Shared wishlist state */}
                    <button
                        type="button"
                        className={`detail-wishlist-button ${saved ? "is-wishlisted" : ""
                            }`}
                        onClick={handleToggleWishlist}
                        aria-label={
                            saved
                                ? "Remove product from wishlist"
                                : "Add product to wishlist"
                        }
                        aria-pressed={saved}
                    >
                        <Heart
                            size={18}
                            fill={saved ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth={1.6}
                        />

                        <span>
                            {saved
                                ? "SAVED TO WISHLIST"
                                : "ADD TO WISHLIST"}
                        </span>
                    </button>

                    <div className="detail-divider" />

                    <div className="detail-option-heading">
                        <span>SELECT SIZE</span>
                        <span>SIZE GUIDE COMING SOON</span>
                    </div>

                    <div className="size-options">
                        {sizes.map((size) => (
                            <button
                                type="button"
                                key={size}
                                className={`size-button ${selectedSize === size
                                    ? "size-selected"
                                    : ""
                                    }`}
                                onClick={() => {
                                    setSelectedSize(size);
                                    setMessage("");
                                }}
                                aria-pressed={selectedSize === size}
                            >
                                {size}
                            </button>
                        ))}
                    </div>

                    <div className="detail-option-heading quantity-heading">
                        <span>QUANTITY</span>
                    </div>

                    <div className="quantity-control">
                        <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={quantity <= 1}
                            onClick={() =>
                                setQuantity((value) =>
                                    Math.max(1, value - 1)
                                )
                            }
                        >
                            <Minus size={15} />
                        </button>

                        <span>{quantity}</span>

                        <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={quantity >= 10}
                            onClick={() =>
                                setQuantity((value) =>
                                    Math.min(10, value + 1)
                                )
                            }
                        >
                            <Plus size={15} />
                        </button>
                    </div>

                    <button
                        type="button"
                        className="detail-add-button"
                        onClick={handleAddToBag}
                        disabled={product.badge === "COMING SOON"}
                    >
                        <ShoppingBag size={17} />

                        {product.badge === "COMING SOON"
                            ? "COMING SOON"
                            : `ADD TO BAG — ${formatPrice(
                                product.price * quantity
                            )}`}
                    </button>

                    {message && (
                        <p className="detail-feedback" role="status">
                            {message}
                        </p>
                    )}

                    <div className="detail-divider" />

                    <div className="detail-description">
                        <h2>PRODUCT DETAILS</h2>
                        <p>{product.description}</p>
                        <p>
                            Fit, fabric composition, GSM and care information
                            will be confirmed for the final production run.
                        </p>
                    </div>

                    <Link to="/#new-arrivals" className="detail-back-link">
                        <ArrowLeft size={16} />
                        CONTINUE EXPLORING
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
