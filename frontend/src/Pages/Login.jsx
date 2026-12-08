
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const redirectTo = location.state?.from?.pathname || "/account";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        setIsSubmitting(true);
        try {
            await login({
                email: email.trim().toLowerCase(),
                password,
            });
            navigate(redirectTo, { replace: true });
        } catch (requestError) {
            setError(requestError.message || "Unable to sign in.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-5 py-14 text-[#171717] sm:py-20">
            <div className="mx-auto grid max-w-6xl overflow-hidden border border-neutral-200 bg-white md:grid-cols-2">
                {/* Editorial panel */}
                <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#171717] p-7 text-white sm:p-10 md:min-h-[650px]">
                    <div className="absolute -right-20 top-20 h-64 w-64 rounded-full border border-white/10" />
                    <div className="absolute -right-8 top-32 h-44 w-44 rounded-full border border-white/10" />

                    <Link
                        to="/"
                        className="relative z-10 text-3xl font-semibold tracking-[0.22em]"
                    >
                        4B
                    </Link>

                    <div className="relative z-10 mt-12">
                        <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-400">
                            Four Roots. One Identity.
                        </p>
                        <h1 className="mt-5 max-w-sm text-4xl font-light leading-tight tracking-tight sm:text-5xl">
                            YOUR STYLE.
                            <br />
                            YOUR IDENTITY.
                        </h1>
                        <p className="mt-5 max-w-xs text-sm leading-6 text-neutral-400">
                            Discover considered essentials and pieces made to express who
                            you are.
                        </p>
                    </div>

                    <p className="relative z-10 mt-10 text-[9px] uppercase tracking-[0.3em] text-neutral-500">
                        4B Studio · Contemporary Streetwear
                    </p>
                </section>

                {/* Login form */}
                <section className="flex items-center px-6 py-12 sm:px-12 lg:px-14">
                    <div className="w-full max-w-md">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                            Welcome Back
                        </p>
                        <h2 className="mt-3 text-3xl font-medium tracking-tight">
                            Sign in
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-neutral-500">
                            Access your 4B account and shopping details.
                        </p>

                        <form onSubmit={handleSubmit} className="mt-9 space-y-6">
                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-2 block text-xs font-medium"
                                >
                                    Email address
                                </label>
                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    placeholder="Enter your email"
                                    className="w-full border border-neutral-300 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-black"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="login-password"
                                    className="mb-2 block text-xs font-medium"
                                >
                                    Password
                                </label>
                                <div className="flex border border-neutral-300 focus-within:border-black">
                                    <input
                                        id="login-password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        required
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder="Enter your password"
                                        className="min-w-0 flex-1 bg-white px-4 py-3.5 text-sm outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="px-4 text-neutral-500 hover:text-black"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <p role="alert" className="text-sm text-red-700">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex w-full items-center justify-center gap-3 bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                            >
                                {isSubmitting ? "Signing In…" : "Sign In"} <ArrowRight size={15} />
                            </button>
                        </form>

                        <div className="my-8 border-t border-neutral-200" />

                        <p className="text-center text-sm text-neutral-600">
                            New to 4B?{" "}
                            <Link
                                to="/signup"
                                className="font-semibold text-black underline underline-offset-4"
                            >
                                Create an account
                            </Link>
                        </p>

                        <Link
                            to="/shop"
                            className="mt-7 block text-center text-[10px] uppercase tracking-[0.2em] text-neutral-500 hover:text-black"
                        >
                            Continue shopping
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}

export default Login;
