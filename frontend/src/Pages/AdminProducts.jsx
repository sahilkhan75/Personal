
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    X,
    Package,
} from "lucide-react";
import { useProducts } from "../context/ProductContext.jsx";
import { PRODUCT_SIZES } from "../data/products.js";

const emptyForm = {
    name: "",
    category: "T-Shirts",
    price: "",
    badge: "NEW ARRIVAL",
    color: "",
    description: "",
    image: "",
    secondImage: "",
};

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

function AdminProducts() {
    const {
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        refreshAdminProducts,
    } = useProducts();

    const [form, setForm] = useState(emptyForm);
    const [inventory, setInventory] = useState(() => Object.fromEntries(
        PRODUCT_SIZES.map((size) => [size, 10])
    ));
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");

    const inputClass =
        "w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-black";

    useEffect(() => {
        let isCurrent = true;
        refreshAdminProducts().catch((requestError) => {
            if (isCurrent) setMessage(requestError.message || "Unable to load products.");
        });
        return () => {
            isCurrent = false;
        };
    }, [refreshAdminProducts]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    function openAddForm() {
        setForm(emptyForm);
        setInventory(Object.fromEntries(PRODUCT_SIZES.map((size) => [size, 10])));
        setEditingId(null);
        setMessage("");
        setShowForm(true);
    }

    function openEditForm(product) {
        const primaryVariant = product.variants?.[0];
        setForm({
            name: product.name || "",
            category: product.category || "T-Shirts",
            price: String(product.price ?? ""),
            badge: product.badge || "NEW ARRIVAL",
            color: product.color || "",
            description: product.description || "",
            image: product.image || product.images?.[0] || "",
            secondImage: product.images?.[1] || "",
        });
        setInventory(Object.fromEntries(PRODUCT_SIZES.map((size) => [
            size,
            primaryVariant?.sizes?.find((stock) => stock.size === size)?.stock ?? "",
        ])));

        setEditingId(product.id);
        setMessage("");
        setShowForm(true);

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const price = Number(form.price);

        if (!form.name.trim() || !form.color.trim()) {
            setMessage("Please enter the product name and color.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            setMessage("Please enter a valid price greater than zero.");
            return;
        }

        if (!form.image.trim()) {
            setMessage("Please provide the main product image URL.");
            return;
        }

        const existingProduct = products.find((product) => product.id === editingId);
        const primaryVariant = {
            color: form.color.trim(),
            image: form.image.trim(),
            images: [
                form.image.trim(),
                ...(form.secondImage.trim() ? [form.secondImage.trim()] : []),
            ],
            sizes: PRODUCT_SIZES.map((size) => ({
                size,
                stock: inventory[size] === "" ? null : Number(inventory[size]),
            })),
        };
        const productData = {
            name: form.name.trim().toUpperCase(),
            category: form.category,
            price,
            status: form.badge === "COMING SOON" ? "COMING_SOON" : "ACTIVE",
            badge: form.badge,
            color: form.color.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
            images: [
                form.image.trim(),
                ...(form.secondImage.trim()
                    ? [form.secondImage.trim()]
                    : []),
            ],
            variants: existingProduct?.variants?.length
                ? [primaryVariant, ...existingProduct.variants.slice(1)]
                : [primaryVariant],
        };

        try {
            if (editingId !== null) {
                await updateProduct(editingId, productData);
                setMessage("Product updated successfully.");
            } else {
                await addProduct(productData);
                setMessage("Product added successfully.");
            }
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
        } catch (requestError) {
            setMessage(requestError.message || "Unable to save product.");
        }
    }

    async function handleDelete(product) {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${product.name}?`
        );

        if (!confirmed) return;

        try {
            await deleteProduct(product.id);
            setMessage(`${product.name} deleted successfully.`);
        } catch (requestError) {
            setMessage(requestError.message || "Unable to delete product.");
        }
    }

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-4 py-10 text-[#171717] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">

                {/* Page Header */}
                <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <Link
                            to="/admin"
                            className="mb-5 inline-flex items-center gap-2 text-xs text-neutral-500 hover:text-black"
                        >
                            <ArrowLeft size={15} />
                            BACK TO DASHBOARD
                        </Link>

                        <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                            4B STUDIO / ADMINISTRATION
                        </p>

                        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Product Management
                        </h1>

                        <p className="mt-2 text-sm text-neutral-500">
                            Add, update and manage your store products.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openAddForm}
                        className="inline-flex w-fit items-center gap-2 bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-neutral-800"
                    >
                        <Plus size={16} />
                        Add New Product
                    </button>
                </div>

                {/* Feedback */}
                {message && (
                    <div
                        role="status"
                        className="mb-6 border border-neutral-300 bg-white px-4 py-3 text-sm"
                    >
                        {message}
                    </div>
                )}

                {/* Product Form */}
                {showForm && (
                    <section className="mb-10 border border-neutral-200 bg-white p-5 sm:p-8">
                        <div className="mb-7 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                                    Product Details
                                </p>

                                <h2 className="mt-2 text-xl font-semibold">
                                    {editingId !== null ? "Edit Product" : "Add New Product"}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                    setMessage("");
                                }}
                                aria-label="Close product form"
                                className="p-2 hover:bg-neutral-100"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <label className="grid gap-2 text-xs font-medium">
                                    Product Name *
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="THE ESSENTIAL TEE"
                                        className={inputClass}
                                        required
                                    />
                                </label>

                                <label className="grid gap-2 text-xs font-medium">
                                    Category *
                                    <select
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="T-Shirts">T-Shirts</option>
                                        <option value="Hoodies">Hoodies</option>
                                        <option value="Sweatshirts">Sweatshirts</option>
                                    </select>
                                </label>

                                <label className="grid gap-2 text-xs font-medium">
                                    Price (₹) *
                                    <input
                                        type="number"
                                        name="price"
                                        value={form.price}
                                        onChange={handleChange}
                                        min="1"
                                        step="1"
                                        placeholder="1299"
                                        className={inputClass}
                                        required
                                    />
                                </label>

                                <label className="grid gap-2 text-xs font-medium">
                                    Product Color *
                                    <input
                                        name="color"
                                        value={form.color}
                                        onChange={handleChange}
                                        placeholder="Washed Black"
                                        className={inputClass}
                                        required
                                    />
                                </label>

                                <fieldset className="grid gap-3 sm:col-span-2">
                                    <legend className="text-xs font-medium">
                                        Inventory by size
                                    </legend>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                                        {PRODUCT_SIZES.map((size) => (
                                            <label className="grid gap-2 text-xs" key={size}>
                                                {size}
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="1000000"
                                                    value={inventory[size]}
                                                    onChange={(event) => setInventory((current) => ({
                                                        ...current,
                                                        [size]: event.target.value,
                                                    }))}
                                                    className={inputClass}
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                <label className="grid gap-2 text-xs font-medium sm:col-span-2">
                                    Product Status
                                    <select
                                        name="badge"
                                        value={form.badge}
                                        onChange={handleChange}
                                        className={inputClass}
                                    >
                                        <option value="NEW ARRIVAL">New Arrival</option>
                                        <option value="COMING SOON">Coming Soon</option>
                                        <option value="BESTSELLER">Bestseller</option>
                                        <option value="LIMITED EDITION">Limited Edition</option>
                                    </select>
                                </label>

                                <label className="grid gap-2 text-xs font-medium sm:col-span-2">
                                    Main Image URL *
                                    <input
                                        type="url"
                                        name="image"
                                        value={form.image}
                                        onChange={handleChange}
                                        placeholder="https://example.com/product-image.jpg"
                                        className={inputClass}
                                        required
                                    />
                                </label>

                                <label className="grid gap-2 text-xs font-medium sm:col-span-2">
                                    Second Image URL (Optional)
                                    <input
                                        type="url"
                                        name="secondImage"
                                        value={form.secondImage}
                                        onChange={handleChange}
                                        placeholder="https://example.com/second-image.jpg"
                                        className={inputClass}
                                    />
                                </label>

                                <label className="grid gap-2 text-xs font-medium sm:col-span-2">
                                    Product Description
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={4}
                                        placeholder="Describe the product, fit and design..."
                                        className={inputClass}
                                    />
                                </label>
                            </div>

                            {form.image && (
                                <div>
                                    <p className="mb-3 text-xs text-neutral-500">
                                        Main image preview
                                    </p>

                                    <img
                                        src={form.image}
                                        alt="Product preview"
                                        className="h-44 w-36 border border-neutral-200 bg-neutral-100 object-cover"
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                </div>
                            )}

                            <div className="flex flex-wrap gap-3 border-t border-neutral-200 pt-5">
                                <button
                                    type="submit"
                                    className="bg-black px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
                                >
                                    {editingId !== null ? "Save Changes" : "Add Product"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingId(null);
                                        setMessage("");
                                    }}
                                    className="border border-neutral-300 px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:border-black"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Product Summary */}
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold">All Products</h2>
                        <p className="mt-1 text-xs text-neutral-500">
                            {products.length} products in your catalogue
                        </p>
                    </div>

                    <Package size={22} strokeWidth={1.4} />
                </div>

                {/* Product Table */}
                <div className="overflow-x-auto border border-neutral-200 bg-white">
                    {products.length === 0 ? (
                        <div className="py-16 text-center text-sm text-neutral-500">
                            No products available. Add your first product.
                        </div>
                    ) : (
                        <table className="w-full min-w-[750px] text-left">
                            <thead className="border-b border-neutral-200 bg-neutral-50">
                                <tr className="text-[10px] uppercase tracking-wider text-neutral-500">
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Price</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-neutral-100">
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={product.image || product.images?.[0]}
                                                    alt={product.name}
                                                    className="h-16 w-12 bg-neutral-100 object-cover"
                                                />

                                                <div>
                                                    <p className="text-xs font-semibold">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-neutral-500">
                                                        {product.color}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-xs">
                                            {product.category}
                                        </td>

                                        <td className="px-5 py-4 text-xs font-medium">
                                            {formatPrice(product.price)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="border border-neutral-200 px-2 py-1 text-[9px] uppercase tracking-wider">
                                                {product.badge || "ACTIVE"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditForm(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    className="border border-neutral-200 p-2 hover:border-black"
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(product)}
                                                    aria-label={`Delete ${product.name}`}
                                                    className="border border-neutral-200 p-2 text-red-700 hover:border-red-700"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

            </div>
        </main>
    );
}

export default AdminProducts;
