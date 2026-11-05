
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Heart,
    LogOut,
    MapPin,
    Package,
    ShoppingBag,
    UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function MyAccount() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    if (!user) {
        return (
            <main className="flex min-h-[65vh] items-center justify-center bg-[#f8f7f4] px-5 py-16 text-[#171717]">
                <div className="max-w-md text-center">
                    <UserRound className="mx-auto" size={38} strokeWidth={1.2} />
                    <h1 className="mt-6 text-3xl font-medium">Your 4B account</h1>
                    <p className="mt-3 text-sm leading-6 text-neutral-500">
                        Sign in to access your account and personal details.
                    </p>
                    <Link
                        to="/login"
                        className="mt-7 inline-flex items-center gap-3 bg-black px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:bg-neutral-800"
                    >
                        Sign In <ArrowRight size={15} />
                    </Link>
                </div>
            </main>
        );
    }

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const displayName = user.name?.trim() || "4B Customer";

    const accountLinks = [
        {
            title: "My Orders",
            description: "View your purchases and order status.",
            icon: Package,
            to: "/orders",
        },
        {
            title: "My Wishlist",
            description: "Revisit the pieces you have saved.",
            icon: Heart,
            to: "/wishlist",
        },
        {
            title: "My Bag",
            description: "Review your selected pieces before checkout.",
            icon: ShoppingBag,
            to: "/bag",
        },
        {
            title: "Delivery Addresses",
            description: "Manage your delivery information.",
            icon: MapPin,
            to: "/addresses",
        },
    ];

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#171717] sm:px-8 sm:py-16">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-col justify-between gap-6 border-b border-neutral-300 pb-8 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500">
                            4B / Personal Space
                        </p>
                        <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl">
                            MY ACCOUNT
                        </h1>
                        <p className="mt-3 text-sm text-neutral-500">
                            Four Roots. One Identity.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="inline-flex items-center justify-center gap-2 self-start border border-neutral-300 px-5 py-3 text-xs font-medium uppercase tracking-[0.15em] transition hover:border-black sm:self-auto"
                    >
                        <LogOut size={15} />
                        Sign Out
                    </button>
                </div>

                <section className="mt-8 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
                    {/* Customer profile */}
                    <div className="border border-neutral-200 bg-white p-6 sm:p-8">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#171717] text-white">
                            <UserRound size={25} strokeWidth={1.3} />
                        </div>

                        <p className="mt-7 text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                            Welcome to 4B
                        </p>
                        <h2 className="mt-3 break-words text-2xl font-medium">
                            {displayName}
                        </h2>

                        <div className="mt-6 border-t border-neutral-200 pt-5">
                            <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                                Email address
                            </p>
                            <p className="mt-2 break-all text-sm">
                                {user.email || "Email not available"}
                            </p>
                        </div>

                        {user.phone && (
                            <div className="mt-5 border-t border-neutral-200 pt-5">
                                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                                    Mobile number
                                </p>
                                <p className="mt-2 text-sm">{user.phone}</p>
                            </div>
                        )}

                        <p className="mt-7 text-xs leading-5 text-neutral-500">
                            Your profile is currently stored only in the frontend session.
                            Persistent customer accounts will be connected to the backend.
                        </p>
                    </div>

                    {/* Account navigation */}
                    <div>
                        <div className="mb-5">
                            <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                                Your details
                            </p>
                            <h2 className="mt-2 text-2xl font-medium">
                                Account overview
                            </h2>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {accountLinks.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.title}
                                        to={item.to}
                                        className="group flex min-h-[170px] flex-col border border-neutral-200 bg-white p-5 transition hover:border-black sm:p-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <Icon size={21} strokeWidth={1.4} />
                                            <ArrowRight
                                                size={17}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </div>

                                        <h3 className="mt-7 text-base font-medium">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-5 text-neutral-500">
                                            {item.description}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <section className="mt-10 flex flex-col justify-between gap-5 bg-[#171717] p-7 text-white sm:flex-row sm:items-center sm:p-10">
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-400">
                            The 4B collection
                        </p>
                        <h2 className="mt-3 text-2xl font-light sm:text-3xl">
                            Find your next essential.
                        </h2>
                    </div>

                    <Link
                        to="/shop"
                        className="inline-flex items-center justify-center gap-3 self-start border border-white/40 px-6 py-3 text-xs uppercase tracking-[0.15em] transition hover:bg-white hover:text-black sm:self-auto"
                    >
                        Explore Shop <ArrowRight size={15} />
                    </Link>
                </section>
            </div>
        </main>
    );
}

export default MyAccount;
