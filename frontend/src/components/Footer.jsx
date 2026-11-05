
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, ArrowRight } from "lucide-react";

export default function Footer() {
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const handleSubscribe = (e) => {
        e.preventDefault();

        if (!email.trim()) return;

        setSubscribed(true);
        setEmail("");
    };

    return (
        <footer className="footer">
            {/* Newsletter */}
            <div className="footer-newsletter">
                <div className="footer-newsletter-content">
                    <p className="footer-eyebrow">THE 4B COMMUNITY</p>
                    <h2>
                        GET IN <span>THE LOOP.</span>
                    </h2>
                    <p className="footer-newsletter-description">
                        Be the first to discover new collections, exclusive
                        releases and everything happening at 4B.
                    </p>
                </div>

                <form
                    className="footer-newsletter-form"
                    onSubmit={handleSubscribe}
                >
                    <label htmlFor="footer-email">YOUR EMAIL ADDRESS</label>

                    <div className="footer-email-field">
                        <input
                            id="footer-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setSubscribed(false);
                            }}
                            required
                        />

                        <button type="submit" aria-label="Subscribe">
                            <ArrowRight size={20} />
                        </button>
                    </div>

                    <p className="footer-subscribe-message" aria-live="polite">
                        {subscribed
                            ? "Thank you for your interest in 4B."
                            : "By subscribing, you agree to receive updates from 4B."}
                    </p>
                </form>
            </div>

            {/* Main Footer */}
            <div className="footer-main">
                <div className="footer-brand-column">
                    <Link to="/" className="footer-logo">
                        4B<span>.</span>
                    </Link>

                    <p className="footer-tagline">
                        FOUR ROOTS.
                        <br />
                        ONE IDENTITY.
                    </p>

                    <p className="footer-brand-description">
                        A new expression of everyday style. Created for those
                        who move differently, think independently and wear
                        their identity with confidence.
                    </p>


                    <div className="footer-socials">
                        <a
                            href="https://www.instagram.com/"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Instagram"
                        >
                            IG
                        </a>

                        <a
                            href="https://www.facebook.com/"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Facebook"
                        >
                            FB
                        </a>

                        <a href="mailto:contact@4b.in" aria-label="Email 4B">
                            <Mail size={18} />
                        </a>
                    </div>

                </div>

                <div className="footer-link-column">
                    <h3>SHOP</h3>
                    <Link to="/shop">All Products</Link>
                    <Link to="/shop?category=T-Shirts">T-Shirts</Link>
                    <Link to="/shop?category=Hoodies">Hoodies</Link>
                    <Link to="/shop?category=Sweatshirts">Sweatshirts</Link>
                </div>

                <div className="footer-link-column">
                    <h3>YOUR ACCOUNT</h3>
                    <Link to="/account">My Account</Link>
                    <Link to="/orders">My Orders</Link>
                    <Link to="/addresses">Delivery Addresses</Link>
                    <Link to="/wishlist">Wishlist</Link>
                    <Link to="/bag">Shopping Bag</Link>
                </div>

                <div className="footer-link-column">
                    <h3>NEED HELP?</h3>
                    <a href="mailto:contact@4b.in">
                        Contact Us <ArrowUpRight size={13} />
                    </a>
                    <Link to="/shipping">Shipping Information</Link>
                    <Link to="/returns">Returns & Exchanges</Link>
                    <Link to="/privacy">Privacy Policy</Link>
                    <Link to="/terms">Terms & Conditions</Link>
                </div>
            </div>

            {/* Footer Bottom */}
            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} 4B STUDIO. ALL RIGHTS RESERVED.</p>

                <p className="footer-bottom-center">
                    MADE WITH INTENTION.
                </p>

                <Link to="/" className="footer-back-to-top">
                    BACK TO TOP ↑
                </Link>
            </div>
        </footer>
    );
}
