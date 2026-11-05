import { ArrowDownRight, ArrowRight } from "lucide-react";
import ProductSection from "../components/ProductSection.jsx";

const collections = [
    {
        number: "01",
        name: "OVERSIZED T-SHIRTS",
        subtitle: "THE EVERYDAY UNIFORM",
        image:
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1100&q=85",
        alt: "Minimal oversized T-shirt collection",
    },
    {
        number: "02",
        name: "HOODIES",
        subtitle: "BUILT FOR AFTER HOURS",
        image:
            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1100&q=85",
        alt: "Streetwear hoodie collection",
    },
    {
        number: "03",
        name: "SWEATSHIRTS",
        subtitle: "QUIET STATEMENT",
        image:
            "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=1100&q=85",
        alt: "Contemporary sweatshirt collection",
    },
];

export default function Home() {
    return (
        <>
            {/* HERO CAMPAIGN */}
            <section className="hero">
                <img
                    className="hero-image"
                    src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=2200&q=90"
                    alt="4B independent fashion campaign"
                    fetchPriority="high"
                />

                <div className="hero-shade" />

                <div className="hero-topline">
                    <span>4B STUDIO</span>
                    <span>INDEPENDENT STREETWEAR · INDIA</span>
                </div>

                <div className="hero-content">
                    <p className="eyebrow">THE FIRST CHAPTER · 2026</p>

                    <h1>
                        MADE FOR
                        <br />
                        THE <span>UNSEEN.</span>
                    </h1>

                    <p className="hero-description">
                        Four roots. One identity. A new expression of everyday streetwear.
                    </p>

                    <a className="primary-link" href="#shop">
                        DISCOVER THE COLLECTION
                        <ArrowRight size={17} />
                    </a>
                </div>

                <a className="hero-scroll" href="#shop">
                    SCROLL TO EXPLORE
                    <ArrowDownRight size={16} />
                </a>

                <span className="hero-index">01 / 04</span>
            </section>

            {/* BRAND STATEMENT */}
            <section className="intro-strip" id="story">
                <p>NOT MADE TO FOLLOW.</p>
                <p>MADE TO BE REMEMBERED.</p>
            </section>

            {/* COLLECTIONS */}
            <section className="collection-section" id="shop">
                <div className="section-heading" id="new-arrivals">
                    <div>
                        <p className="eyebrow">THE 4B UNIVERSE</p>
                        <h2>THE COLLECTION</h2>
                    </div>

                    <span>01 — ESSENTIALS</span>
                </div>

                <div className="collection-grid">
                    {collections.map((item) => (
                        <a
                            href="#new-arrivals"
                            className="collection-card"
                            key={item.number}
                        >
                            <img
                                src={item.image}
                                alt={item.alt}
                                loading="lazy"
                            />

                            <div className="collection-overlay" />

                            <span className="collection-number">{item.number}</span>

                            <div className="collection-info">
                                <p>{item.subtitle}</p>
                                <h3>{item.name}</h3>

                                <span className="collection-explore">
                                    EXPLORE <ArrowRight size={16} />
                                </span>
                            </div>
                        </a>
                    ))}
                </div>
            </section>

            <ProductSection />

            {/* BRAND MANIFESTO */}
            <section className="manifesto">
                <p className="eyebrow">A DIFFERENT KIND OF UNIFORM</p>

                <h2>
                    FOUR ROOTS.
                    <br />
                    <span>ONE IDENTITY.</span>
                </h2>

                <p className="manifesto-description">
                    Designed with intention. Made for those who define their own
                    direction.
                </p>

                <a href="#shop" className="text-link">
                    EXPLORE 4B <ArrowRight size={16} />
                </a>
            </section>
        </>
    );
}