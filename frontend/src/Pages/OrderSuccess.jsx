import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

function OrderSuccess() {
    let order = null;

    try {
        const savedOrder = sessionStorage.getItem("4b-demo-order");
        order = savedOrder ? JSON.parse(savedOrder) : null;
    } catch {
        order = null;
    }

    return (
        <main className="flex min-h-[70vh] items-center justify-center bg-[#f8f7f4] px-5 py-20 text-center text-[#171717]">
            <div className="max-w-xl">
                <CheckCircle2 className="mx-auto" size={48} strokeWidth={1.3} />
                <p className="mt-6 text-xs uppercase tracking-[0.35em] text-neutral-500">
                    4B / Confirmation
                </p>
                <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">
                    {order ? "THANK YOU." : "WELCOME TO 4B."}
                </h1>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                    {order
                        ? "Your demo order has been recorded in this browser session. No real order or payment has been processed."
                        : "Explore the collection and discover your next essential."}
                </p>

                {order && (
                    <p className="mt-4 text-sm font-medium">
                        Demo total: ₹{Number(order.total).toLocaleString("en-IN")}
                    </p>
                )}

                <Link
                    to="/shop"
                    className="mt-8 inline-flex bg-black px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800"
                >
                    Continue Shopping
                </Link>
            </div>
        </main>
    );
}

export default OrderSuccess;