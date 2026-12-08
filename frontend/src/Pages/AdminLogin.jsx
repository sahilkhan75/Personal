import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    ShieldCheck,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function AdminLogin() {
    const navigate = useNavigate();
    const location = useLocation();
    const { adminLogin } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();
        setMessage("");

        if (!email.trim() || !password) {
            setMessage("Please enter your email and password.");
            return;
        }

        setIsSubmitting(true);
        try {
            await adminLogin({
                email: email.trim().toLowerCase(),
                password,
            });
            navigate(location.state?.from?.pathname || "/admin", { replace: true });
        } catch (requestError) {
            setMessage(requestError.message || "Unable to sign in.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#f8f7f4] px-4 py-12 text-[#171717]">
            <div className="w-full max-w-md">

                <Link
                    to="/"
                    className="mb-10 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-neutral-500 transition hover:text-black"
                >
                    <ArrowLeft size={15} />
                    Back to Store
                </Link>

                <div className="border border-neutral-200 bg-white p-7 sm:p-10">

                    {/* Brand */}
                    <div className="mb-10 text-center">
                        <h1 className="text-3xl font-bold tracking-[0.25em]">
                            4B STUDIO
                        </h1>

                        <p className="mt-2 text-[10px] uppercase tracking-[0.35em] text-neutral-400">
                            Four Roots. One Identity.
                        </p>
                    </div>

                    {/* Security Icon */}
                    <div className="mb-6 flex justify-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100">
                            <ShieldCheck size={25} strokeWidth={1.4} />
                        </div>
                    </div>

                    {/* Heading */}
                    <div className="mb-8 text-center">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
                            Private Access
                        </p>

                        <h2 className="text-2xl font-semibold tracking-tight">
                            Admin Login
                        </h2>

                        <p className="mt-2 text-sm text-neutral-500">
                            Sign in to manage your 4B Studio store.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                                Admin Email
                            </label>

                            <div className="relative">
                                <Mail
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter admin email"
                                    className="h-12 w-full border border-neutral-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-black"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="h-12 w-full border border-neutral-200 bg-white pl-11 pr-12 text-sm outline-none transition focus:border-black"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Message */}
                        {message && (
                            <p className="border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
                                {message}
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex h-12 w-full items-center justify-center gap-2 bg-black text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                        >
                            {isSubmitting ? "Signing In…" : "Sign In"}
                            <ArrowRight size={16} />
                        </button>

                    </form>

                    {/* Footer */}
                    <div className="mt-9 border-t border-neutral-100 pt-6 text-center">
                        <div className="flex items-center justify-center gap-2 text-neutral-400">
                            <ShieldCheck size={14} />

                            <span className="text-[10px] uppercase tracking-widest">
                                Secure administrator access
                            </span>
                        </div>

                        <p className="mt-3 text-[10px] text-neutral-400">
                            © 2026 4B STUDIO. All rights reserved.
                        </p>
                    </div>

                </div>

                {/* Customer Login */}
                <p className="mt-6 text-center text-xs text-neutral-500">
                    Looking for customer login?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-black underline underline-offset-4"
                    >
                        Sign in here
                    </Link>
                </p>

            </div>
        </main>
    );
}

export default AdminLogin;