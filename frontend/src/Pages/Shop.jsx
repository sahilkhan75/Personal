
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowUpRight,
    Heart,
    ShoppingBag,
    SlidersHorizontal,
    X,
} from "lucide-react";

import { useProducts } from "../context/ProductContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

const categories = ["All", "T-Shirts", "Hoodies", "Sweatshirts"];

const pricePresets = [
    { label: "All Prices", value: "all", min: 0, max: Infinity },
    { label: "Under ₹1,000", value: "under1000", min: 0, max: 999 },
    { label: "Under ₹1,500", value: "under1500", min: 0, max: 1499 },
    { label: "₹1,500–₹2,500", value: "mid", min: 1500, max: 2500 },
    { label: "Above ₹2,500", value: "above2500", min: 2501, max: Infinity },
];

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(price);

function Shop() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [sortBy, setSortBy] = useState("featured");
    const [pricePreset, setPricePreset] = useState("all");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [showPriceFilters, setShowPriceFilters] = useState(false);

    const { addToBag, bagCount } = useCart();
    const {
        toggleWishlist,
        isWishlisted,
        isLoading: wishlistLoading,
    } = useWishlist();
    const { products, isLoading: productsLoading } = useProducts();
    const validMin =
        minPrice.trim() !== "" &&
        Number.isFinite(Number(minPrice)) &&
        Number(minPrice) >= 0;

    const validMax =
        maxPrice.trim() !== "" &&
        Number.isFinite(Number(maxPrice)) &&
        Number(maxPrice) >= 0;

    const invalidPriceRange =
        (minPrice.trim() !== "" && !validMin) ||
        (maxPrice.trim() !== "" && !validMax) ||
        (validMin && validMax && Number(minPrice) > Number(maxPrice));

    const filteredProducts = useMemo(() => {
        if (invalidPriceRange) return [];

        let result =
            activeCategory === "All"
                ? [...products]
                : products.filter(
                    (product) => product.category === activeCategory
                );

        const preset = pricePresets.find(
            (item) => item.value === pricePreset
        ) || pricePresets[0];

        const minimum = validMin ? Number(minPrice) : preset.min;
        const maximum = validMax ? Number(maxPrice) : preset.max;

        result = result.filter(
            (product) =>
                product.price >= minimum &&
                product.price <= maximum
        );

        if (sortBy === "price-low") {
            result.sort((a, b) => a.price - b.price);
        } else if (sortBy === "price-high") {
            result.sort((a, b) => b.price - a.price);
        } else if (sortBy === "name") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        }

        return result;
    }, [
        activeCategory,
        sortBy,
        pricePreset,
        minPrice,
        maxPrice,
        products,
        validMin,
        validMax,
        invalidPriceRange,
    ]);

    const clearFilters = () => {
        setActiveCategory("All");
        setPricePreset("all");
        setMinPrice("");
        setMaxPrice("");
        setSortBy("featured");
    };

    const selectPricePreset = (value) => {
        setPricePreset(value);
        setMinPrice("");
        setMaxPrice("");
    };

    const handleAddToBag = async (product) => {
        if (product.badge === "COMING SOON") return;

        await addToBag(product, "M", 1);
    };

    const hasActiveFilters =
        activeCategory !== "All" ||
        pricePreset !== "all" ||
        minPrice !== "" ||
        maxPrice !== "";

    return (
        <main className="min-h-screen bg-[#f8f7f4] text-[#171717]">
            {/* Editorial introduction */}
            <section className="px-5 pb-10 pt-14 sm:px-8 sm:pt-20 lg:px-16 lg:pb-14">
                <div className="mx-auto max-w-[1600px]">
                    <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.35em] text-neutral-500">
                        4B — The Collection
                    </p>

                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <h1 className="max-w-4xl text-5xl font-light leading-[0.95] tracking-[-0.06em] sm:text-7xl lg:text-8xl">
                            Made to
                            <br />
                            <span className="font-serif italic">
                                stand apart.
                            </span>
                        </h1>

                        <p className="max-w-sm text-sm leading-6 text-neutral-600">
                            Everyday essentials. Considered silhouettes.
                            A different point of view on modern streetwear.
                        </p>
                    </div>

                    <div className="mt-10 flex items-center justify-between border-y border-neutral-300 py-4">
                        <span className="text-[10px] uppercase tracking-[0.2em]">
                            The 4B Edit
                        </span>

                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 text-xs transition-opacity hover:opacity-60"
                        >
                            Back to Home <ArrowUpRight size={15} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Category filters and sorting */}
            <section className="px-5 sm:px-8 lg:px-16">
                <div className="mx-auto max-w-[1600px]">
                    <div className="flex flex-col gap-5 border-b border-neutral-300 pb-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    aria-pressed={activeCategory === category}
                                    onClick={() => setActiveCategory(category)}
                                    className={`border px-4 py-2 text-[10px] uppercase tracking-[0.12em] transition-colors ${activeCategory === category
                                        ? "border-black bg-black text-white"
                                        : "border-neutral-300 bg-transparent text-neutral-700 hover:border-black"
                                        }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs text-neutral-500">
                                {filteredProducts.length} pieces
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPriceFilters((current) => !current)
                                }
                                aria-expanded={showPriceFilters}
                                className="inline-flex items-center gap-2 border border-neutral-300 px-3 py-2 text-xs transition-colors hover:border-black"
                            >
                                <SlidersHorizontal size={15} />
                                Price
                            </button>

                            <label
                                htmlFor="shop-sort"
                                className="sr-only"
                            >
                                Sort products
                            </label>

                            <select
                                id="shop-sort"
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(event.target.value)
                                }
                                className="max-w-[175px] border-0 bg-transparent py-2 text-xs outline-none"
                            >
                                <option value="featured">Featured</option>
                                <option value="price-low">
                                    Price: Low to High
                                </option>
                                <option value="price-high">
                                    Price: High to Low
                                </option>
                                <option value="name">Name: A–Z</option>
                            </select>
                        </div>
                    </div>

                    {/* Price filter panel */}
                    {showPriceFilters && (
                        <div className="border-b border-neutral-300 py-6">
                            <div className="mb-4 flex items-center justify-between gap-4">
                                <h2 className="text-[11px] font-medium uppercase tracking-[0.2em]">
                                    Filter by price
                                </h2>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPriceFilters(false)
                                    }
                                    aria-label="Close price filters"
                                    className="p-1"
                                >
                                    <X size={17} />
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {pricePresets.map((preset) => (
                                    <button
                                        key={preset.value}
                                        type="button"
                                        aria-pressed={
                                            pricePreset === preset.value &&
                                            minPrice === "" &&
                                            maxPrice === ""
                                        }
                                        onClick={() =>
                                            selectPricePreset(preset.value)
                                        }
                                        className={`border px-3 py-2 text-[10px] transition-colors ${pricePreset === preset.value &&
                                            minPrice === "" &&
                                            maxPrice === ""
                                            ? "border-black bg-black text-white"
                                            : "border-neutral-300 hover:border-black"
                                            }`}
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-5 flex flex-wrap items-end gap-3">
                                <label className="grid gap-2 text-[10px] uppercase tracking-[0.12em]">
                                    Minimum price (₹)
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        inputMode="numeric"
                                        placeholder="0"
                                        value={minPrice}
                                        onChange={(event) => {
                                            setMinPrice(event.target.value);
                                            setPricePreset("all");
                                        }}
                                        className="w-32 border border-neutral-300 bg-transparent px-3 py-2.5 text-xs outline-none focus:border-black"
                                    />
                                </label>

                                <label className="grid gap-2 text-[10px] uppercase tracking-[0.12em]">
                                    Maximum price (₹)
                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        inputMode="numeric"
                                        placeholder="5000"
                                        value={maxPrice}
                                        onChange={(event) => {
                                            setMaxPrice(event.target.value);
                                            setPricePreset("all");
                                        }}
                                        className="w-32 border border-neutral-300 bg-transparent px-3 py-2.5 text-xs outline-none focus:border-black"
                                    />
                                </label>

                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex min-h-[40px] items-center gap-2 border-b border-black px-1 text-[10px] uppercase tracking-[0.12em]"
                                >
                                    <X size={13} />
                                    Clear all filters
                                </button>
                            </div>

                            {invalidPriceRange && (
                                <p className="mt-3 text-xs text-red-700">
                                    Enter valid non-negative prices. The
                                    minimum price cannot exceed the maximum.
                                </p>
                            )}
                        </div>
                    )}

                    {hasActiveFilters && (
                        <div className="flex items-center justify-between gap-3 py-4">
                            <p className="text-xs text-neutral-500">
                                Filters applied
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="text-[10px] uppercase tracking-[0.12em] underline underline-offset-4"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Products */}
            <section className="px-5 py-8 sm:px-8 sm:py-10 lg:px-16 lg:py-12">
                <div className="mx-auto max-w-[1600px]">
                    {productsLoading ? (
                        <p className="py-24 text-center text-sm text-neutral-500">
                            Loading the collection…
                        </p>
                    ) : filteredProducts.length === 0 ? (
                        <div className="py-24 text-center">
                            <p className="text-lg">
                                {invalidPriceRange
                                    ? "Please check your price range."
                                    : "No pieces found in this selection."}
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-4 border-b border-black pb-1 text-xs uppercase tracking-widest"
                            >
                                View all products
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredProducts.map((product, index) => {
                                const saved = isWishlisted(product.id);
                                const comingSoon =
                                    product.badge === "COMING SOON";
                                const image =
                                    product.images?.[0] || product.image;

                                return (
                                    <article
                                        key={product.id}
                                        className="group min-w-0"
                                    >
                                        <div className="relative overflow-hidden bg-[#eeece7]">
                                            <Link
                                                to={`/product/${product.id}`}
                                                aria-label={`View ${product.name}`}
                                                className="block"
                                            >
                                                <div className="aspect-[3/4] overflow-hidden">
                                                    <img
                                                        src={image}
                                                        alt={product.name}
                                                        loading={
                                                            index < 4
                                                                ? "eager"
                                                                : "lazy"
                                                        }
                                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                                                    />
                                                </div>
                                            </Link>

                                            {product.badge && (
                                                <span className="absolute bottom-3 left-3 bg-black px-2.5 py-2 text-[9px] font-medium uppercase tracking-[0.12em] text-white">
                                                    {product.badge}
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleWishlist(product)
                                                }
                                                disabled={wishlistLoading}
                                                aria-label={
                                                    saved
                                                        ? "Remove from wishlist"
                                                        : "Add to wishlist"
                                                }
                                                aria-pressed={saved}
                                                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 transition-colors hover:bg-white"
                                            >
                                                <Heart
                                                    size={17}
                                                    strokeWidth={1.5}
                                                    fill={
                                                        saved
                                                            ? "currentColor"
                                                            : "none"
                                                    }
                                                    className={
                                                        saved
                                                            ? "text-black"
                                                            : "text-neutral-800"
                                                    }
                                                />
                                            </button>
                                        </div>

                                        <div className="flex items-start justify-between gap-3 pt-4">
                                            <div className="min-w-0">
                                                <Link
                                                    to={`/product/${product.id}`}
                                                    className="text-[11px] font-medium tracking-[0.04em] sm:text-xs"
                                                >
                                                    {product.name}
                                                </Link>

                                                <p className="mt-1.5 text-xs text-neutral-500">
                                                    {product.color}
                                                </p>
                                            </div>

                                            <p className="shrink-0 text-xs">
                                                {formatPrice(product.price)}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={comingSoon}
                                            onClick={() =>
                                                handleAddToBag(product)
                                            }
                                            className={`mt-4 flex w-full items-center justify-center gap-2 border px-2 py-3 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors sm:text-[10px] ${comingSoon
                                                ? "cursor-not-allowed border-neutral-300 bg-neutral-200 text-neutral-500"
                                                : "border-black bg-black text-white hover:bg-transparent hover:text-black"
                                                }`}
                                        >
                                            <ShoppingBag size={14} />
                                            {comingSoon
                                                ? "Coming Soon"
                                                : "Add to Bag"}
                                        </button>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Brand closing */}
            <section className="mx-5 mb-12 border-y border-neutral-300 py-10 text-center sm:mx-8 lg:mx-16 lg:py-14">
                <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500">
                    4B Studio
                </p>

                <p className="mt-3 font-serif text-3xl italic sm:text-4xl">
                    Four Roots. One Identity.
                </p>
            </section>

            <span className="sr-only">
                Items in bag: {bagCount}
            </span>
        </main>
    );
}

export default Shop;
