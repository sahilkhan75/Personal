
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function Signup() {
    const navigate = useNavigate();
    const location = useLocation();
    const { signup } = useAuth();

    const redirectTo = location.state?.from?.pathname || "/account";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (event) => {
        setFormData((previous) => ({
            ...previous,
            [event.target.name]: event.target.value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (formData.name.trim().length < 2) {
            setError("Please enter your full name.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(formData.phone)) {
            setError("Enter a valid 10-digit Indian mobile number.");
            return;
        }

        if (formData.password.length < 12) {
            setError("Your password must contain at least 12 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Your passwords do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            await signup({
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim(),
                password: formData.password,
            });
            navigate(redirectTo, { replace: true });
        } catch (requestError) {
            setError(requestError.message || "Unable to create your account.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f8f7f4] px-5 py-12 text-[#171717] sm:py-16">
            <div className="mx-auto grid max-w-6xl overflow-hidden border border-neutral-200 bg-white md:grid-cols-[0.85fr_1.15fr]">
                <section className="flex min-h-[230px] flex-col justify-between bg-[#171717] p-7 text-white sm:p-10 md:min-h-[720px]">
                    <Link
                        to="/"
                        className="text-3xl font-semibold tracking-[0.22em]"
                    >
                        4B
                    </Link>

                    <div className="mt-10">
                        <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-400">
                            Join the 4B world
                        </p>
                        <h1 className="mt-5 text-4xl font-light leading-tight tracking-tight sm:text-5xl">
                            MAKE IT
                            <br />
                            YOURS.
                        </h1>
                        <p className="mt-5 max-w-xs text-sm leading-6 text-neutral-400">
                            Build your wardrobe around your identity. Discover the
                            collection and make room for what feels like you.
                        </p>
                    </div>

                    <p className="mt-10 text-[9px] uppercase tracking-[0.3em] text-neutral-500">
                        Four Roots. One Identity.
                    </p>
                </section>

                <section className="px-6 py-10 sm:px-12 sm:py-12 lg:px-16">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500">
                        Create your profile
                    </p>
                    <h2 className="mt-3 text-3xl font-medium tracking-tight">
                        Join 4B
                    </h2>
                    <p className="mt-3 text-sm text-neutral-500">
                        Enter your details to get started.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        <div>
                            <label htmlFor="signup-name" className="mb-2 block text-xs font-medium">
                                Full name
                            </label>
                            <input
                                id="signup-name"
                                name="name"
                                autoComplete="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Your full name"
                                className="w-full border border-neutral-300 px-4 py-3.5 text-sm outline-none focus:border-black"
                            />
                        </div>

                        <div>
                            <label htmlFor="signup-email" className="mb-2 block text-xs font-medium">
                                Email address
                            </label>
                            <input
                                id="signup-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className="w-full border border-neutral-300 px-4 py-3.5 text-sm outline-none focus:border-black"
                            />
                        </div>

                        <div>
                            <label htmlFor="signup-phone" className="mb-2 block text-xs font-medium">
                                Mobile number
                            </label>
                            <input
                                id="signup-phone"
                                name="phone"
                                type="tel"
                                inputMode="numeric"
                                autoComplete="tel-national"
                                maxLength={10}
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="10-digit mobile number"
                                className="w-full border border-neutral-300 px-4 py-3.5 text-sm outline-none focus:border-black"
                            />
                        </div>

                        <div>
                            <label htmlFor="signup-password" className="mb-2 block text-xs font-medium">
                                Password
                            </label>
                            <div className="flex border border-neutral-300 focus-within:border-black">
                                <input
                                    id="signup-password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="new-password"
                                    required
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="At least 12 characters"
                                    className="min-w-0 flex-1 px-4 py-3.5 text-sm outline-none"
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

                        <div>
                            <label htmlFor="signup-confirm" className="mb-2 block text-xs font-medium">
                                Confirm password
                            </label>
                            <input
                                id="signup-confirm"
                                name="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Re-enter your password"
                                className="w-full border border-neutral-300 px-4 py-3.5 text-sm outline-none focus:border-black"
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
                            className="flex w-full items-center justify-center gap-3 bg-black px-5 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                        >
                            {isSubmitting ? "Creating Account…" : "Create Account"} <ArrowRight size={15} />
                        </button>

                        <p className="text-xs leading-5 text-neutral-500">
                            By continuing, you agree to our store terms and privacy policy.
                            Add links to your published policies before launch.
                        </p>
                    </form>

                    <div className="my-7 border-t border-neutral-200" />

                    <p className="text-center text-sm text-neutral-600">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-black underline underline-offset-4"
                        >
                            Sign in
                        </Link>
                    </p>
                </section>
            </div>
        </main>
    );
}

export default Signup;
