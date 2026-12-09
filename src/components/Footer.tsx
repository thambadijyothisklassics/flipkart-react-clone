
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Store,
  Gift,
  Headphones,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";

// ========================================
// FOOTER DATA
// ========================================

interface FooterItem {
  label: string;
  path?: string;
}

interface FooterGroup {
  title: string;
  items: FooterItem[];
}

const footerGroups: FooterGroup[] = [
  {
    title: "ABOUT",
    items: [
      { label: "Contact Us" },
      { label: "About Us" },
      { label: "Careers" },
      { label: "Flipkart Stories" },
      { label: "Press" },
      { label: "Corporate Information" },
    ],
  },
  {
    title: "GROUP COMPANIES",
    items: [
      { label: "Myntra" },
      { label: "Cleartrip" },
      { label: "Shopsy" },
    ],
  },
  {
    title: "HELP",
    items: [
      { label: "Payments" },
      { label: "Shipping" },
      { label: "Cancellation & Returns" },
      { label: "FAQ" },
      { label: "My Orders", path: "/orders" },
      { label: "My Account", path: "/profile" },
    ],
  },
  {
    title: "CONSUMER POLICY",
    items: [
      { label: "Cancellation & Returns" },
      { label: "Terms Of Use" },
      { label: "Security" },
      { label: "Privacy" },
      { label: "Sitemap" },
      { label: "Grievance Redressal" },
    ],
  },
];

const paymentMethods = [
  "VISA",
  "Mastercard",
  "RuPay",
  "UPI",
  "COD",
];

// ========================================
// FOOTER COMPONENT
// ========================================

export default function Footer() {

  const [notice, setNotice] = useState("");

  const currentYear = new Date().getFullYear();

  function showNotice(label: string) {
    setNotice(
      `${label} is not available in this demo website yet.`
    );
  }

  return (
    <footer className="fk22-footer">

      {/* MAIN FOOTER */}

      <div className="fk22-footer-main">

        {footerGroups.map((group) => (
          <div
            className="fk22-footer-column"
            key={group.title}
          >
            <h3>{group.title}</h3>

            {group.items.map((item) =>
              item.path ? (
                <Link
                  key={item.label}
                  to={item.path}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => showNotice(item.label)}
                >
                  {item.label}
                </button>
              )
            )}
          </div>
        ))}

        {/* SHOPPING LINKS */}

        <div className="fk22-footer-column fk22-footer-contact">

          <h3>SHOPPING</h3>

          <Link to="/products">
            Explore Products
          </Link>

          <Link to="/products?offer=sale">
            Latest Offers
          </Link>

          <Link to="/cart">
            Shopping Cart
          </Link>

          <Link to="/wishlist">
            My Wishlist
          </Link>

          <Link to="/orders">
            Track Orders
          </Link>

          <h3 className="fk22-social-heading">
            SOCIAL
          </h3>

          <div className="fk22-social-links">

            <button
              type="button"
              aria-label="Facebook"
              onClick={() => showNotice("Facebook")}
            >
              f
            </button>

            <button
              type="button"
              aria-label="Instagram"
              onClick={() => showNotice("Instagram")}
            >
              ◎
            </button>

            <button
              type="button"
              aria-label="YouTube"
              onClick={() => showNotice("YouTube")}
            >
              ▶
            </button>

            <button
              type="button"
              aria-label="X"
              onClick={() => showNotice("X")}
            >
              𝕏
            </button>

          </div>

        </div>

        {/* WEBSITE INFORMATION */}

        <div className="fk22-footer-column fk22-footer-office">

          <h3>WEBSITE INFORMATION</h3>

          <div className="fk22-footer-brand">
            Flipkart
            <ShoppingBag size={21} />
          </div>

          <p>
            Explore fashion, electronics,
            mobiles, home essentials and more.
          </p>

          <p>
            An educational e-commerce clone
            built using React and TypeScript.
          </p>

          <div className="fk22-footer-secure">
            <ShieldCheck size={18} />
            Demo Shopping Experience
          </div>

        </div>

      </div>

      {/* BOTTOM FOOTER */}

      <div className="fk22-footer-bottom">

        <button
          type="button"
          className="fk22-bottom-link"
          onClick={() => showNotice("Become a Seller")}
        >
          <Store size={18} />
          <span>Become a Seller</span>
        </button>

        <Link
          to="/products?offer=sale"
          className="fk22-bottom-link"
        >
          <ShoppingBag size={18} />
          <span>Advertised Offers</span>
        </Link>

        <button
          type="button"
          className="fk22-bottom-link"
          onClick={() => showNotice("Gift Cards")}
        >
          <Gift size={18} />
          <span>Gift Cards</span>
        </button>

        <button
          type="button"
          className="fk22-bottom-link"
          onClick={() => showNotice("Help Center")}
        >
          <Headphones size={18} />
          <span>Help Center</span>
        </button>

        <div className="fk22-copyright">
          © {currentYear} Flipkart Clone
        </div>

        <div
          className="fk22-payment-methods"
          aria-label="Demo payment methods"
        >
          <CreditCard size={20} />

          {paymentMethods.map((method) => (
            <span key={method}>
              {method}
            </span>
          ))}
        </div>

      </div>

      {/* SERVICE NOTICE */}

      {notice && (
        <div
          className="fk22-footer-notice"
          role="status"
        >
          <span>{notice}</span>

          <button
            type="button"
            aria-label="Close notification"
            onClick={() => setNotice("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

    </footer>
  );
}
