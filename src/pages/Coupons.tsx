import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Copy,
  Check,
  ChevronRight,
} from "lucide-react";

const coupons = [
  {
    id: 1,
    title: "Extra 10% Off",
    description: "On selected fashion products",
    code: "FASHION10",
    condition: "Minimum purchase ₹999",
    category: "fashion",
    color: "#2874f0",
  },
  {
    id: 2,
    title: "Extra ₹500 Off",
    description: "On selected electronics",
    code: "TECH500",
    condition: "Minimum purchase ₹4,999",
    category: "electronics",
    color: "#168b45",
  },
  {
    id: 3,
    title: "20% Off",
    description: "On beauty and personal care",
    code: "BEAUTY20",
    condition: "Minimum purchase ₹499",
    category: "beauty",
    color: "#d9468d",
  },
  {
    id: 4,
    title: "Extra ₹200 Off",
    description: "On home and furniture products",
    code: "HOME200",
    condition: "Minimum purchase ₹1,499",
    category: "home",
    color: "#ea8500",
  },
];

export default function Coupons() {
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");

  async function copyCoupon(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setMessage(`${code} copied successfully.`);
    } catch {
      setMessage(`Copy this coupon manually: ${code}`);
    }
  }

  return (
    <main className="fk-extra-page">
      <div className="fk-extra-container">
        <div className="fk-extra-breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <span>My Coupons</span>
        </div>

        <section className="fk-extra-panel">
          <div className="fk-extra-heading">
            <div>
              <h1>My Coupons</h1>
              <p>Explore exclusive shopping discounts.</p>
            </div>

            <Ticket size={32} color="#2874f0" />
          </div>

          <div className="fk-coupon-banner">
            <div>
              <span>MORE SAVINGS</span>
              <h2>Unlock exciting discounts</h2>
              <p>
                Discover sample coupons for your
                favourite categories.
              </p>
            </div>

            <Ticket size={80} />
          </div>

          <div className="fk-extra-section-title">
            <h2>Available Coupons</h2>
            <span>{coupons.length} Coupons</span>
          </div>

          <div className="fk-coupon-grid">
            {coupons.map((coupon) => (
              <article
                key={coupon.id}
                className="fk-coupon-card"
                style={{
                  borderTopColor: coupon.color,
                }}
              >
                <div className="fk-coupon-top">
                  <Ticket
                    size={28}
                    color={coupon.color}
                  />

                  <span>DEMO OFFER</span>
                </div>

                <h2 style={{ color: coupon.color }}>
                  {coupon.title}
                </h2>

                <p>{coupon.description}</p>

                <div className="fk-coupon-condition">
                  {coupon.condition}
                </div>

                <div className="fk-coupon-code">
                  <strong>{coupon.code}</strong>

                  <button
                    onClick={() =>
                      copyCoupon(coupon.code)
                    }
                  >
                    {copied === coupon.code ? (
                      <>
                        <Check size={16} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={16} />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <Link
                  to={`/category/${coupon.category}/products`}
                  className="fk-extra-primary-button"
                >
                  Shop Now
                </Link>
              </article>
            ))}
          </div>

          <p role="status" className="fk-coupon-message">
            {message}
          </p>

          <p className="fk-extra-note">
            These are demonstration coupons. Actual
            checkout discounts require coupon validation
            and integration.
          </p>
        </section>
      </div>
    </main>
  );
}