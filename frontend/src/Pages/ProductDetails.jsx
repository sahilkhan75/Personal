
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
import { PRODUCT_SIZES, PRODUCT_STATUSES } from "../data/products.js";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(price);

export default function ProductDetails() {
    const { id } = useParams();

    const { addToBag, error: cartError } = useCart();
    const {
        isWishlisted,
        toggleWishlist,
        error: wishlistError,
    } = useWishlist();
    const { products, isLoading: productsLoading } = useProducts();

    const product = products.find(
        (item) => String(item.id) === String(id)
    );

    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [message, setMessage] = useState("");

    if (productsLoading && !product) {
        return (
            <section className="product-not-found">
                <p className="eyebrow">4B STUDIO</p>
                <h1>LOADING PRODUCT</h1>
            </section>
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

    // Support both the new variant structure and older product records.
    const variants =
        product.variants?.length > 0
            ? product.variants
            : [
                {
                    color: product.color || "Default",
                    image: product.image || "",
                    images: product.images || [],
                    sizes: PRODUCT_SIZES.map((size) => ({
                        size,
                        stock: null,
                    })),
                },
            ];

    const selectedVariant =
        variants.find(
            (variant) => variant.color === selectedColor
        ) || variants[0];

    const variantImages =
        selectedVariant.images?.length > 0
            ? selectedVariant.images
            : selectedVariant.image
                ? [selectedVariant.image]
                : product.images?.length > 0
                    ? product.images
                    : [product.image].filter(Boolean);

    const currentImage =
        variantImages[selectedImage] || variantImages[0] || "";

    const availableSizes =
        selectedVariant.sizes?.length > 0
            ? selectedVariant.sizes
            : PRODUCT_SIZES.map((size) => ({
                size,
                stock: null,
            }));

    const selectedSizeData = availableSizes.find(
        (item) => item.size === selectedSize
    );

    const selectedStock = selectedSizeData?.stock ?? null;

    const isActive = product.status === PRODUCT_STATUSES.ACTIVE;

    const isVariantOutOfStock =
        availableSizes.length > 0 &&
        availableSizes.every(
            (item) =>
                Number.isInteger(item.stock) && item.stock === 0
        );

    const isUnavailable =
        !isActive || isVariantOutOfStock;

    // A null stock value means inventory has not been configured.
    // It is different from zero stock.
    const maxQuantity =
        Number.isInteger(selectedStock) && selectedStock >= 0
            ? Math.min(10, selectedStock)
            : 10;

    const saved = isWishlisted(product.id);

    async function handleToggleWishlist() {
        const updated = await toggleWishlist({
            ...product,
            color: selectedVariant.color,
            image: currentImage || product.image,
            images: variantImages,
            selectedColor: selectedVariant.color,
        });
        if (updated) setMessage("");
    }

    function handleColorChange(color) {
        setSelectedColor(color);
        setSelectedImage(0);
        setSelectedSize("");
        setQuantity(1);
        setMessage("");
    }

    function handleSizeChange(size) {
        setSelectedSize(size);
        setQuantity(1);
        setMessage("");
    }

    async function handleAddToBag() {
        if (!isActive) {
            setMessage("This product is currently unavailable.");
            return;
        }

        if (isVariantOutOfStock) {
            setMessage("This colour is currently out of stock.");
            return;
        }

        if (!selectedSize) {
            setMessage("Please select your size first.");
            return;
        }

        if (selectedStock === 0) {
            setMessage("This size is currently out of stock.");
            return;
        }

        if (quantity < 1 || quantity > maxQuantity) {
            setMessage("Please select a valid quantity.");
            return;
        }

        const cartProduct = {
            ...product,
            color: selectedVariant.color,
            image: currentImage || product.image,
            images: variantImages,
            selectedColor: selectedVariant.color,
        };

        const added = await addToBag(cartProduct, selectedSize, quantity);
        if (added) {
            setMessage(
                `${product.name} (${selectedVariant.color}, Size ${selectedSize}) added to your bag.`
            );
        }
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
                        {currentImage && (
                            <img
                                src={currentImage}
                                alt={`${product.name} - ${selectedVariant.color} - view ${selectedImage + 1}`}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                    event.currentTarget.onerror = null;
                                    event.currentTarget.style.visibility =
                                        "hidden";
                                }}
                            />
                        )}

                        <span className="detail-image-count">
                            {String(selectedImage + 1).padStart(2, "0")} /{" "}
                            {String(variantImages.length).padStart(2, "0")}
                        </span>
                    </div>

                    <div className="detail-thumbnails">
                        {variantImages.map((image, index) => (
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

                    <p className="detail-color">
                        {selectedVariant.color}
                    </p>

                    <p className="detail-price">
                        {formatPrice(product.price)}
                    </p>

                    <p className="detail-tax-note">
                        Sample price · Taxes and shipping to be confirmed
                    </p>

                    <div className="detail-divider" />

                    {/* Wishlist */}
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

                    {/* Colour selection */}
                    <div className="detail-option-heading">
                        <span>SELECT COLOUR</span>
                    </div>

                    <div className="size-options">
                        {variants.map((variant) => (
                            <button
                                type="button"
                                key={variant.color}
                                className={`size-button ${selectedVariant.color === variant.color
                                        ? "size-selected"
                                        : ""
                                    }`}
                                onClick={() =>
                                    handleColorChange(variant.color)
                                }
                                aria-pressed={
                                    selectedVariant.color === variant.color
                                }
                            >
                                {variant.color}
                            </button>
                        ))}
                    </div>

                    {/* Size selection */}
                    <div className="detail-option-heading">
                        <span>SELECT SIZE</span>
                        <span>SIZE GUIDE COMING SOON</span>
                    </div>

                    <div className="size-options">
                        {PRODUCT_SIZES.map((size) => {
                            const sizeData = availableSizes.find(
                                (item) => item.size === size
                            );

                            const stock = sizeData?.stock ?? null;
                            const soldOut = stock === 0;

                            return (
                                <button
                                    type="button"
                                    key={size}
                                    disabled={soldOut || !isActive}
                                    className={`size-button ${selectedSize === size
                                            ? "size-selected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        handleSizeChange(size)
                                    }
                                    aria-pressed={selectedSize === size}
                                    aria-label={
                                        soldOut
                                            ? `${size}, out of stock`
                                            : `Select size ${size}`
                                    }
                                >
                                    {size}
                                </button>
                            );
                        })}
                    </div>

                    {selectedSize && (
                        <p className="detail-tax-note">
                            {selectedStock === null
                                ? "Stock quantity not configured yet."
                                : selectedStock === 0
                                    ? "This size is out of stock."
                                    : `${selectedStock} available`}
                        </p>
                    )}

                    {/* Quantity */}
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
                            disabled={quantity >= maxQuantity}
                            onClick={() =>
                                setQuantity((value) =>
                                    Math.min(maxQuantity, value + 1)
                                )
                            }
                        >
                            <Plus size={15} />
                        </button>
                    </div>

                    {/* Add to bag */}
                    <button
                        type="button"
                        className="detail-add-button"
                        onClick={handleAddToBag}
                        disabled={isUnavailable}
                    >
                        <ShoppingBag size={17} />

                        {!isActive
                            ? "UNAVAILABLE"
                            : isVariantOutOfStock
                                ? "OUT OF STOCK"
                                : `ADD TO BAG — ${formatPrice(
                                    product.price * quantity
                                )}`}
                    </button>

                    {message && (
                        <p className="detail-feedback" role="status">
                            {message}
                        </p>
                    )}
                    {(cartError || wishlistError) && (
                        <p className="text-sm text-red-700" role="alert">
                            {cartError || wishlistError}
                        </p>
                    )}

                    <div className="detail-divider" />

                    {/* Product description */}
                    <div className="detail-description">
                        <h2>PRODUCT DETAILS</h2>

                        <p>{product.description}</p>

                        <p>
                            Fit, fabric composition, GSM and care information
                            will be confirmed for the final production run.
                        </p>
                    </div>

                    <Link
                        to="/#new-arrivals"
                        className="detail-back-link"
                    >
                        <ArrowLeft size={16} />
                        CONTINUE EXPLORING
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
