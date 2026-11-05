
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowUpRight,
    Search,
    ShoppingBag,
    Package,
    Truck,
    CheckCircle,
    Clock3,
    XCircle,
    Eye,
    X,
} from "lucide-react";

const STORAGE_KEY = "4b-demo-orders";

const statuses = [
    "All",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
];

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [activeStatus, setActiveStatus] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Load orders from localStorage
    useEffect(() => {
        function loadOrders() {
            try {
                const savedOrders = JSON.parse(
                    localStorage.getItem(STORAGE_KEY) || "[]"
                );

                setOrders(Array.isArray(savedOrders) ? savedOrders : []);
            } catch (error) {
                console.error("Unable to load orders:", error);
                setOrders([]);
            }
        }

        loadOrders();

        // Listen for changes made in another browser tab
        window.addEventListener("storage", loadOrders);

        return () => {
            window.removeEventListener("storage", loadOrders);
        };
    }, []);

    // Save updated orders
    function saveOrders(updatedOrders) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedOrders)
            );

            setOrders(updatedOrders);

            if (selectedOrder) {
                const updatedSelectedOrder = updatedOrders.find(
                    (order) => order.orderId === selectedOrder.orderId
                );

                setSelectedOrder(updatedSelectedOrder || null);
            }
        } catch (error) {
            console.error("Unable to save orders:", error);
            alert("Unable to save changes. Please try again.");
        }
    }

    // Update order status
    function updateStatus(orderId, newStatus) {
        const updatedOrders = orders.map((order) =>
            order.orderId === orderId
                ? { ...order, status: newStatus }
                : order
        );

        saveOrders(updatedOrders);
    }

    // Get customer name from old or new order structure
    function getCustomerName(order) {
        return (
            order.customer?.fullName ||
            order.customer?.name ||
            "Customer"
        );
    }

    // Get customer email
    function getCustomerEmail(order) {
        return order.customer?.email || "Email unavailable";
    }

    // Get customer phone
    function getCustomerPhone(order) {
        return order.customer?.phone || "Phone unavailable";
    }

    // Get delivery address from old or new order structure
    function getDeliveryAddress(customer = {}) {
        return [
            customer.addressLine || customer.address,
            customer.landmark,
            customer.city,
            customer.state,
            customer.pincode,
        ]
            .filter(Boolean)
            .join(", ") || "Address unavailable";
    }

    // Search and filter orders
    const filteredOrders = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesStatus =
                activeStatus === "All" ||
                (order.status || "Processing") === activeStatus;

            const searchableDetails = [
                order.orderId,
                getCustomerName(order),
                getCustomerEmail(order),
                getCustomerPhone(order),
            ]
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                searchableDetails.includes(searchText);

            return matchesStatus && matchesSearch;
        });
    }, [orders, activeStatus, search]);

    // Order statistics
    const counts = useMemo(() => ({
        total: orders.length,
        processing: orders.filter(
            (order) => (order.status || "Processing") === "Processing"
        ).length,
        shipped: orders.filter(
            (order) => order.status === "Shipped"
        ).length,
        delivered: orders.filter(
            (order) => order.status === "Delivered"
        ).length,
        cancelled: orders.filter(
            (order) => order.status === "Cancelled"
        ).length,
    }), [orders]);

    // Status badge styles
    function getStatusStyle(status) {
        const styles = {
            Processing: "bg-amber-50 text-amber-700 border-amber-200",
            Shipped: "bg-blue-50 text-blue-700 border-blue-200",
            Delivered: "bg-green-50 text-green-700 border-green-200",
            Cancelled: "bg-red-50 text-red-700 border-red-200",
        };

        return (
            styles[status] ||
            "bg-neutral-50 text-neutral-600 border-neutral-200"
        );
    }

    // Get next order status
    function getNextStatus(status) {
        if (status === "Processing") return "Shipped";
        if (status === "Shipped") return "Delivered";

        return null;
    }

    // Format date safely
    function formatDate(date) {
        if (!date) return "Unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    // Format INR currency
    function formatPrice(price) {
        return `₹${Number(price || 0).toLocaleString("en-IN")}`;
    }

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-4 py-10 text-[#171717] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <Link
                            to="/admin"
                            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 hover:text-black"
                        >
                            <ArrowLeft size={15} />
                            Back to Dashboard
                        </Link>

                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
                            4B Studio / Administration
                        </p>

                        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Order Management
                        </h1>

                        <p className="mt-2 text-sm text-neutral-500">
                            Manage customer orders and track their progress.
                        </p>
                    </div>

                    <Link
                        to="/shop"
                        className="inline-flex w-fit items-center gap-2 border border-black bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-neutral-800"
                    >
                        View Store
                        <ArrowUpRight size={15} />
                    </Link>
                </div>

                {/* Statistics */}
                <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
                    {[
                        {
                            label: "Total Orders",
                            value: counts.total,
                            icon: Package,
                        },
                        {
                            label: "Processing",
                            value: counts.processing,
                            icon: Clock3,
                        },
                        {
                            label: "Shipped",
                            value: counts.shipped,
                            icon: Truck,
                        },
                        {
                            label: "Delivered",
                            value: counts.delivered,
                            icon: CheckCircle,
                        },
                        {
                            label: "Cancelled",
                            value: counts.cancelled,
                            icon: XCircle,
                        },
                    ].map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="border border-neutral-200 bg-white p-5"
                            >
                                <div className="mb-5 flex items-center justify-between">
                                    <p className="text-xs text-neutral-500">
                                        {stat.label}
                                    </p>

                                    <Icon size={17} strokeWidth={1.5} />
                                </div>

                                <h2 className="text-2xl font-semibold">
                                    {stat.value}
                                </h2>
                            </div>
                        );
                    })}
                </div>

                {/* Orders Table */}
                <section className="border border-neutral-200 bg-white">

                    {/* Table Header */}
                    <div className="border-b border-neutral-200 p-5 sm:p-6">
                        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    All Orders
                                </h2>

                                <p className="mt-1 text-xs text-neutral-500">
                                    {filteredOrders.length} orders found
                                </p>
                            </div>

                            <div className="relative w-full lg:max-w-xs">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search order, name, email or phone..."
                                    className="w-full border border-neutral-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-black"
                                />
                            </div>
                        </div>

                        {/* Status Filters */}
                        <div className="mt-6 flex flex-wrap gap-2">
                            {statuses.map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setActiveStatus(status)}
                                    className={`border px-4 py-2 text-xs font-medium transition ${activeStatus === status
                                            ? "border-black bg-black text-white"
                                            : "border-neutral-200 bg-white text-neutral-600 hover:border-black"
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Empty State */}
                    {filteredOrders.length === 0 ? (
                        <div className="px-6 py-20 text-center">
                            <ShoppingBag
                                size={32}
                                className="mx-auto mb-4 text-neutral-300"
                                strokeWidth={1.3}
                            />

                            <h3 className="font-medium">
                                {orders.length === 0
                                    ? "No orders yet"
                                    : "No matching orders"}
                            </h3>

                            <p className="mt-2 text-sm text-neutral-500">
                                {orders.length === 0
                                    ? "Customer orders will appear here after checkout."
                                    : "Try changing your search or status filter."}
                            </p>
                        </div>
                    ) : (

                        /* Orders List */
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead className="border-b border-neutral-200 bg-neutral-50">
                                    <tr className="text-[10px] uppercase tracking-wider text-neutral-500">
                                        <th className="px-6 py-4 font-semibold">Order</th>
                                        <th className="px-6 py-4 font-semibold">Customer</th>
                                        <th className="px-6 py-4 font-semibold">Date</th>
                                        <th className="px-6 py-4 font-semibold">Total</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                        <th className="px-6 py-4 font-semibold">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-neutral-100">
                                    {filteredOrders.map((order, index) => (
                                        <tr key={order.orderId || index}>
                                            <td className="px-6 py-5 text-sm font-semibold">
                                                {order.orderId || "Order"}
                                            </td>

                                            <td className="px-6 py-5">
                                                <p className="text-sm font-medium">
                                                    {getCustomerName(order)}
                                                </p>

                                                <p className="mt-1 text-xs text-neutral-400">
                                                    {getCustomerEmail(order)}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5 text-xs text-neutral-500">
                                                {formatDate(order.createdAt)}
                                            </td>

                                            <td className="px-6 py-5 text-sm font-semibold">
                                                {formatPrice(order.total)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-block border px-3 py-1 text-[10px] uppercase tracking-wider ${getStatusStyle(order.status || "Processing")}`}
                                                >
                                                    {order.status || "Processing"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="inline-flex items-center gap-2 text-xs font-semibold underline underline-offset-4 hover:text-neutral-500"
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Footer Note */}
                <div className="mt-8 flex items-center gap-2 text-xs text-neutral-400">
                    <Package size={14} />
                    4B Studio Admin Panel — Demo Version
                </div>
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setSelectedOrder(null);
                        }
                    }}
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white">

                        {/* Modal Header */}
                        <div className="sticky top-0 flex items-center justify-between border-b border-neutral-200 bg-white p-5">
                            <div>
                                <p className="text-xs uppercase tracking-widest text-neutral-400">
                                    Order Details
                                </p>

                                <h2 className="mt-1 text-lg font-semibold">
                                    {selectedOrder.orderId || "Order"}
                                </h2>
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="p-2 hover:bg-neutral-100"
                                aria-label="Close order details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-6 p-5 sm:p-6">

                            {/* Customer Information */}
                            <div>
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                                    Customer Information
                                </h3>

                                <p className="text-sm font-medium">
                                    {getCustomerName(selectedOrder)}
                                </p>

                                <p className="mt-1 text-sm text-neutral-500">
                                    {getCustomerEmail(selectedOrder)}
                                </p>

                                <p className="mt-1 text-sm text-neutral-500">
                                    {getCustomerPhone(selectedOrder)}
                                </p>
                            </div>

                            {/* Delivery Address */}
                            <div>
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                                    Delivery Address
                                </h3>

                                <p className="text-sm text-neutral-600">
                                    {getDeliveryAddress(selectedOrder.customer)}
                                </p>

                                {selectedOrder.customer?.addressType && (
                                    <p className="mt-2 text-xs text-neutral-400">
                                        Address type: {selectedOrder.customer.addressType}
                                    </p>
                                )}
                            </div>

                            {/* Ordered Products */}
                            <div>
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                                    Ordered Products
                                </h3>

                                <div className="divide-y divide-neutral-100 border-y border-neutral-100">
                                    {(selectedOrder.items || []).map((item, index) => (
                                        <div
                                            key={`${item.id || item.name || "product"}-${index}`}
                                            className="flex items-center gap-4 py-4"
                                        >
                                            <img
                                                src={item.images?.[0] || item.image || ""}
                                                alt={item.name || item.title || "Product"}
                                                className="h-16 w-14 bg-neutral-100 object-cover"
                                            />

                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-medium">
                                                    {item.name || item.title || "Product"}
                                                </p>

                                                <p className="mt-1 text-xs text-neutral-500">
                                                    Size: {item.size || "—"} · Qty: {item.quantity || 1}
                                                </p>
                                            </div>

                                            <p className="text-sm font-semibold">
                                                {formatPrice(
                                                    Number(item.price || 0) *
                                                    Number(item.quantity || 1)
                                                )}
                                            </p>
                                        </div>
                                    ))}

                                    {(!selectedOrder.items || selectedOrder.items.length === 0) && (
                                        <p className="py-5 text-sm text-neutral-400">
                                            No product details available.
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Payment Summary */}
                            <div className="space-y-2 border-t border-neutral-200 pt-4 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-neutral-500">Subtotal</span>
                                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-neutral-500">Shipping</span>
                                    <span>{formatPrice(selectedOrder.shipping)}</span>
                                </div>

                                <div className="flex justify-between border-t border-neutral-200 pt-3 text-base font-semibold">
                                    <span>Total</span>
                                    <span>{formatPrice(selectedOrder.total)}</span>
                                </div>
                            </div>

                            {/* Update Order Status */}
                            <div className="border-t border-neutral-200 pt-5">
                                <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-400">
                                    Update Order Status
                                </h3>

                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <select
                                        value={selectedOrder.status || "Processing"}
                                        onChange={(e) =>
                                            updateStatus(
                                                selectedOrder.orderId,
                                                e.target.value
                                            )
                                        }
                                        className="min-h-12 flex-1 border border-neutral-200 bg-white px-4 text-sm outline-none focus:border-black"
                                    >
                                        {statuses
                                            .filter((status) => status !== "All")
                                            .map((status) => (
                                                <option key={status} value={status}>
                                                    {status}
                                                </option>
                                            ))}
                                    </select>

                                    {getNextStatus(selectedOrder.status || "Processing") && (
                                        <button
                                            onClick={() =>
                                                updateStatus(
                                                    selectedOrder.orderId,
                                                    getNextStatus(selectedOrder.status || "Processing")
                                                )
                                            }
                                            className="inline-flex min-h-12 items-center justify-center gap-2 bg-black px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-neutral-800"
                                        >
                                            Mark as {getNextStatus(selectedOrder.status || "Processing")}
                                            <ArrowUpRight size={15} />
                                        </button>
                                    )}
                                </div>

                                <p className="mt-3 text-xs text-neutral-400">
                                    Status changes are saved in this browser's demo storage.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}

export default AdminOrders;
