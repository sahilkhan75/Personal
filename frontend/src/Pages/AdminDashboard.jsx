
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    IndianRupee,
    Truck,
    ArrowUpRight,
    Clock3,
    CheckCircle,
} from "lucide-react";

function AdminDashboard() {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        try {
            const savedOrders = JSON.parse(
                localStorage.getItem("4b-demo-orders") || "[]"
            );

            setOrders(Array.isArray(savedOrders) ? savedOrders : []);
        } catch {
            setOrders([]);
        }
    }, []);

    const totalSales = orders.reduce(
        (total, order) => total + Number(order.total || 0),
        0
    );

    const processingOrders = orders.filter(
        (order) => order.status === "Processing"
    ).length;

    const deliveredOrders = orders.filter(
        (order) => order.status === "Delivered"
    ).length;

    const stats = [
        {
            title: "Total Sales",
            value: `₹${totalSales.toLocaleString("en-IN")}`,
            icon: IndianRupee,
            description: "From recorded demo orders",
        },
        {
            title: "Total Orders",
            value: orders.length,
            icon: ShoppingBag,
            description: "All recorded orders",
        },
        {
            title: "Processing",
            value: processingOrders,
            icon: Clock3,
            description: "Orders being processed",
        },
        {
            title: "Delivered",
            value: deliveredOrders,
            icon: CheckCircle,
            description: "Successfully delivered",
        },
    ];

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-4 py-10 text-[#171717] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
                            4B Studio / Administration
                        </p>

                        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                            Dashboard
                        </h1>

                        <p className="mt-2 text-sm text-neutral-500">
                            Manage your store and monitor its activity.
                        </p>
                    </div>

                    <Link
                        to="/shop"
                        className="inline-flex w-fit items-center gap-2 border border-black bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-neutral-800"
                    >
                        View Store <ArrowUpRight size={15} />
                    </Link>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="border border-neutral-200 bg-white p-6"
                            >
                                <div className="mb-7 flex items-center justify-between">
                                    <p className="text-sm text-neutral-500">
                                        {stat.title}
                                    </p>

                                    <Icon size={19} strokeWidth={1.5} />
                                </div>

                                <h2 className="text-3xl font-semibold tracking-tight">
                                    {stat.value}
                                </h2>

                                <p className="mt-2 text-xs text-neutral-400">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Main Content */}
                <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">

                    {/* Recent Orders */}
                    <section className="border border-neutral-200 bg-white lg:col-span-2">
                        <div className="flex items-center justify-between border-b border-neutral-200 p-6">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Recent Orders
                                </h2>

                                <p className="mt-1 text-xs text-neutral-500">
                                    Latest customer purchases
                                </p>
                            </div>

                            <Link
                                to="/orders"
                                className="text-xs font-semibold uppercase tracking-wider underline underline-offset-4"
                            >
                                View All
                            </Link>
                        </div>

                        {orders.length === 0 ? (
                            <div className="px-6 py-16 text-center">
                                <ShoppingBag
                                    size={32}
                                    className="mx-auto mb-4 text-neutral-300"
                                    strokeWidth={1.3}
                                />

                                <h3 className="font-medium">
                                    No orders yet
                                </h3>

                                <p className="mt-2 text-sm text-neutral-500">
                                    Customer orders will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {orders.slice(0, 5).map((order, index) => (
                                    <div
                                        key={order.orderId || index}
                                        className="flex flex-col justify-between gap-3 p-6 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {order.orderId || "Order"}
                                            </p>

                                            <p className="mt-1 text-xs text-neutral-500">
                                                {order.customer?.name || "Customer"}
                                            </p>

                                            <p className="mt-1 text-xs text-neutral-400">
                                                {order.createdAt
                                                    ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                                    : "Date unavailable"}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-5 sm:justify-end">
                                            <span className="text-sm font-semibold">
                                                ₹{Number(order.total || 0).toLocaleString("en-IN")}
                                            </span>

                                            <span className="border border-neutral-200 px-3 py-1 text-[10px] uppercase tracking-wider">
                                                {order.status || "Processing"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Quick Actions */}
                    <section className="border border-neutral-200 bg-white p-6">
                        <h2 className="text-lg font-semibold">
                            Quick Actions
                        </h2>

                        <p className="mb-6 mt-1 text-xs text-neutral-500">
                            Store management shortcuts
                        </p>

                        <div className="space-y-3">

                            {/* Manage Products */}
                            <Link
                                to="/admin/products"
                                className="flex items-center justify-between border border-neutral-200 p-4 transition hover:border-black"
                            >
                                <div className="flex items-center gap-3">
                                    <Package size={18} />
                                    <span className="text-sm font-medium">
                                        Manage Products
                                    </span>
                                </div>

                                <ArrowUpRight size={16} />
                            </Link>

                            {/* Manage Orders */}
                            <Link
                                to="/admin/orders"
                                className="flex items-center justify-between border border-neutral-200 p-4 transition hover:border-black"
                            >
                                <div className="flex items-center gap-3">
                                    <Truck size={18} />
                                    <span className="text-sm font-medium">
                                        Manage Orders
                                    </span>
                                </div>

                                <ArrowUpRight size={16} />
                            </Link>

                            {/* My Account */}
                            <Link
                                to="/account"
                                className="flex items-center justify-between border border-neutral-200 p-4 transition hover:border-black"
                            >
                                <div className="flex items-center gap-3">
                                    <Users size={18} />
                                    <span className="text-sm font-medium">
                                        My Account
                                    </span>
                                </div>

                                <ArrowUpRight size={16} />
                            </Link>
                        </div>

                        {/* Store Identity */}
                        <div className="mt-8 border-t border-neutral-200 pt-6">
                            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
                                Store Identity
                            </p>

                            <h3 className="mt-3 text-2xl font-bold tracking-[0.2em]">
                                4B STUDIO
                            </h3>

                            <p className="mt-2 text-xs tracking-wider text-neutral-500">
                                FOUR ROOTS. ONE IDENTITY.
                            </p>
                        </div>
                    </section>
                </div>

                {/* Footer Note */}
                <div className="mt-10 flex items-center gap-2 text-xs text-neutral-400">
                    <LayoutDashboard size={14} />
                    4B Studio Admin Panel — Demo Version
                </div>

            </div>
        </main>
    );
}

export default AdminDashboard;
