
import { Link } from "react-router-dom";
import {
    CheckCircle2,
    Package,
    MapPin,
    ShoppingBag,
    ArrowRight,
    Truck,
} from "lucide-react";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(price) || 0);

function getSavedOrder() {
    try {
        const savedOrder = sessionStorage.getItem("4b-demo-order");

        if (!savedOrder) return null;

        const parsedOrder = JSON.parse(savedOrder);

        if (
            !parsedOrder ||
            typeof parsedOrder !== "object" ||
            !parsedOrder.orderId
        ) {
            return null;
        }

        return parsedOrder;
    } catch (error) {
        console.error("Unable to load order confirmation:", error);
        return null;
    }
}

function OrderSuccess() {
    const order = getSavedOrder();

    if (!order) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f4] px-5 py-20 text-center text-[#171717]">
                <div className="max-w-xl">
                    <ShoppingBag
                        className="mx-auto"
                        size={45}
                        strokeWidth={1.2}
                    />

                    <p className="mt-6 text-xs uppercase tracking-[0.35em] text-neutral-500">
                        4B / Order Confirmation
                    </p>

                    <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
                        NO ORDER FOUND.
                    </h1>

                    <p className="mt-5 text-sm leading-7 text-neutral-600">
                        We couldn't find a recent order in this browser session.
                        Explore our collection to place an order.
                    </p>

                    <Link
                        to="/shop"
                        className="mt-8 inline-flex items-center gap-2 bg-black px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                    >
                        Explore Collection
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </main>
        );
    }

    const customer = order.customer || {};
    const items = Array.isArray(order.items) ? order.items : [];

    const orderDate = order.createdAt
        ? new Date(order.createdAt)
        : null;

    const validOrderDate =
        orderDate && !Number.isNaN(orderDate.getTime());

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#171717] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-5xl">

                {/* Confirmation Header */}
                <section className="border-b border-neutral-300 pb-10 text-center">
                    <CheckCircle2
                        className="mx-auto text-green-700"
                        size={55}
                        strokeWidth={1.2}
                    />

                    <p className="mt-6 text-xs uppercase tracking-[0.35em] text-neutral-500">
                        4B / Order Confirmation
                    </p>

                    <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">
                        THANK YOU.
                    </h1>

                    <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-neutral-600">
                        Your demo order has been successfully recorded.
                        Thank you for choosing 4B STUDIO.
                    </p>

                    <div className="mt-7 inline-flex items-center gap-2 border border-neutral-300 bg-white px-5 py-3 text-xs font-medium uppercase tracking-wider">
                        <CheckCircle2 size={15} />
                        Order Placed Successfully
                    </div>
                </section>

                {/* Order Information */}
                <section className="mt-10 grid gap-5 sm:grid-cols-2">
                    <div className="border border-neutral-200 bg-white p-6">
                        <div className="flex items-center gap-3 text-neutral-500">
                            <Package size={18} />
                            <span className="text-xs uppercase tracking-wider">
                                Order Number
                            </span>
                        </div>

                        <p className="mt-3 break-all text-lg font-semibold">
                            {order.orderId}
                        </p>
                    </div>

                    <div className="border border-neutral-200 bg-white p-6">
                        <div className="flex items-center gap-3 text-neutral-500">
                            <Truck size={18} />
                            <span className="text-xs uppercase tracking-wider">
                                Order Status
                            </span>
                        </div>

                        <p className="mt-3 text-lg font-semibold">
                            {order.status || "Processing"}
                        </p>
                    </div>

                    <div className="border border-neutral-200 bg-white p-6 sm:col-span-2">
                        <p className="text-xs uppercase tracking-wider text-neutral-500">
                            Order Date
                        </p>

                        <p className="mt-3 text-sm font-medium">
                            {validOrderDate
                                ? orderDate.toLocaleString("en-IN", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })
                                : "Date unavailable"}
                        </p>
                    </div>
                </section>

                {/* Ordered Products */}
                <section className="mt-10">
                    <h2 className="text-xl font-semibold">
                        ORDERED ITEMS
                    </h2>

                    <div className="mt-5 border border-neutral-200 bg-white p-5 sm:p-7">
                        {items.length > 0 ? (
                            <div className="space-y-6">
                                {items.map((item, index) => {
                                    const color =
                                        item.selectedColor ||
                                        item.color ||
                                        "Default";

                                    return (
                                        <div
                                            key={`${item.id}-${color}-${item.size}-${index}`}
                                            className="flex gap-4 border-b border-neutral-200 pb-6 last:border-0 last:pb-0"
                                        >
                                            <img
                                                src={
                                                    item.images?.[0] ||
                                                    item.image
                                                }
                                                alt={item.name || "Product"}
                                                className="h-28 w-24 shrink-0 bg-neutral-100 object-cover"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-sm font-semibold">
                                                    {item.name || "Product"}
                                                </h3>

                                                <p className="mt-2 text-xs text-neutral-500">
                                                    Colour: {color}
                                                </p>

                                                <p className="mt-1 text-xs text-neutral-500">
                                                    Size: {item.size || "M"}
                                                </p>

                                                <p className="mt-1 text-xs text-neutral-500">
                                                    Quantity: {item.quantity || 1}
                                                </p>

                                                <p className="mt-3 text-sm font-semibold">
                                                    {formatPrice(
                                                        (Number(item.price) || 0) *
                                                        (Number(item.quantity) || 1)
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-neutral-500">
                                Product details are unavailable.
                            </p>
                        )}
                    </div>
                </section>

                {/* Delivery Information */}
                <section className="mt-10">
                    <h2 className="text-xl font-semibold">
                        DELIVERY INFORMATION
                    </h2>

                    <div className="mt-5 border border-neutral-200 bg-white p-6">
                        <div className="flex items-start gap-3">
                            <MapPin
                                size={20}
                                className="mt-1 shrink-0 text-neutral-500"
                            />

                            <div>
                                <h3 className="text-sm font-semibold">
                                    {customer.fullName || "Customer"}
                                </h3>

                                <p className="mt-2 text-sm leading-7 text-neutral-600">
                                    {customer.address || customer.addressLine || ""}
                                    {customer.landmark
                                        ? `, ${customer.landmark}`
                                        : ""}
                                    <br />
                                    {customer.city || ""}
                                    {customer.state
                                        ? `, ${customer.state}`
                                        : ""}
                                    {customer.pincode
                                        ? ` - ${customer.pincode}`
                                        : ""}
                                </p>

                                {customer.phone && (
                                    <p className="mt-3 text-xs text-neutral-500">
                                        Mobile: {customer.phone}
                                    </p>
                                )}

                                {customer.email && (
                                    <p className="mt-1 text-xs text-neutral-500">
                                        Email: {customer.email}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Price Summary */}
                <section className="mt-10">
                    <h2 className="text-xl font-semibold">
                        PAYMENT SUMMARY
                    </h2>

                    <div className="mt-5 border border-neutral-200 bg-white p-6 sm:p-8">
                        <div className="space-y-4 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-neutral-600">
                                    Subtotal
                                </span>
                                <span>
                                    {formatPrice(order.subtotal)}
                                </span>
                            </div>


                            <div className="flex justify-between gap-4">
                                <span className="text-neutral-600">
                                    Shipping
                                </span>

                                <span className="font-medium text-green-700">
                                    {Number(order.shipping) === 0
                                        ? "FREE"
                                        : formatPrice(order.shipping)}
                                </span>
                            </div>


                            <div className="flex justify-between gap-4 border-t border-neutral-200 pt-5 text-base font-semibold">
                                <span>Total</span>
                                <span>
                                    {formatPrice(order.total)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 border-t border-neutral-200 pt-5">
                            <p className="text-xs uppercase tracking-wider text-neutral-500">
                                Payment Method
                            </p>

                            <p className="mt-2 text-sm font-medium">
                                {order.paymentMethod || "Demo - No Payment"}
                            </p>

                            <p className="mt-1 text-xs text-neutral-500">
                                Payment Status: {order.paymentStatus || "Not Paid"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Demo Notice */}
                <div className="mt-8 border border-amber-200 bg-amber-50 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                        Demo Order Notice
                    </p>

                    <p className="mt-2 text-sm leading-6 text-amber-800">
                        This order is stored locally in your browser for testing.
                        No real payment has been collected and no order has been
                        sent to a server.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                    <Link
                        to="/orders"
                        className="inline-flex flex-1 items-center justify-center gap-2 border border-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] transition hover:bg-neutral-100"
                    >
                        View My Orders
                        <ArrowRight size={15} />
                    </Link>

                    <Link
                        to="/shop"
                        className="inline-flex flex-1 items-center justify-center gap-2 bg-black px-6 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-neutral-800"
                    >
                        Continue Shopping
                        <ShoppingBag size={15} />
                    </Link>
                </div>

                <p className="mt-10 text-center text-xs uppercase tracking-[0.25em] text-neutral-400">
                    4B STUDIO — FOUR ROOTS. ONE IDENTITY.
                </p>
            </div>
        </main>
    );
}

export default OrderSuccess;
