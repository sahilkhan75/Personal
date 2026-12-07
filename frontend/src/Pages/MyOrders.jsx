import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    ArrowUpRight,
    Package,
    ChevronDown,
    ChevronUp,
    ShoppingBag,
    MapPin,
    Clock3,
    Truck,
    CheckCircle2,
    XCircle,
    RefreshCw,
} from "lucide-react";

const ORDERS_KEY = "4b-demo-orders";

const FILTERS = [
    "All",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
];

function formatPrice(price) {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}


function getOrderId(order) {
    if (order.orderId) {
        return String(order.orderId);
    }

    const items = Array.isArray(order.items)
        ? order.items
        : [];

    // Create a stable fallback for older orders.
    const uniqueValue = [
        order.createdAt || "",
        order.customer?.email || "",
        order.total || 0,
        ...items.map(
            (item) =>
                `${item.id || ""}-${item.size || ""}-${item.quantity || 1}`
        ),
    ].join("|");

    let hash = 0;

    for (let i = 0; i < uniqueValue.length; i++) {
        hash = (hash * 31 + uniqueValue.charCodeAt(i)) | 0;
    }

    return `4B-${(hash >>> 0).toString(36).toUpperCase()}`;
}

function normalizeStatus(status) {
    const validStatuses = [
        "processing",
        "shipped",
        "delivered",
        "cancelled",
    ];

    const normalized = String(status || "Processing").toLowerCase();

    return validStatuses.includes(normalized)
        ? normalized
        : "unknown";
}



function getStatusDetails(status) {
    switch (normalizeStatus(status)) {
        case "delivered":
            return {
                label: "Delivered",
                icon: CheckCircle2,
                className:
                    "border-neutral-200 bg-neutral-100 text-neutral-800",
            };

        case "shipped":
            return {
                label: "Shipped",
                icon: Truck,
                className:
                    "border-blue-200 bg-blue-50 text-blue-800",
            };

        case "cancelled":
            return {
                label: "Cancelled",
                icon: XCircle,
                className:
                    "border-red-200 bg-red-50 text-red-800",
            };

        case "unknown":
            return {
                label: "Status Unavailable",
                icon: Package,
                className:
                    "border-neutral-200 bg-neutral-100 text-neutral-600",
            };

        default:
            return {
                label: "Processing",
                icon: Clock3,
                className:
                    "border-amber-200 bg-amber-50 text-amber-800",
            };
    }
}


