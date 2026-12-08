
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    LockKeyhole,
    Truck,
    MapPin,
    Plus,
    Check,
} from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api, toStorefrontOrder } from "../api/client.js";

const emptyForm = {
    fullName: "",
    email: "",
    phone: "",
    address: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
};

function Checkout() {
    const { cartItems, subtotal, clearBag, isLoading: cartLoading } = useCart();
    const { user, isLoading: authLoading, setDefaultAddressId } = useAuth();
    const navigate = useNavigate();
    const [addresses, setAddresses] = useState([]);
    const [defaultAddressId, setDefaultAddressIdLocal] = useState(null);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [addressesLoading, setAddressesLoading] = useState(true);
    const [formData, setFormData] = useState(emptyForm);
    const [useNewAddress, setUseNewAddress] = useState(true);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (authLoading) return undefined;
        if (!user) {
            return undefined;
        }

        let isCurrent = true;
        api.addresses.list()
            .then((result) => {
                if (!isCurrent) return;
                setAddresses(result);
                const preferredAddressId = user.defaultAddressId || result[0]?.id || "";
                setDefaultAddressIdLocal(preferredAddressId || null);
                setSelectedAddressId(preferredAddressId);
                setUseNewAddress(result.length === 0);
            })
            .catch((requestError) => {
                if (isCurrent) setError(requestError.message || "Unable to load your addresses.");
            })
            .finally(() => {
                if (isCurrent) setAddressesLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [authLoading, user]);

    const shipping = 0;
    const total = subtotal + shipping;

    const selectedAddress = addresses.find(
        (address) => String(address.id) === selectedAddressId
    ) || (!useNewAddress ? addresses[0] : null);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSelectAddress = (address) => {
        setSelectedAddressId(String(address.id));
        setUseNewAddress(false);
        setError("");
    };


    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (cartItems.length === 0) {
            setError("Your bag is empty. Add a product before checkout.");
            return;
        }

        const email = (formData.email || user?.email || "").trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        let checkoutDetails;
        if (!useNewAddress && selectedAddress && user) {
            checkoutDetails = {
                addressId: selectedAddress.id,
                email,
            };
        } else {
            const deliveryAddress = {
                fullName: formData.fullName.trim(),
                phone: formData.phone.trim(),
                pincode: formData.pincode.trim(),
                addressLine: formData.address.trim(),
                landmark: formData.landmark.trim(),
                city: formData.city.trim(),
                state: formData.state.trim(),
                addressType: "Home",
            };

            if (!deliveryAddress.fullName) {
                setError("Please enter the recipient's full name.");
                return;
            }
            if (!/^[6-9]\d{9}$/.test(deliveryAddress.phone)) {
                setError("Please enter a valid 10-digit Indian mobile number.");
                return;
            }
            if (!/^\d{6}$/.test(deliveryAddress.pincode)) {
                setError("Please enter a valid 6-digit PIN code.");
                return;
            }
            if (!deliveryAddress.addressLine || !deliveryAddress.city || !deliveryAddress.state) {
                setError("Please complete all required delivery address fields.");
                return;
            }
            checkoutDetails = { deliveryAddress, email };
        }

        setIsSubmitting(true);
        try {
            const order = await api.orders.checkout(checkoutDetails);
            if (user && !user.defaultAddressId && order.deliveryAddress?.id) {
                setDefaultAddressId(order.deliveryAddress.id);
            }
            clearBag();
            navigate("/order-success", {
                state: { order: toStorefrontOrder(order) },
            });
        } catch (requestError) {
            setError(requestError.message || "We couldn't place your order. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };


    if (cartLoading || authLoading || (user && addressesLoading)) {
        return (
            <main className="min-h-screen bg-[#f8f7f4] px-5 py-24 text-center text-sm text-neutral-500">
                Loading checkout…
            </main>
        );
    }

    if (cartItems.length === 0) {
        return (
            <main className="min-h-screen bg-[#f8f7f4] px-5 py-24 text-[#171717]">
                <div className="mx-auto max-w-xl text-center">
                    <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">
                        4B / Checkout
                    </p>

                    <h1 className="mt-5 text-3xl font-semibold">
                        Your bag is empty.
                    </h1>

                    <p className="mt-3 text-sm text-neutral-600">
                        Add something you love before proceeding to checkout.
                    </p>

                    <Link
                        to="/shop"
                        className="mt-8 inline-flex bg-black px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                    >
                        Explore Collection
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#171717] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
                <Link
                    to="/bag"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em] text-neutral-600 hover:text-black"
                >
                    <ArrowLeft size={15} />
                    Back to Bag
                </Link>

                <div className="mt-8 border-b border-neutral-300 pb-6">
                    <p className="text-xs uppercase tracking-[0.35em] text-neutral-500">
                        4B / Secure Checkout
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
                        CHECKOUT
                    </h1>

                    <p className="mt-3 text-sm text-neutral-600">
                        Four Roots. One Identity.
                    </p>
                </div>

                <div className="grid gap-12 py-10 lg:grid-cols-[1.4fr_0.8fr]">
                    <section>
                        <h2 className="text-xl font-semibold">
                            Delivery Information
                        </h2>

                        <p className="mt-2 text-sm text-neutral-500">
                            Select a saved address or enter a new delivery address.
                        </p>

                        {addresses.length > 0 && (
                            <div className="mt-7 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="text-sm font-semibold">
                                        Your Saved Addresses
                                    </h3>

                                    <Link
                                        to="/addresses"
                                        className="text-xs font-medium underline underline-offset-4"
                                    >
                                        Manage Addresses
                                    </Link>
                                </div>

                                {addresses.map((address) => {
                                    const isSelected =
                                        !useNewAddress &&
                                        String(address.id) ===
                                        String(selectedAddress?.id);

                                    return (
                                        <button
                                            key={address.id}
                                            type="button"
                                            onClick={() =>
                                                handleSelectAddress(address)
                                            }
                                            className={`w-full border p-4 text-left transition ${isSelected
                                                ? "border-black bg-white"
                                                : "border-neutral-300 bg-transparent hover:border-neutral-500"
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <MapPin
                                                    size={18}
                                                    className="mt-1 shrink-0"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-semibold">
                                                            {address.fullName}
                                                        </span>

                                                        <span className="border border-neutral-300 px-2 py-1 text-[9px] uppercase tracking-wider">
                                                            {address.addressType ||
                                                                "Home"}
                                                        </span>

                                                        {defaultAddressId ===
                                                            String(address.id) && (
                                                                <span className="text-[9px] uppercase tracking-wider text-neutral-500">
                                                                    Default
                                                                </span>
                                                            )}
                                                    </div>

                                                    <p className="mt-2 text-sm leading-6 text-neutral-600">
                                                        {address.addressLine}
                                                        {address.landmark
                                                            ? `, ${address.landmark}`
                                                            : ""}
                                                        <br />
                                                        {address.city},{" "}
                                                        {address.state} -{" "}
                                                        {address.pincode}
                                                    </p>

                                                    <p className="mt-1 text-xs text-neutral-500">
                                                        Mobile: {address.phone}
                                                    </p>
                                                </div>

                                                <span className="shrink-0">
                                                    {isSelected ? (
                                                        <Check size={18} />
                                                    ) : (
                                                        <span className="block h-[18px] w-[18px] rounded-full border border-neutral-400" />
                                                    )}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={() => {
                                        setUseNewAddress(true);
                                        setError("");
                                    }}
                                    className={`flex w-full items-center justify-center gap-2 border px-4 py-4 text-xs font-semibold uppercase tracking-wider transition ${useNewAddress
                                        ? "border-black bg-white"
                                        : "border-neutral-300 hover:border-black"
                                        }`}
                                >
                                    <Plus size={16} />
                                    Deliver to a New Address
                                </button>
                            </div>
                        )}

                        {useNewAddress && (
                            <form
                                onSubmit={handleSubmit}
                                className="mt-7 space-y-5"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="text-sm font-semibold">
                                        {addresses.length > 0
                                            ? "New Delivery Address"
                                            : "Enter Delivery Address"}
                                    </h3>

                                    {addresses.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setUseNewAddress(false);
                                                setError("");
                                            }}
                                            className="text-xs underline underline-offset-4"
                                        >
                                            Use Saved Address
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="fullName"
                                        className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                    >
                                        Full Name
                                    </label>

                                    <input
                                        id="fullName"
                                        required
                                        name="fullName"
                                        autoComplete="name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Your full name"
                                        className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                        >
                                            Email Address
                                        </label>

                                        <input
                                            id="email"
                                            required
                                            type="email"
                                            name="email"
                                            autoComplete="email"
                                            value={formData.email || user?.email || ""}
                                            onChange={handleChange}
                                            placeholder="you@example.com"
                                            className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="phone"
                                            className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                        >
                                            Mobile Number
                                        </label>

                                        <input
                                            id="phone"
                                            required
                                            type="tel"
                                            name="phone"
                                            inputMode="numeric"
                                            maxLength={10}
                                            autoComplete="tel-national"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="10-digit mobile number"
                                            className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="address"
                                        className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                    >
                                        House Number, Street and Area
                                    </label>

                                    <textarea
                                        id="address"
                                        required
                                        name="address"
                                        autoComplete="street-address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        placeholder="House number, street, area"
                                        rows={3}
                                        className="w-full resize-y border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="landmark"
                                        className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                    >
                                        Landmark (Optional)
                                    </label>

                                    <input
                                        id="landmark"
                                        name="landmark"
                                        value={formData.landmark}
                                        onChange={handleChange}
                                        placeholder="Nearby landmark"
                                        className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="city"
                                            className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                        >
                                            City
                                        </label>

                                        <input
                                            id="city"
                                            required
                                            name="city"
                                            autoComplete="address-level2"
                                            value={formData.city}
                                            onChange={handleChange}
                                            placeholder="City"
                                            className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="state"
                                            className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                        >
                                            State
                                        </label>

                                        <input
                                            id="state"
                                            required
                                            name="state"
                                            autoComplete="address-level1"
                                            value={formData.state}
                                            onChange={handleChange}
                                            placeholder="State"
                                            className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="pincode"
                                        className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                    >
                                        PIN Code
                                    </label>

                                    <input
                                        id="pincode"
                                        required
                                        name="pincode"
                                        inputMode="numeric"
                                        maxLength={6}
                                        autoComplete="postal-code"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        placeholder="6-digit PIN code"
                                        className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black sm:max-w-sm"
                                    />
                                </div>

                                {error && (
                                    <p role="alert" className="text-sm text-red-700">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex w-full items-center justify-center gap-2 bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                                >
                                    <LockKeyhole size={15} />
                                    {isSubmitting ? "Placing Order…" : "Place Order"}
                                </button>

                                <p className="text-xs leading-5 text-neutral-500">
                                    Payment is not enabled. Your order will be recorded without a charge.
                                </p>
                            </form>
                        )}

                        {!useNewAddress && selectedAddress && (
                            <form
                                onSubmit={handleSubmit}
                                className="mt-7 space-y-5"
                            >
                                <div>
                                    <label
                                        htmlFor="savedEmail"
                                        className="mb-2 block text-xs font-medium uppercase tracking-wider"
                                    >
                                        Email Address
                                    </label>

                                    <input
                                        id="savedEmail"
                                        required
                                        type="email"
                                        name="email"
                                        autoComplete="email"
                                        value={formData.email || user?.email || ""}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none focus:border-black"
                                    />
                                </div>

                                {error && (
                                    <p role="alert" className="text-sm text-red-700">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex w-full items-center justify-center gap-2 bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                                >
                                    <LockKeyhole size={15} />
                                    {isSubmitting ? "Placing Order…" : "Place Order"}
                                </button>

                                <p className="text-xs leading-5 text-neutral-500">
                                    Payment is not enabled. Your order will be recorded without a charge.
                                </p>
                            </form>
                        )}
                    </section>

                    <aside className="h-fit border border-neutral-200 bg-white p-6 sm:p-8">
                        <h2 className="text-xl font-semibold">Order Summary</h2>

                        <div className="mt-6 space-y-5">
                            {cartItems.map((item) => (
                                <div
                                    key={`${item.id}-${item.size}`}
                                    className="flex gap-4 border-b border-neutral-200 pb-5"
                                >
                                    <img
                                        src={item.images?.[0] || item.image}
                                        alt={item.name}
                                        className="h-24 w-20 bg-neutral-100 object-cover"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <Link
                                            to={`/product/${item.id}`}
                                            className="text-sm font-semibold hover:underline"
                                        >
                                            {item.name}
                                        </Link>

                                        <p className="mt-2 text-xs text-neutral-500">
                                            Size: {item.size} · Qty: {item.quantity}
                                        </p>

                                        <p className="mt-3 text-sm font-medium">
                                            ₹
                                            {(item.price * item.quantity).toLocaleString(
                                                "en-IN"
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 space-y-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-neutral-600">Subtotal</span>
                                <span>₹{subtotal.toLocaleString("en-IN")}</span>
                            </div>

                            <div className="flex justify-between">
                                <span className="text-neutral-600">Shipping</span>
                                <span className="font-medium">FREE</span>
                            </div>

                            <div className="flex items-center gap-3 border-y border-neutral-200 py-4 text-xs text-neutral-600">
                                <Truck size={18} />
                                Free shipping on every order. No minimum purchase.
                            </div>

                            <div className="flex justify-between pt-1 text-base font-semibold">
                                <span>Total</span>
                                <span>₹{total.toLocaleString("en-IN")}</span>
                            </div>
                        </div>

                        <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                            4B · Four Roots. One Identity.
                        </p>
                    </aside>
                </div>
            </div>
        </main>
    );
}

export default Checkout;
