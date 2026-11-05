
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
    Menu,
    Search,
    ShoppingBag,
    UserRound,
    X,
    ArrowUpRight,
    Heart,
    LogOut,
} from "lucide-react";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);

    const { bagCount } = useCart();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const closeMenu = () => setMenuOpen(false);

    const handleAccountClick = () => {
        setAccountMenuOpen(false);
        navigate(user ? "/account" : "/login");
    };

    const handleLogout = () => {
        logout();
        setAccountMenuOpen(false);
        closeMenu();
        navigate("/login");
    };

    return (
        <>
            <div className="announcement-bar">
                <p>4B STUDIO — FOUR ROOTS. ONE IDENTITY.</p>
            </div>

            <header className="site-header">
                <div className="nav-left">
                    <button
                        type="button"
                        className="icon-button mobile-menu"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>

                    <nav className="desktop-nav">
                        <Link to="/#new-arrivals">NEW ARRIVALS</Link>
                        <Link to="/shop">SHOP</Link>
                        <Link to="/#story">OUR STORY</Link>
                    </nav>
                </div>

                <Link to="/" className="brand-logo" aria-label="4B homepage">
                    4B<span>.</span>
                </Link>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="icon-button"
                        aria-label="Search"
                        onClick={() => navigate("/shop")}
                    >
                        <Search size={19} strokeWidth={1.5} />
                    </button>

                    <div className="account-menu-wrapper">
                        <button
                            type="button"
                            className="icon-button account-button"
                            aria-label={user ? "My account" : "Sign in"}
                            title={user ? "My Account" : "Sign In"}
                            onClick={handleAccountClick}
                        >
                            <UserRound size={19} strokeWidth={1.5} />
                        </button>
                    </div>

                    <Link
                        to="/wishlist"
                        className="icon-button"
                        aria-label="Wishlist"
                        title="Wishlist"
                    >
                        <Heart size={19} strokeWidth={1.5} />
                    </Link>

                    <Link
                        to="/bag"
                        className="icon-button bag-button"
                        aria-label={`Shopping bag with ${bagCount} items`}
                    >
                        <ShoppingBag size={19} strokeWidth={1.5} />
                        <span className="bag-count">{bagCount}</span>
                    </Link>
                </div>
            </header>

            <nav
                className={`mobile-nav ${menuOpen ? "mobile-nav-open" : ""}`}
                aria-hidden={!menuOpen}
            >
                <Link to="/#new-arrivals" onClick={closeMenu}>
                    NEW ARRIVALS <ArrowUpRight size={17} />
                </Link>

                <Link to="/shop" onClick={closeMenu}>
                    SHOP <ArrowUpRight size={17} />
                </Link>

                <Link to="/#story" onClick={closeMenu}>
                    OUR STORY <ArrowUpRight size={17} />
                </Link>

                <Link
                    to="/wishlist"
                    onClick={closeMenu}
                >
                    WISHLIST <Heart size={17} />
                </Link>

                {user ? (
                    <>
                        <Link to="/account" onClick={closeMenu}>
                            MY ACCOUNT <UserRound size={17} />
                        </Link>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mobile-account-logout"
                        >
                            SIGN OUT <LogOut size={17} />
                        </button>
                    </>
                ) : (
                    <Link to="/login" onClick={closeMenu}>
                        SIGN IN <UserRound size={17} />
                    </Link>
                )}

                <p>FOUR ROOTS. ONE IDENTITY.</p>
            </nav>
        </>
    );
}