function OrderStatusTimeline({ status, createdAt }) {
    const normalizedStatus = normalizeStatus(status);

    const steps = [
        "Order Placed",
        "Processing",
        "Shipped",
        "Delivered",
    ];

    if (normalizedStatus === "cancelled") {
        return (
            <div className="border border-red-200 bg-red-50 p-5">
                <div className="flex items-center gap-3">
                    <XCircle size={20} className="text-red-600" />

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-red-800">
                            Order Cancelled
                        </p>

                        <p className="mt-1 text-xs text-red-700">
                            This order will not proceed to delivery.
                        </p>
                    </div>
                </div>

                <p className="mt-4 text-[10px] text-red-700">
                    Originally placed on {formatDate(createdAt)}
                </p>
            </div>
        );
    }

    const currentStep = steps.findIndex(
        (step) =>
            step.toLowerCase() === normalizedStatus
    );

    if (currentStep === -1) {
        return (
            <div className="border border-neutral-200 bg-neutral-50 p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-neutral-700">
                    Order Status Unavailable
                </p>

                <p className="mt-2 text-xs text-neutral-500">
                    We cannot currently display the progress of this order.
                </p>
            </div>
        );
    }

    return (
        <div>
            <h4 className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-600">
                Order Tracking
            </h4>

            <p className="mt-2 text-xs text-neutral-500">
                Track the progress of your 4B order.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-4">
                {steps.map((step, index) => {
                    const completed =
                        index <= currentStep;

                    const active =
                        index === currentStep &&
                        normalizedStatus !== "delivered";

                    return (
                        <div key={step} className="relative">
                            <div className="flex items-center gap-2">
                                <span
                                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${completed
                                        ? "border-black bg-black text-white"
                                        : "border-neutral-300 bg-white text-neutral-400"
                                        }`}
                                >
                                    {completed ? (
                                        <CheckCircle2 size={15} />
                                    ) : (
                                        <span className="text-[10px]">
                                            {index + 1}
                                        </span>
                                    )}
                                </span>
                            </div>

                            <p
                                className={`mt-3 text-[9px] font-medium uppercase tracking-wider ${active || normalizedStatus === "delivered" && completed
                                    ? "text-black"
                                    : completed
                                        ? "text-neutral-600"
                                        : "text-neutral-400"
                                    }`}
                            >
                                {step}
                            </p>

                            {index === 0 && (
                                <p className="mt-1 text-[9px] text-neutral-400">
                                    {formatDate(createdAt)}
                                </p>
                            )}

                            {active && (
                                <p className="mt-1 text-[9px] font-medium uppercase text-amber-700">
                                    Current Status
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}



function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [activeFilter, setActiveFilter] = useState("All");
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [cancelConfirmation, setCancelConfirmation] = useState(null);


    useEffect(() => {
        const loadOrders = () => {
            try {
                const savedOrders = JSON.parse(
                    localStorage.getItem(ORDERS_KEY) || "[]"
                );

                setOrders(
                    Array.isArray(savedOrders) ? savedOrders : []
                );
            } catch {
                setOrders([]);
            }
        };

        loadOrders();

        window.addEventListener("storage", loadOrders);
        window.addEventListener("focus", loadOrders);
        window.addEventListener("pageshow", loadOrders);

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                loadOrders();
            }
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            window.removeEventListener("storage", loadOrders);
            window.removeEventListener("focus", loadOrders);
            window.removeEventListener("pageshow", loadOrders);

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );
        };
    }, []);



    const handleCancelOrder = (orderId) => {
        const orderToCancel = orders.find(
            (order) => getOrderId(order) === orderId
        );

        // Only Processing orders can be cancelled.
        if (
            !orderToCancel ||
            normalizeStatus(orderToCancel.status) !== "processing"
        ) {
            setCancelConfirmation(null);
            return;
        }

        const updatedOrders = orders.map((order) => {
            if (getOrderId(order) === orderId) {
                return {
                    ...order,
                    status: "Cancelled",
                };
            }

            return order;
        });

        try {
            localStorage.setItem(
                ORDERS_KEY,
                JSON.stringify(updatedOrders)
            );

            setOrders(updatedOrders);
            setCancelConfirmation(null);
        } catch {
            window.alert(
                "Unable to cancel this order. Please try again."
            );
        }
    };




    const getOrderStatus = (order) => normalizeStatus(order.status);

    const sortedOrders = [...orders].sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();

        return (
            (Number.isNaN(dateB) ? 0 : dateB) -
            (Number.isNaN(dateA) ? 0 : dateA)
        );
    });

    const filteredOrders =
        activeFilter === "All"
            ? sortedOrders
            : sortedOrders.filter(
                (order) =>
                    getOrderStatus(order) === activeFilter.toLowerCase()
            );

    const processingCount = orders.filter(
        (order) => getOrderStatus(order) === "processing"
    ).length;

    const deliveredCount = orders.filter(
        (order) => getOrderStatus(order) === "delivered"
    ).length;

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-4 pb-16 pt-8 text-[#171717] sm:px-8 sm:pt-12 lg:px-12">
            <div className="mx-auto max-w-7xl">

                {/* Breadcrumb */}
                <div className="flex items-center justify-between">
                    <Link
                        to="/account"
                        className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neutral-500 transition hover:text-[#171717] sm:text-xs"
                    >
                        <ArrowLeft
                            size={15}
                            className="transition-transform group-hover:-translate-x-1"
                        />
                        My Account
                    </Link>

                    <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
                        4B STUDIO / ACCOUNT
                    </span>
                </div>

                {/* Page Header */}
                <header className="relative mt-10 overflow-hidden border-b border-neutral-300 pb-8 pt-5 sm:mt-16 sm:pb-12">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-4 -top-8 select-none text-[150px] font-black leading-none tracking-tighter text-neutral-200 sm:right-0 sm:-top-12 sm:text-[250px]"
                    >
                        4B
                    </div>

                    <div className="relative z-10">
                        <p className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.35em] text-neutral-500 sm:text-xs">
                            <span className="h-px w-7 bg-neutral-400" />
                            Your personal archive
                        </p>

                        <h1 className="mt-5 text-5xl font-black uppercase leading-[0.95] tracking-[-0.06em] sm:text-7xl lg:text-8xl">
                            MY
                            <br />
                            <span className="text-neutral-500">
                                ORDERS.
                            </span>
                        </h1>

                        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <p className="max-w-md text-sm leading-7 text-neutral-500 sm:text-base">
                                Every piece has a story.
                                <br />
                                Keep track of yours, all in one place.
                            </p>

                            <div className="flex items-center gap-3">
                                <span className="h-2 w-2 rounded-full bg-black" />

                                <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-600">
                                    {orders.length}{" "}
                                    {orders.length === 1
                                        ? "Order"
                                        : "Orders"}{" "}
                                    Placed
                                </span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Summary Cards */}
                <section className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    {[
                        {
                            label: "Total Orders",
                            value: orders.length,
                            icon: Package,
                            note: "Your complete order history",
                        },
                        {
                            label: "In Progress",
                            value: processingCount,
                            icon: RefreshCw,
                            note: "Orders being processed",
                        },
                        {
                            label: "Delivered",
                            value: deliveredCount,
                            icon: CheckCircle2,
                            note: "Successfully delivered orders",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="border border-neutral-200 bg-white p-5 transition hover:border-neutral-400 sm:p-6"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                                        {item.label}
                                    </p>

                                    <Icon
                                        size={17}
                                        strokeWidth={1.4}
                                        className="text-neutral-500"
                                    />
                                </div>

                                <p className="mt-7 text-4xl font-light tracking-tight sm:text-5xl">
                                    {String(item.value).padStart(2, "0")}
                                </p>

                                <p className="mt-3 text-[11px] text-neutral-500">
                                    {item.note}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Orders Heading and Filters */}
                <section className="mt-14 sm:mt-20">
                    <div className="flex flex-col justify-between gap-5 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                                Order management
                            </p>

                            <h2 className="mt-2 text-2xl font-semibold uppercase tracking-tight sm:text-3xl">
                                Your purchases
                            </h2>
                        </div>

                        <Link
                            to="/shop"
                            className="group inline-flex w-fit items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-600 transition hover:text-black"
                        >
                            Continue Shopping
                            <ArrowUpRight
                                size={15}
                                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </Link>
                    </div>

                    <div className="mt-5 flex gap-6 overflow-x-auto border-b border-neutral-200 sm:gap-8">
                        {FILTERS.map((filter) => {
                            const count =
                                filter === "All"
                                    ? orders.length
                                    : orders.filter(
                                        (order) =>
                                            getOrderStatus(order) ===
                                            filter.toLowerCase()
                                    ).length;

                            return (
                                <button
                                    key={filter}
                                    type="button"
                                    onClick={() =>
                                        setActiveFilter(filter)
                                    }
                                    className={`relative flex shrink-0 items-center gap-2 py-4 text-[10px] font-medium uppercase tracking-[0.16em] transition sm:text-xs ${activeFilter === filter
                                        ? "text-black"
                                        : "text-neutral-500 hover:text-neutral-800"
                                        }`}
                                >
                                    {filter}

                                    <span className="text-[9px] text-neutral-400">
                                        {String(count).padStart(2, "0")}
                                    </span>

                                    {activeFilter === filter && (
                                        <span className="absolute bottom-[-1px] left-0 h-[2px] w-full bg-black" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Orders List */}
                <section className="mt-7 space-y-5">
                    {filteredOrders.length > 0 ? (
                        filteredOrders.map((order) => {
                            const orderId = getOrderId(order);

                            const isExpanded =
                                expandedOrder === orderId;

                            const items = Array.isArray(order.items)
                                ? order.items
                                : [];

                            const statusDetails = getStatusDetails(
                                order.status
                            );

                            const StatusIcon = statusDetails.icon;

                            return (
                                <article
                                    key={orderId}
                                    className="overflow-hidden border border-neutral-200 bg-white transition hover:border-neutral-300"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-col justify-between gap-5 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:p-6 lg:px-8">
                                        <div>
                                            <p className="text-[9px] uppercase tracking-[0.25em] text-neutral-500">
                                                Order reference
                                            </p>

                                            <h3 className="mt-2 text-base font-semibold tracking-wide sm:text-lg">
                                                {orderId}
                                            </h3>

                                            <p className="mt-2 text-xs text-neutral-500">
                                                Placed on{" "}
                                                {formatDate(
                                                    order.createdAt
                                                )}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                                            <span
                                                className={`inline-flex items-center gap-2 border px-3 py-2 text-[9px] font-medium uppercase tracking-[0.15em] ${statusDetails.className}`}
                                            >
                                                <StatusIcon size={13} />
                                                {statusDetails.label}
                                            </span>

                                            <div className="sm:text-right">
                                                <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                                                    Order total
                                                </p>

                                                <p className="mt-1 text-lg font-medium">
                                                    {formatPrice(
                                                        order.total
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Products */}
                                    <div className="p-5 sm:p-6 lg:px-8">
                                        {items.length > 0 ? (
                                            <div className="space-y-5">
                                                {items
                                                    .slice(0, 2)
                                                    .map(
                                                        (
                                                            item,
                                                            itemIndex
                                                        ) => (
                                                            <div
                                                                key={`${item.id}-${item.size}-${itemIndex}`}
                                                                className="flex gap-4 sm:gap-6"
                                                            >
                                                                <div className="h-28 w-24 shrink-0 overflow-hidden bg-neutral-100 sm:h-36 sm:w-28">
                                                                    <img
                                                                        src={
                                                                            item
                                                                                .images?.[0] ||
                                                                            item.image
                                                                        }
                                                                        alt={
                                                                            item.name ||
                                                                            "4B product"
                                                                        }
                                                                        className="h-full w-full object-cover"
                                                                    />
                                                                </div>

                                                                <div className="flex min-w-0 flex-1 flex-col justify-center">
                                                                    <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                                                                        4B STUDIO
                                                                    </p>

                                                                    <h4 className="mt-2 text-sm font-medium uppercase tracking-wide sm:text-base">
                                                                        {item.name ||
                                                                            "4B Product"}
                                                                    </h4>

                                                                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[10px] uppercase tracking-wider text-neutral-500">
                                                                        <span>
                                                                            Size:{" "}
                                                                            {item.size ||
                                                                                "N/A"}
                                                                        </span>

                                                                        <span>
                                                                            Qty:{" "}
                                                                            {item.quantity ||
                                                                                1}
                                                                        </span>
                                                                    </div>

                                                                    <p className="mt-4 text-sm font-medium">
                                                                        {formatPrice(
                                                                            Number(
                                                                                item.price ||
                                                                                0
                                                                            ) *
                                                                            Number(
                                                                                item.quantity ||
                                                                                1
                                                                            )
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )
                                                    )}

                                                {items.length > 2 && (
                                                    <p className="border-t border-neutral-200 pt-4 text-[10px] uppercase tracking-[0.15em] text-neutral-500">
                                                        +{" "}
                                                        {items.length - 2}{" "}
                                                        more product(s) in
                                                        this order
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="py-5 text-sm text-neutral-500">
                                                Product details are
                                                unavailable for this order.
                                            </p>
                                        )}

                                        {/* Expand Order Details */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setExpandedOrder(
                                                    isExpanded
                                                        ? null
                                                        : orderId
                                                )
                                            }
                                            aria-expanded={isExpanded}
                                            className="mt-6 flex w-full items-center justify-between border-t border-neutral-200 pt-5 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-600 transition hover:text-black"
                                        >
                                            {isExpanded
                                                ? "Hide Order Details"
                                                : "View Order Details"}

                                            {isExpanded ? (
                                                <ChevronUp size={17} />
                                            ) : (
                                                <ChevronDown size={17} />
                                            )}
                                        </button>

                                        {/* Expanded Details */}

                                        {/* Expanded Details */}
                                        {isExpanded && (
                                            <div className="mt-5 space-y-8 border-t border-neutral-200 pt-6">

                                                {/* Order Status Timeline */}
                                                <OrderStatusTimeline
                                                    status={order.status}
                                                    createdAt={order.createdAt}
                                                />


                                                {/* Cancel Order Action */}
                                                {normalizeStatus(order.status) === "processing" && (
                                                    <div className="border-t border-neutral-200 pt-6">
                                                        {cancelConfirmation === orderId ? (
                                                            <div className="border border-red-200 bg-red-50 p-5">
                                                                <div className="flex items-start gap-3">
                                                                    <XCircle
                                                                        size={19}
                                                                        className="mt-0.5 shrink-0 text-red-600"
                                                                    />

                                                                    <div>
                                                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-red-800">
                                                                            Cancel This Order?
                                                                        </h4>

                                                                        <p className="mt-2 text-xs leading-6 text-red-700">
                                                                            Are you sure you want to cancel this order?
                                                                            This action cannot be undone.
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <div className="mt-5 flex flex-wrap gap-3">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleCancelOrder(orderId)}
                                                                        className="bg-red-700 px-5 py-3 text-[9px] font-semibold uppercase tracking-wider text-white transition hover:bg-red-800"
                                                                    >
                                                                        Yes, Cancel Order
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setCancelConfirmation(null)}
                                                                        className="border border-neutral-300 bg-white px-5 py-3 text-[9px] font-semibold uppercase tracking-wider text-neutral-700 transition hover:border-black hover:text-black"
                                                                    >
                                                                        Keep My Order
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => setCancelConfirmation(orderId)}
                                                                className="inline-flex items-center gap-2 border border-red-200 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.16em] text-red-700 transition hover:border-red-500 hover:bg-red-50"
                                                            >
                                                                <XCircle size={14} />
                                                                Cancel Order
                                                            </button>
                                                        )}
                                                    </div>
                                                )}


                                                {/* Complete Product Details */}
                                                <div>
                                                    <h4 className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-600">
                                                        Products in This Order ({items.length})
                                                    </h4>

                                                    {items.length > 0 ? (
                                                        <div className="mt-5 divide-y divide-neutral-200">
                                                            {items.map((item, itemIndex) => {
                                                                const quantity = Math.max(
                                                                    1,
                                                                    Number(item.quantity) || 1
                                                                );

                                                                const unitPrice = Number(item.price) || 0;

                                                                const productColor =
                                                                    item.selectedColor ||
                                                                    item.color ||
                                                                    "N/A";

                                                                return (
                                                                    <div
                                                                        key={`${item.id || item.name}-${item.size}-${itemIndex}`}
                                                                        className="flex flex-col gap-4 py-5 first:pt-0 sm:flex-row sm:items-center sm:gap-6"
                                                                    >
                                                                        {/* Product Image */}
                                                                        <div className="h-28 w-24 shrink-0 overflow-hidden bg-neutral-100 sm:h-32 sm:w-28">
                                                                            <img
                                                                                src={
                                                                                    item.images?.[0] ||
                                                                                    item.image ||
                                                                                    ""
                                                                                }
                                                                                alt={item.name || "4B Product"}
                                                                                className="h-full w-full object-cover"
                                                                            />
                                                                        </div>

                                                                        {/* Product Information */}
                                                                        <div className="flex min-w-0 flex-1 flex-col justify-center">
                                                                            <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-500">
                                                                                4B STUDIO
                                                                            </p>

                                                                            <h5 className="mt-2 text-sm font-medium uppercase tracking-wide">
                                                                                {item.name || "4B Product"}
                                                                            </h5>

                                                                            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-[10px] uppercase tracking-wider sm:grid-cols-4">
                                                                                <div>
                                                                                    <p className="text-neutral-400">
                                                                                        Colour
                                                                                    </p>
                                                                                    <p className="mt-1 text-neutral-700">
                                                                                        {typeof productColor === "object"
                                                                                            ? productColor.name || "N/A"
                                                                                            : productColor}
                                                                                    </p>
                                                                                </div>

                                                                                <div>
                                                                                    <p className="text-neutral-400">
                                                                                        Size
                                                                                    </p>
                                                                                    <p className="mt-1 text-neutral-700">
                                                                                        {item.size || "N/A"}
                                                                                    </p>
                                                                                </div>

                                                                                <div>
                                                                                    <p className="text-neutral-400">
                                                                                        Quantity
                                                                                    </p>
                                                                                    <p className="mt-1 text-neutral-700">
                                                                                        {quantity}
                                                                                    </p>
                                                                                </div>

                                                                                <div>
                                                                                    <p className="text-neutral-400">
                                                                                        Unit Price
                                                                                    </p>
                                                                                    <p className="mt-1 text-neutral-700">
                                                                                        {formatPrice(unitPrice)}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Product Total */}
                                                                        <div className="shrink-0 sm:text-right">
                                                                            <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-400">
                                                                                Item Total
                                                                            </p>

                                                                            <p className="mt-2 text-sm font-semibold">
                                                                                {formatPrice(unitPrice * quantity)}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    ) : (
                                                        <p className="mt-4 text-sm text-neutral-500">
                                                            Product details are unavailable for this order.
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Payment and Delivery Information */}
                                                <div className="grid gap-8 border-t border-neutral-200 pt-6 md:grid-cols-2">

                                                    {/* Payment Summary */}
                                                    <div>
                                                        <h4 className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-600">
                                                            Payment Summary
                                                        </h4>

                                                        <div className="mt-5 space-y-4 text-xs">
                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-neutral-500">
                                                                    Subtotal
                                                                </span>

                                                                <span>
                                                                    {formatPrice(order.subtotal)}
                                                                </span>
                                                            </div>

                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-neutral-500">
                                                                    Shipping
                                                                </span>

                                                                <span>
                                                                    {Number(order.shipping || 0) === 0
                                                                        ? "FREE"
                                                                        : formatPrice(order.shipping)}
                                                                </span>
                                                            </div>

                                                            <div className="flex justify-between gap-4 border-t border-neutral-200 pt-4 text-sm font-semibold">
                                                                <span>Total Amount</span>

                                                                <span>
                                                                    {formatPrice(order.total)}
                                                                </span>
                                                            </div>

                                                            <div className="flex justify-between gap-4 border-t border-neutral-100 pt-4">
                                                                <span className="text-neutral-500">
                                                                    Payment Method
                                                                </span>

                                                                <span className="text-right">
                                                                    {order.paymentMethod || "N/A"}
                                                                </span>
                                                            </div>

                                                            <div className="flex justify-between gap-4">
                                                                <span className="text-neutral-500">
                                                                    Payment Status
                                                                </span>

                                                                <span className="text-right">
                                                                    {order.paymentStatus || "N/A"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Delivery Address */}
                                                    {order.customer && (
                                                        <div>
                                                            <h4 className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-600">
                                                                <MapPin size={14} />
                                                                Delivery Address
                                                            </h4>

                                                            <div className="mt-5 space-y-1 text-xs leading-6 text-neutral-500">
                                                                {order.customer.fullName && (
                                                                    <p className="font-medium text-[#171717]">
                                                                        {order.customer.fullName}
                                                                    </p>
                                                                )}

                                                                {order.customer.phone && (
                                                                    <p>{order.customer.phone}</p>
                                                                )}

                                                                <p>
                                                                    {order.customer.address ||
                                                                        order.customer.addressLine}
                                                                </p>

                                                                {order.customer.landmark && (
                                                                    <p>{order.customer.landmark}</p>
                                                                )}

                                                                <p>
                                                                    {[
                                                                        order.customer.city,
                                                                        order.customer.state,
                                                                    ]
                                                                        .filter(Boolean)
                                                                        .join(", ")}

                                                                    {order.customer.pincode
                                                                        ? ` - ${order.customer.pincode}`
                                                                        : ""}
                                                                </p>

                                                                {order.customer.email && (
                                                                    <p>{order.customer.email}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Action Links */}
                                                    <div className="flex flex-wrap gap-5 border-t border-neutral-200 pt-5 md:col-span-2">
                                                        <Link
                                                            to="/shop"
                                                            className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-600 transition hover:text-black"
                                                        >
                                                            Shop Again
                                                            <ArrowUpRight size={14} />
                                                        </Link>

                                                        <Link
                                                            to="/addresses"
                                                            className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-600 transition hover:text-black"
                                                        >
                                                            Manage Addresses
                                                            <ArrowUpRight size={14} />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                </article>
                            );
                        })
                    ) : (
                        /* Empty State */
                        <div className="relative overflow-hidden border border-neutral-200 bg-white px-5 py-16 text-center sm:py-24">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-4 top-0 text-[140px] font-black leading-none tracking-tighter text-neutral-200 sm:text-[220px]"
                            >
                                4B
                            </span>

                            <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center border border-neutral-300">
                                <Package
                                    size={27}
                                    strokeWidth={1.2}
                                    className="text-neutral-700"
                                />
                            </div>

                            <p className="relative mt-7 text-[9px] uppercase tracking-[0.3em] text-neutral-500">
                                Your 4B archive
                            </p>

                            <h3 className="relative mt-4 text-3xl font-black uppercase tracking-tight sm:text-5xl">
                                {orders.length === 0
                                    ? "Nothing here. Yet."
                                    : "No orders found."}
                            </h3>

                            <p className="relative mx-auto mt-4 max-w-sm text-xs leading-6 text-neutral-500 sm:text-sm">
                                {orders.length === 0
                                    ? "Your next favourite piece is waiting. Discover the collection and make it yours."
                                    : `You don't have any ${activeFilter.toLowerCase()} orders. Try another filter.`}
                            </p>

                            {orders.length === 0 ? (
                                <Link
                                    to="/shop"
                                    className="relative mt-8 inline-flex items-center gap-3 bg-black px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 sm:px-8"
                                >
                                    <ShoppingBag size={15} />
                                    Explore Collection
                                    <ArrowUpRight size={15} />
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setActiveFilter("All")}
                                    className="relative mt-8 border-b border-neutral-400 pb-2 text-[10px] uppercase tracking-[0.2em] text-neutral-700 transition hover:text-black"
                                >
                                    View All Orders
                                </button>
                            )}
                        </div>
                    )}
                </section>

                {/* Bottom Navigation */}
                <footer className="mt-14 border-t border-neutral-200 pt-6 sm:mt-20">
                    <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                        <Link
                            to="/account"
                            className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neutral-500 transition hover:text-black"
                        >
                            <ArrowLeft
                                size={14}
                                className="transition-transform group-hover:-translate-x-1"
                            />
                            Back to My Account
                        </Link>

                        <p className="text-[9px] uppercase tracking-[0.25em] text-neutral-400">
                            4B STUDIO — FOUR ROOTS. ONE IDENTITY.
                        </p>
                    </div>
                </footer>
            </div>
        </main>
    );
}

export default MyOrders;