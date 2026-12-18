import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Smartphone,
  Laptop,
  Shirt,
  Sparkles,
  Sofa,
  Watch,
  Zap,
  Gift,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

const offers = [
  {
    id: 1,
    title: "Top Mobile Deals",
    discount: "Up to 40% Off",
    description: "Explore the latest smartphones",
    category: "mobiles",
    icon: Smartphone,
    background: "#e8f1ff",
    color: "#2874f0",
  },
  {
    id: 2,
    title: "Electronics Sale",
    discount: "Up to 70% Off",
    description: "Laptops, headphones and gadgets",
    category: "electronics",
    icon: Laptop,
    background: "#e9f8ef",
    color: "#168b45",
  },
  {
    id: 3,
    title: "Fashion Festival",
    discount: "Up to 80% Off",
    description: "Trending styles for everyone",
    category: "fashion",
    icon: Shirt,
    background: "#fff0f5",
    color: "#d9468d",
  },
  {
    id: 4,
    title: "Beauty Essentials",
    discount: "Up to 60% Off",
    description: "Beauty and personal care",
    category: "beauty",
    icon: Sparkles,
    background: "#f3edff",
    color: "#8054ce",
  },
  {
    id: 5,
    title: "Home Makeover",
    discount: "Up to 65% Off",
    description: "Upgrade your living space",
    category: "home",
    icon: Sofa,
    background: "#fff4e5",
    color: "#d97706",
  },
  {
    id: 6,
    title: "Smart Accessories",
    discount: "Up to 75% Off",
    description: "Discover smartwatches and more",
    category: "electronics",
    icon: Watch,
    background: "#e7f8fa",
    color: "#0891b2",
  },
];

export default function Offers() {
  const [category, setCategory] = useState("all");

  const categories = [
    { label: "All Offers", value: "all" },
    { label: "Mobiles", value: "mobiles" },
    { label: "Electronics", value: "electronics" },
    { label: "Fashion", value: "fashion" },
    { label: "Beauty", value: "beauty" },
    { label: "Home", value: "home" },
  ];

  const filteredOffers = offers.filter(
    (offer) =>
      category === "all" ||
      offer.category === category
  );

  return (
    <main className="fk-extra-page">
      <div className="fk-extra-container">
        <div className="fk-extra-breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <span>Special Offers</span>
        </div>

        <section className="fk-offers-hero">
          <div className="fk-offers-hero-content">
            <span className="fk-offers-label">
              <Zap size={16} />
              EXCLUSIVE DEALS
            </span>

            <h1>
              Big Savings.
              <br />
              Bigger Happiness.
            </h1>

            <p>
              Discover exciting deals across your
              favourite shopping categories.
            </p>

            <Link to="/products">
              Explore Products
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="fk-offers-hero-art">
            <div className="fk-offers-circle circle-one" />
            <div className="fk-offers-circle circle-two" />

            <Gift size={130} strokeWidth={1.4} />

            <span className="fk-offers-percentage">
              %
            </span>
          </div>
        </section>

        <section className="fk-extra-panel">
          <div className="fk-extra-heading">
            <div>
              <h1>Top Offers</h1>
              <p>Find deals across all categories.</p>
            </div>
          </div>

          <div className="fk-extra-tabs">
            {categories.map((item) => (
              <button
                key={item.value}
                className={
                  category === item.value
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setCategory(item.value)
                }
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="fk-offers-grid">
            {filteredOffers.map((offer) => {
              const Icon = offer.icon;

              return (
                <Link
                  key={offer.id}
                  to={`/category/${offer.category}/products`}
                  className="fk-offer-card"
                >
                  <div
                    className="fk-offer-image"
                    style={{
                      background: offer.background,
                      color: offer.color,
                    }}
                  >
                    <Icon
                      size={76}
                      strokeWidth={1.5}
                    />
                  </div>

                  <div className="fk-offer-content">
                    <h3>{offer.title}</h3>

                    <strong>{offer.discount}</strong>

                    <p>{offer.description}</p>

                    <span>
                      Shop Now
                      <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <p className="fk-extra-note">
            Promotional discounts shown are sample
            values for this demonstration website.
          </p>
        </section>
      </div>
    </main>
  );
}